import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft, Paperclip, Clock, Bold, Italic, Underline,
  AlignLeft, List, Code, AlignCenter, AlignRight, Link2,
  Upload, X, ChevronDown, Calendar
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface ComposeFormProps {
  onBack: () => void;
}

export default function ComposeForm({ onBack }: ComposeFormProps) {
  const [senderEmail, setSenderEmail] = useState('oliver.brown@domain.io');
  const [senderDropdownOpen, setSenderDropdownOpen] = useState(false);

  useEffect(() => {
    const profile = localStorage.getItem('userProfile');
    if (profile) {
      try {
        const parsed = JSON.parse(profile);
        if (parsed.email) setSenderEmail(parsed.email);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Email chips state
  const [chips, setChips] = useState<string[]>([]);
  const [toInput, setToInput] = useState('');

  const [subject, setSubject] = useState('');
  const [delay, setDelay] = useState<number>(10);
  const [limit, setLimit] = useState<number>(50);
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Send Later panel
  const [showSendLater, setShowSendLater] = useState(false);
  const sendLaterRef = useRef<HTMLDivElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const toInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const [attachments, setAttachments] = useState<File[]>([]);

  // Close send later panel when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sendLaterRef.current && !sendLaterRef.current.contains(e.target as Node)) {
        setShowSendLater(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Add a chip when user presses Enter, comma, or space
  const handleToKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault();
      addChips(toInput);
    } else if (e.key === 'Backspace' && toInput === '' && chips.length > 0) {
      setChips(chips.slice(0, -1));
    }
  };

  const addChips = (text: string) => {
    const emails = text.split(/[\s,;]+/).filter(e => e.includes('@'));
    if (emails.length > 0) {
      setChips(prev => [...new Set([...prev, ...emails])]);
      setToInput('');
    }
  };

  const removeChip = (email: string) => {
    setChips(chips.filter(c => c !== email));
  };

  // Parse CSV or Text files to extract emails
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const emails = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi) || [];
        if (emails && emails.length > 0) {
          setChips((prev) => [...prev, ...emails]);
          toast.success(`Successfully extracted ${emails.length} emails!`);
        } else {
          toast.error('No valid emails found in the file.');
        }
      };
      reader.readAsText(file);
    }
    e.target.value = ''; // reset so same file can be re-uploaded
  };

  const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...newFiles]);
    }
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSend = async () => {
    // Flush any un-chipped text
    const allEmails = [...chips];
    if (toInput.includes('@')) allEmails.push(toInput.trim());

    if (allEmails.length === 0) {
      toast.error('Please add at least one recipient.');
      return;
    }
    if (!subject) {
      toast.error('Please enter a subject.');
      return;
    }
    if (!body) {
      toast.error('Please enter an email body.');
      return;
    }

    setIsSending(true);
    try {
      // Convert attachments to base64
      const base64Attachments = await Promise.all(
        attachments.map(async (file) => ({
          name: file.name,
          size: file.size,
          data: await fileToBase64(file),
          type: file.type
        }))
      );

      await axios.post(`${API_BASE}/api/schedule`, {
        senderEmail,
        recipients: allEmails,
        subject,
        body,
        attachments: base64Attachments,
        delayBetweenSeconds: delay,
        hourlyLimit: limit
      });
      toast.success('Emails successfully scheduled!');
      onBack();
    } catch (error) {
      console.error('Failed to schedule', error);
      toast.error('Failed to schedule emails.');
    } finally {
      setIsSending(false);
    }
  };

  // Visible chips (max 3 shown, rest as "+N")
  const VISIBLE_CHIPS = 3;
  const visibleChips = chips.slice(0, VISIBLE_CHIPS);
  const extraCount = chips.length - VISIBLE_CHIPS;

  const quickScheduleOptions = [
    'Tomorrow',
    'Tomorrow, 10:00 AM',
    'Tomorrow, 11:00 AM',
    'Tomorrow, 3:00 PM',
  ];

  return (
    <div className="flex-1 flex flex-col bg-white h-full overflow-hidden relative">

      {/* Send Later Dropdown Panel */}
      {showSendLater && (
        <div
          ref={sendLaterRef}
          className="absolute top-16 right-4 w-[280px] bg-white border border-[var(--border-color)] rounded-xl shadow-xl z-50 p-4 flex flex-col gap-3"
        >
          <h3 className="text-[15px] font-semibold text-black">Send Later</h3>
          {/* Date Picker Row */}
          <div className="flex items-center justify-between border border-[var(--border-color)] rounded-lg px-3 py-2 text-[13px] text-[var(--text-muted)]">
            <span>Pick date &amp; time</span>
            <Calendar className="w-4 h-4" />
          </div>
          {/* Quick options */}
          <div className="flex flex-col">
            {quickScheduleOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setShowSendLater(false)}
                className="text-left text-[14px] text-black py-2 hover:text-[var(--primary)] transition-colors border-b border-[var(--border-color)] last:border-0"
              >
                {opt}
              </button>
            ))}
          </div>
          {/* Cancel / Done */}
          <div className="flex items-center justify-end gap-4 pt-1">
            <button onClick={() => setShowSendLater(false)} className="text-[14px] text-[var(--text-muted)] hover:text-black">
              Cancel
            </button>
            <button
              onClick={() => setShowSendLater(false)}
              className="border border-[var(--primary)] text-[var(--primary)] text-[14px] font-medium px-5 py-1.5 rounded-full hover:bg-[var(--input-bg)] transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="h-[72px] flex items-center px-6 justify-between border-b border-[var(--border-color)] flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-black" />
          </button>
          <h1 className="text-[20px] font-semibold text-black">Compose New Email</h1>
        </div>
        <div className="flex items-center gap-3">
          <input type="file" multiple ref={attachmentInputRef} className="hidden" onChange={handleAttachment} />
          <button onClick={() => attachmentInputRef.current?.click()} className="text-[var(--text-muted)] hover:text-black p-2 transition-colors">
            <Paperclip className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowSendLater(!showSendLater)}
            className="text-[var(--text-muted)] hover:text-black p-2 transition-colors"
          >
            <Clock className="w-5 h-5" />
          </button>
          <button
            onClick={handleSend}
            disabled={isSending}
            className="border border-[var(--primary)] text-[var(--primary)] font-medium px-5 py-2 rounded-full hover:bg-[var(--input-bg)] transition-colors text-[14px] disabled:opacity-50"
          >
            {isSending ? 'Sending...' : showSendLater ? 'Send' : 'Send Later'}
          </button>
        </div>
      </div>

      {/* Form Area */}
      <div className="flex-1 overflow-auto px-12 pt-6 pb-8 flex flex-col gap-0">

        {/* From Row */}
        <div className="flex items-center gap-8 py-3 border-b border-[var(--border-color)] relative">
          <span className="w-16 text-[14px] font-medium text-[var(--text-muted)] shrink-0">From</span>
          <div className="relative">
            <button
              onClick={() => setSenderDropdownOpen(!senderDropdownOpen)}
              className="bg-[var(--input-bg)] px-4 py-2 rounded-lg flex items-center gap-2 text-[14px] text-black hover:bg-gray-100 transition-colors"
            >
              {senderEmail}
              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            </button>
            {senderDropdownOpen && (
              <div className="absolute top-10 left-0 bg-white border border-[var(--border-color)] rounded-xl shadow-lg z-10 py-1 min-w-[220px]">
                {['oliver.brown@domain.io', 'outreach@company.com', 'hello@reachinbox.ai'].map(email => (
                  <button
                    key={email}
                    onClick={() => { setSenderEmail(email); setSenderDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-[14px] hover:bg-gray-50 transition-colors"
                  >
                    {email}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* To Row — chips */}
        <div className="flex items-center gap-4 py-3 border-b border-[var(--border-color)]">
          <span className="w-16 text-[14px] font-medium text-[var(--text-muted)] shrink-0">To</span>
          <div
            className="flex-1 flex flex-wrap items-center gap-1.5 cursor-text min-h-[32px]"
            onClick={() => toInputRef.current?.focus()}
          >
            {/* Visible chips */}
            {visibleChips.map(email => (
              <span
                key={email}
                className="inline-flex items-center gap-1 bg-white border border-[var(--primary)] text-[var(--primary)] text-[12px] font-medium px-2.5 py-0.5 rounded-full"
              >
                {email}
                <button onClick={(e) => { e.stopPropagation(); removeChip(email); }}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {/* "+N" overflow badge */}
            {extraCount > 0 && (
              <span className="inline-flex items-center bg-white border border-[var(--primary)] text-[var(--primary)] text-[12px] font-medium px-2.5 py-0.5 rounded-full">
                +{extraCount}
              </span>
            )}
            <input
              ref={toInputRef}
              type="text"
              placeholder={chips.length === 0 ? 'recipient@example.com' : ''}
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              onKeyDown={handleToKeyDown}
              onBlur={() => addChips(toInput)}
              className="flex-1 outline-none text-[14px] text-black bg-transparent min-w-[200px]"
            />
          </div>
          {/* Always-visible Upload List button */}
          <input type="file" accept=".csv,.txt" ref={fileInputRef} className="hidden" onChange={handleCsvUpload} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 text-[13px] text-[var(--primary)] font-medium shrink-0 hover:opacity-75 transition-opacity"
          >
            <Upload className="w-4 h-4" />
            Upload List
          </button>
        </div>

        {/* Subject Row */}
        <div className="flex items-center gap-8 py-3 border-b border-[var(--border-color)]">
          <span className="w-16 text-[14px] font-medium text-[var(--text-muted)] shrink-0">Subject</span>
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="flex-1 outline-none text-[14px] text-black bg-transparent placeholder-[var(--text-muted)]"
          />
        </div>

        {/* Delay & Hourly Limit Row */}
        <div className="flex items-center gap-8 py-4">
          <div className="flex items-center gap-3">
            <span className="text-[14px] font-medium text-[var(--text-muted)]">Delay between 2 emails</span>
            <input
              type="number"
              value={delay}
              onChange={(e) => setDelay(parseInt(e.target.value))}
              className="w-16 px-3 py-1.5 outline-none border border-[var(--border-color)] rounded-md text-[14px] text-black text-center focus:border-[var(--primary)]"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[14px] font-medium text-[var(--text-muted)]">Hourly Limit</span>
            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className="w-16 px-3 py-1.5 outline-none border border-[var(--border-color)] rounded-md text-[14px] text-black text-center focus:border-[var(--primary)]"
            />
          </div>
        </div>

        {/* Rich Text Editor Box */}
        <div className="flex-1 bg-gray-50 border border-[var(--border-color)] rounded-xl flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center gap-1 px-4 py-3 border-b border-[var(--border-color)] text-[var(--text-muted)] flex-wrap">
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><ArrowLeft className="w-4 h-4" /></button>
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><ArrowLeft className="w-4 h-4 rotate-180" /></button>
            <div className="w-[1px] h-4 bg-[var(--border-color)] mx-1" />
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors text-[13px] font-medium">Tt</button>
            <div className="w-[1px] h-4 bg-[var(--border-color)] mx-1" />
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><Bold className="w-4 h-4" /></button>
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><Italic className="w-4 h-4" /></button>
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><Underline className="w-4 h-4" /></button>
            <div className="w-[1px] h-4 bg-[var(--border-color)] mx-1" />
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><AlignLeft className="w-4 h-4" /></button>
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><AlignCenter className="w-4 h-4" /></button>
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><AlignRight className="w-4 h-4" /></button>
            <div className="w-[1px] h-4 bg-[var(--border-color)] mx-1" />
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><List className="w-4 h-4" /></button>
            <div className="w-[1px] h-4 bg-[var(--border-color)] mx-1" />
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><Link2 className="w-4 h-4" /></button>
            <button className="hover:text-black p-1.5 rounded hover:bg-gray-100 transition-colors"><Code className="w-4 h-4" /></button>
          </div>
          {/* Text Area */}
          <textarea
            placeholder="Type Your Reply..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="flex-1 bg-transparent resize-none outline-none p-6 text-[14px] text-black placeholder-[var(--text-muted)]"
          />
          
          {/* Attachments List */}
          {attachments.length > 0 && (
            <div className="px-6 pb-4 flex flex-wrap gap-2">
              {attachments.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white border border-[var(--border-color)] px-3 py-1.5 rounded-lg">
                  <Paperclip className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span className="text-[13px] text-black font-medium max-w-[150px] truncate">{file.name}</span>
                  <span className="text-[11px] text-[var(--text-muted)]">{(file.size / 1024).toFixed(1)} KB</span>
                  <button onClick={() => removeAttachment(idx)} className="ml-1 text-gray-400 hover:text-red-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
