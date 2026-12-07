import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import { Plus, Camera, Type, X, Clock } from 'lucide-react';
import { StatusItem, UserProfile } from '../types/chat';
import { Avatar } from './Avatar';
import { formatChatListTime, formatStatusExpiry } from '../data/seedData';

interface StatusTabProps {
  profile: UserProfile;
  statuses: StatusItem[];
  onViewStatus: (status: StatusItem) => void;
  onAddStatus: (item: Omit<StatusItem, 'id' | 'createdAt' | 'expiresAt' | 'viewed'>) => void;
}

const TEXT_STATUS_COLORS = ['#075E54', '#128C7E', '#1F2C34', '#8B4513', '#3E4EB8'];

export function StatusTab({ profile, statuses, onViewStatus, onAddStatus }: StatusTabProps) {
  const [composerMode, setComposerMode] = useState<'none' | 'text'>('none');
  const [textBody, setTextBody] = useState('');
  const [bgIndex, setBgIndex] = useState(0);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const now = Date.now();
  const activeStatuses = statuses.filter((s) => s.expiresAt > now);
  const myStatuses = activeStatuses.filter((s) => s.authorId === 'me');
  const friendStatuses = activeStatuses.filter((s) => s.authorId !== 'me');
  const recentUpdates = friendStatuses.filter((s) => !s.viewed);
  const viewedUpdates = friendStatuses.filter((s) => s.viewed);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddStatus({
          authorId: 'me',
          authorName: profile.name,
          authorAvatar: profile.avatar,
          kind: isVideo ? 'video' : 'image',
          mediaUrl: reader.result,
          caption: 'Shared via MK Chat',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishTextStatus = (e: FormEvent) => {
    e.preventDefault();
    if (!textBody.trim()) return;
    onAddStatus({
      authorId: 'me',
      authorName: profile.name,
      authorAvatar: profile.avatar,
      kind: 'text',
      text: textBody.trim(),
      bgColor: TEXT_STATUS_COLORS[bgIndex],
    });
    setTextBody('');
    setComposerMode('none');
  };

  return (
    <div className="flex-1 overflow-y-auto mk-scroll bg-white relative">
      {/* My Status Row */}
      <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#F0F2F5]">
        <button
          type="button"
          onClick={() => {
            if (myStatuses.length > 0) {
              onViewStatus(myStatuses[0]);
            } else {
              mediaInputRef.current?.click();
            }
          }}
          className="flex items-center gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
        >
          <div className="relative">
            <Avatar
              src={profile.avatar}
              name={profile.name}
              size="md"
              statusRing={myStatuses.length > 0 ? 'unseen' : 'none'}
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#25D366] text-white flex items-center justify-center border-2 border-white">
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-[15px] text-[#111B21]">My status</p>
            <p className="text-xs text-[#667781] truncate">
              {myStatuses.length > 0
                ? `${myStatuses.length} update · ${formatStatusExpiry(myStatuses[0].expiresAt)}`
                : 'Tap to add photo, video or text (24h expiry)'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setComposerMode('text')}
            aria-label="Add text status"
            title="Write text status"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#F0F2F5] hover:bg-[#E9EDEF] text-[#3B4A54] flex items-center justify-center cursor-pointer"
          >
            <Type className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mediaInputRef.current?.click()}
            aria-label="Add photo or video status"
            title="Add photo or video status"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#25D366] hover:bg-[#1FD060] text-white flex items-center justify-center cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
      </div>

      <input
        ref={mediaInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Recent Updates */}
      {recentUpdates.length > 0 && (
        <div>
          <div className="px-4 py-2 text-xs font-semibold text-[#008069] bg-[#F8FAFB]">
            Recent updates
          </div>
          {recentUpdates.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onViewStatus(st)}
              className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F5F6F6] transition-colors text-left min-h-[68px] cursor-pointer"
            >
              <Avatar
                src={st.authorAvatar}
                name={st.authorName}
                size="md"
                statusRing="unseen"
              />
              <div className="flex-1 min-w-0 border-b border-[#F0F2F5] pb-3 -mb-3">
                <p className="font-medium text-[15px] text-[#111B21] truncate">{st.authorName}</p>
                <div className="flex items-center gap-1.5 text-xs text-[#667781] mt-0.5">
                  <span>{formatChatListTime(st.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1 text-[#008069]">
                    <Clock className="w-3 h-3" />
                    {formatStatusExpiry(st.expiresAt)}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Viewed Updates */}
      {viewedUpdates.length > 0 && (
        <div>
          <div className="px-4 py-2 text-xs font-semibold text-[#667781] bg-[#F8FAFB]">
            Viewed updates
          </div>
          {viewedUpdates.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onViewStatus(st)}
              className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F5F6F6] transition-colors text-left min-h-[68px] cursor-pointer"
            >
              <Avatar
                src={st.authorAvatar}
                name={st.authorName}
                size="md"
                statusRing="seen"
              />
              <div className="flex-1 min-w-0 border-b border-[#F0F2F5] pb-3 -mb-3">
                <p className="font-medium text-[15px] text-[#111B21] truncate">{st.authorName}</p>
                <div className="flex items-center gap-1.5 text-xs text-[#667781] mt-0.5">
                  <span>{formatChatListTime(st.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatStatusExpiry(st.expiresAt)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {friendStatuses.length === 0 && myStatuses.length === 0 && (
        <div className="p-8 text-center text-sm text-[#667781]">
          No active statuses right now. Statuses automatically expire after 24 hours.
        </div>
      )}

      {/* Text Status Composer Modal */}
      {composerMode === 'text' && (
        <div
          style={{ backgroundColor: TEXT_STATUS_COLORS[bgIndex] }}
          className="fixed inset-0 z-50 flex flex-col justify-between p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setComposerMode('none')}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/20 hover:bg-black/30"
              aria-label="Close status composer"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setBgIndex((i) => (i + 1) % TEXT_STATUS_COLORS.length)}
              className="px-4 py-2 rounded-full bg-black/25 hover:bg-black/35 text-xs font-semibold"
            >
              Change Color
            </button>
          </div>

          <form onSubmit={handlePublishTextStatus} className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full gap-6">
            <textarea
              value={textBody}
              onChange={(e) => setTextBody(e.target.value)}
              placeholder="Type a status update (24h expiry)..."
              rows={4}
              autoFocus
              className="w-full bg-transparent text-center text-2xl sm:text-3xl font-display font-semibold placeholder:text-white/60 focus:outline-none resize-none"
            />
            <button
              type="submit"
              disabled={!textBody.trim()}
              className="px-8 h-12 rounded-full bg-[#25D366] hover:bg-[#1FD060] disabled:opacity-40 text-white font-semibold text-sm shadow-lg cursor-pointer"
            >
              Post Status (24h)
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
