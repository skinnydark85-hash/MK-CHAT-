import { useState, useEffect, FormEvent } from 'react';
import { X, Send } from 'lucide-react';
import { StatusItem } from '../types/chat';
import { Avatar } from './Avatar';
import { formatChatListTime, formatStatusExpiry } from '../data/seedData';

interface StatusViewerProps {
  status: StatusItem;
  onClose: () => void;
  onReplyViaSms: (authorId: string, replyText: string) => void;
}

export function StatusViewer({ status, onClose, onReplyViaSms }: StatusViewerProps) {
  const [progress, setProgress] = useState(0);
  const [reply, setReply] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          onClose();
          return 100;
        }
        return p + 1.5;
      });
    }, 90);
    return () => window.clearInterval(timer);
  }, [onClose]);

  const handleReply = (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || status.authorId === 'me') return;
    onReplyViaSms(status.authorId, `Replying to status: "${reply.trim()}"`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B141A] text-white flex flex-col">
      {/* Progress bar */}
      <div className="px-3 pt-3">
        <div className="h-1 w-full bg-white/25 rounded-full overflow-hidden">
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-white transition-all duration-75"
          />
        </div>
      </div>

      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar src={status.authorAvatar} name={status.authorName} size="sm" />
          <div>
            <p className="font-semibold text-sm">{status.authorName}</p>
            <p className="text-xs text-white/70">
              {formatChatListTime(status.createdAt)} · {formatStatusExpiry(status.expiresAt)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close status"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        {status.kind === 'image' && status.mediaUrl && (
          <img
            src={status.mediaUrl}
            alt={status.caption || status.authorName}
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full rounded-xl object-contain"
          />
        )}
        {status.kind === 'video' && status.mediaUrl && (
          <video
            src={status.mediaUrl}
            controls
            autoPlay
            className="max-h-full max-w-full rounded-xl"
          />
        )}
        {status.kind === 'text' && (
          <div
            style={{ backgroundColor: status.bgColor || '#075E54' }}
            className="w-full max-w-lg rounded-2xl p-8 sm:p-12 text-center shadow-2xl"
          >
            <p className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
              {status.text}
            </p>
          </div>
        )}
      </div>

      {status.caption && (
        <p className="text-center text-sm text-white/90 px-6 pb-3">{status.caption}</p>
      )}

      {/* Reply via SMS */}
      {status.authorId !== 'me' && (
        <form
          onSubmit={handleReply}
          className="p-4 max-w-lg mx-auto w-full flex items-center gap-2"
        >
          <input
            type="text"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder={`Reply to ${status.authorName} via SMS...`}
            className="flex-1 h-11 px-4 rounded-full bg-white/15 text-sm text-white placeholder:text-white/60 focus:outline-none focus:bg-white/20"
          />
          <button
            type="submit"
            aria-label="Send SMS reply"
            className="w-11 h-11 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
}
