import { useState, useEffect } from 'react';
import { Clock, Send, Search, Filter, RefreshCw, Star, ChevronDown, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ComposeForm from '../components/ComposeForm';
import EmailDetail from '../components/EmailDetail';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

type EmailJob = {
  id: string;
  recipient: string;
  status: string;
  scheduledFor: string;
  sentAt: string | null;
  campaign: {
    subject: string;
    body: string;
    senderEmail: string;
    attachments?: {
      name: string;
      size: number;
      data: string;
      type: string;
    }[];
  };
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'scheduled' | 'sent' | 'compose'>('scheduled');
  const [selectedEmail, setSelectedEmail] = useState<EmailJob | null>(null);
  
  const [scheduledEmails, setScheduledEmails] = useState<EmailJob[]>([]);
  const [sentEmails, setSentEmails] = useState<EmailJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const profileData = localStorage.getItem('userProfile');
    if (profileData) {
      setUserProfile(JSON.parse(profileData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userProfile');
    navigate('/login');
    toast.success('Successfully logged out!');
  };

  const fetchEmails = async () => {
    setIsLoading(true);
    try {
      const [scheduledRes, sentRes] = await Promise.all([
        axios.get(`${API_BASE}/api/emails/scheduled`),
        axios.get(`${API_BASE}/api/emails/sent`)
      ]);
      setScheduledEmails(scheduledRes.data);
      setSentEmails(sentRes.data);
    } catch (err) {
      console.error('Failed to fetch emails', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch if we are looking at a table
    if (activeTab === 'scheduled' || activeTab === 'sent') {
      fetchEmails();
    }
  }, [activeTab]);

  return (
    <div className="flex h-screen bg-[var(--bg-page)] text-[var(--text-main)] font-sans">
      
      {/* Sidebar */}
      <div className="w-[260px] border-r border-[var(--border-color)] flex flex-col pt-6 px-4">
        {/* Logo */}
        <div className="mb-6 px-2">
          <h1 className="text-2xl font-bold tracking-tighter">ONB</h1>
        </div>

        {/* User Profile Card */}
        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-2 mb-2 border border-transparent hover:border-[var(--border-color)] cursor-pointer transition-all">
          <div className="flex items-center gap-3">
            <img 
              src={userProfile?.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || "Oliver Brown")}&background=random`} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col w-[120px]">
              <span className="text-[14px] font-semibold leading-none mb-1 truncate">{userProfile?.name || "Oliver Brown"}</span>
              <span className="text-[12px] text-[var(--text-muted)] leading-none truncate">{userProfile?.email || "oliver.brown@domain.io"}</span>
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
        </div>
        
        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          className="w-full text-left px-3 py-1.5 text-[12px] font-medium text-red-500 hover:bg-red-50 rounded-md mb-6 transition-colors"
        >
          Logout
        </button>

        {/* Compose Button */}
        <button 
          onClick={() => setActiveTab('compose')}
          className="w-full border border-[var(--primary)] text-[var(--primary)] font-medium py-2.5 rounded-full mb-8 hover:bg-[var(--input-bg)] transition-colors"
        >
          Compose
        </button>

        {/* Navigation */}
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold text-[var(--text-muted)] px-3 mb-2">CORE</span>
          
          <button 
            onClick={() => setActiveTab('scheduled')}
            className={`flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'scheduled' ? 'bg-[var(--input-bg)] text-black font-medium' : 'text-[var(--text-muted)] hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Clock className="w-[18px] h-[18px]" />
              <span className="text-[14px]">Scheduled</span>
            </div>
            <span className="text-[12px] font-mono">{scheduledEmails.length}</span>
          </button>

          <button 
            onClick={() => setActiveTab('sent')}
            className={`flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'sent' ? 'bg-[var(--input-bg)] text-black font-medium' : 'text-[var(--text-muted)] hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Send className="w-[18px] h-[18px]" />
              <span className="text-[14px]">Sent</span>
            </div>
            <span className="text-[12px] font-mono">{sentEmails.length}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'compose' ? (
        <ComposeForm onBack={() => { setActiveTab('scheduled'); fetchEmails(); }} />
      ) : selectedEmail ? (
        <EmailDetail email={selectedEmail} onBack={() => setSelectedEmail(null)} />
      ) : (
        <div className="flex-1 flex flex-col">
          
          {/* Top Header / Search */}
          <div className="h-[72px] border-b border-[var(--border-color)] flex items-center px-8 justify-between">
            <div className="relative w-[600px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input 
                type="text" 
                placeholder="Search" 
                className="w-full bg-gray-50 border border-transparent focus:border-[var(--border-color)] outline-none rounded-full py-2 pl-10 pr-4 text-[14px]"
              />
            </div>
            <div className="flex items-center gap-4 text-[var(--text-muted)]">
              <button className="hover:text-black transition-colors"><Filter className="w-5 h-5" /></button>
              <button onClick={fetchEmails} className="hover:text-black transition-colors"><RefreshCw className="w-5 h-5" /></button>
            </div>
          </div>

          {/* Email List */}
          <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
                <span>Loading emails...</span>
              </div>
            ) : (activeTab === 'scheduled' ? scheduledEmails : sentEmails).length === 0 ? (
              <div className="flex items-center justify-center h-full text-[var(--text-muted)] text-[14px]">
                No {activeTab} emails found.
              </div>
            ) : (
              (activeTab === 'scheduled' ? scheduledEmails : sentEmails).map((email) => (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className="flex items-center justify-between px-8 py-4 border-b border-[var(--border-color)] hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-6 flex-1">
                    <span className="text-[14px] font-medium w-48 truncate">To: {email.recipient}</span>
                    <div className={`${activeTab === 'scheduled' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-700'} px-3 py-1 rounded-full text-[12px] font-medium flex items-center gap-1.5 whitespace-nowrap`}>
                      {activeTab === 'scheduled' ? <Clock className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                      {new Date(activeTab === 'scheduled' ? email.scheduledFor : (email.sentAt || email.scheduledFor)).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                    <div className="flex-1 text-[14px] truncate">
                      <span className="font-semibold text-black">{email.campaign.subject}</span>
                      <span className="text-[var(--text-muted)] ml-2">- {email.campaign.body.substring(0, 100)}...</span>
                    </div>
                  </div>
                  <button className="text-gray-300 hover:text-yellow-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Star className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
