import { ArrowLeft, Star, Archive, Trash2 } from 'lucide-react';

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

interface EmailDetailProps {
  email: EmailJob;
  onBack: () => void;
}

function getInitials(email: string) {
  return email.charAt(0).toUpperCase();
}

export default function EmailDetail({ email, onBack }: EmailDetailProps) {
  const displayDate = email.sentAt
    ? new Date(email.sentAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : new Date(email.scheduledFor).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="h-[72px] flex items-center justify-between px-6 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-black" />
          </button>
          <div>
            <h2 className="text-[16px] font-semibold text-black">{email.campaign.subject}</h2>
            <span className="text-[12px] text-[var(--text-muted)]">
              To: <span className="text-[var(--primary)]">{email.recipient}</span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <button className="p-2 hover:text-yellow-400 hover:bg-gray-50 rounded-full transition-colors">
            <Star className="w-5 h-5" />
          </button>
          <button className="p-2 hover:text-black hover:bg-gray-50 rounded-full transition-colors">
            <Archive className="w-5 h-5" />
          </button>
          <button className="p-2 hover:text-red-500 hover:bg-gray-50 rounded-full transition-colors">
            <Trash2 className="w-5 h-5" />
          </button>
          {/* Avatar */}
          <div className="w-9 h-9 bg-[var(--primary)] rounded-full flex items-center justify-center ml-2">
            <span className="text-white text-[14px] font-bold">{getInitials(email.campaign.senderEmail)}</span>
          </div>
        </div>
      </div>

      {/* Email Body */}
      <div className="flex-1 overflow-auto px-10 py-8">
        {/* Sender Info */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--primary)] rounded-full flex items-center justify-center shrink-0">
              <span className="text-white text-[15px] font-bold">{getInitials(email.campaign.senderEmail)}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold text-black">{email.campaign.senderEmail}</span>
                <span className="text-[13px] text-[var(--text-muted)]">&lt;{email.campaign.senderEmail}&gt;</span>
              </div>
              <span className="text-[12px] text-[var(--text-muted)]">to {email.recipient} ▾</span>
            </div>
          </div>
          <span className="text-[13px] text-[var(--text-muted)] shrink-0">{displayDate}</span>
        </div>

        {/* Email Body Text */}
        <div className="text-[14px] text-[#1C1C1C] leading-relaxed max-w-2xl whitespace-pre-wrap">
          {email.campaign.body}
        </div>

        {/* Attachments Section */}
        {email.campaign.attachments && Array.isArray(email.campaign.attachments) && email.campaign.attachments.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-4">
            {email.campaign.attachments.map((file: any, idx: number) => {
              // If it's an image, render a preview card like in Figma
              if (file.type && file.type.startsWith('image/')) {
                return (
                  <div key={idx} className="w-[200px] border border-[var(--border-color)] rounded-xl overflow-hidden flex flex-col bg-gray-50">
                    <div className="h-[120px] bg-gray-200 overflow-hidden flex items-center justify-center">
                      <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="px-3 py-2 flex flex-col gap-0.5">
                      <span className="text-[12px] font-medium text-black truncate">{file.name}</span>
                      <span className="text-[11px] text-[var(--text-muted)]">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                    </div>
                  </div>
                );
              }
              // Generic file attachment
              return (
                <div key={idx} className="px-4 py-2 border border-[var(--border-color)] rounded-lg bg-gray-50 flex items-center gap-3">
                  <span className="text-[13px] font-medium text-black max-w-[200px] truncate">{file.name}</span>
                  <span className="text-[11px] text-[var(--text-muted)]">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Status badge */}
        <div className="mt-8">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-medium ${
            email.status === 'SENT'
              ? 'bg-green-100 text-green-700'
              : email.status === 'FAILED'
              ? 'bg-red-100 text-red-600'
              : 'bg-orange-100 text-orange-600'
          }`}>
            {email.status === 'SENT' ? '✓ Delivered' : email.status === 'FAILED' ? '✕ Failed' : '⏱ Scheduled'}
          </span>
        </div>
      </div>
    </div>
  );
}
