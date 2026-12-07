import { useState, useRef, useEffect, ChangeEvent, FormEvent } from 'react';
import {
  ArrowLeft,
  Phone,
  MoreVertical,
  Smile,
  Paperclip,
  Camera,
  Mic,
  Send,
  Check,
  CheckCheck,
  MapPin,
  User,
  Image as ImageIcon,
  Play,
  Pause,
  Square,
  Trash2,
  ExternalLink,
  WifiOff,
  MessageSquare,
} from 'lucide-react';
import { ChatThread, Contact, Message, MessageKind } from '../types/chat';
import { Avatar } from './Avatar';
import { buildSmsUri, formatDuration, formatMessageTime } from '../data/seedData';

interface ChatScreenProps {
  chat: ChatThread;
  messages: Message[];
  contacts: Contact[];
  offlineActive: boolean;
  onBack: () => void;
  onSendMessage: (payload: {
    chatId: string;
    text: string;
    kind: MessageKind;
    mediaUrl?: string;
    voiceDurationSec?: number;
    attachmentMeta?: string;
  }) => void;
  onCall: (contact: Contact) => void;
  onSimulateReply: (chatId: string) => void;
  onClearChat: (chatId: string) => void;
}

const EMOJI_LIST = [
  '😀', '😂', '🥰', '🙏', '👍', '🔥', '❤️', '🎉',
  '👋', '🤝', '💪', '🌞', '🌧️', '🚌', '🛵', '📱',
  '🔋', '💬', '✅', '📍', '🛒', '🌾', '☕', '🍌',
];

function VoiceNoteBubble({
  mediaUrl,
  durationSec = 4,
  isMe,
}: {
  mediaUrl?: string;
  durationSec?: number;
  isMe: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioRef.current) audioRef.current.pause();
      return;
    }

    setPlaying(true);
    if (mediaUrl && mediaUrl.startsWith('data:audio')) {
      const audio = new Audio(mediaUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setPlaying(false);
        setProgress(0);
      };
      audio.play().catch(() => {
        // Fallback visual playback timer
      });
    }

    const totalTicks = Math.max(10, durationSec * 5);
    let tick = 0;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      tick += 1;
      const pct = Math.min(100, (tick / totalTicks) * 100);
      setProgress(pct);
      if (tick >= totalTicks) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setPlaying(false);
        setProgress(0);
      }
    }, 200);
  };

  return (
    <div className="flex items-center gap-2.5 min-w-[200px] py-1">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
          isMe ? 'bg-[#00A884] text-white' : 'bg-[#E9EDEF] text-[#3B4A54]'
        }`}
      >
        {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-0.5 h-5">
          {[35, 70, 50, 90, 45, 80, 65, 95, 55, 75, 40, 85, 60, 50, 75, 40].map((h, i) => {
            const active = (i / 16) * 100 <= progress;
            return (
              <span
                key={i}
                style={{ height: `${Math.round((h / 100) * 18)}px` }}
                className={`w-1 rounded-full transition-colors ${
                  active ? 'bg-[#00A884]' : 'bg-[#8696A0]/50'
                }`}
              />
            );
          })}
        </div>
        <span className="text-[11px] font-mono tabular-nums text-[#667781]">
          {formatDuration(durationSec)} · Voice SMS
        </span>
      </div>
    </div>
  );
}

export function ChatScreen({
  chat,
  messages,
  contacts,
  offlineActive,
  onBack,
  onSendMessage,
  onCall,
  onSimulateReply,
  onClearChat,
}: ChatScreenProps) {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordIntervalRef = useRef<number | null>(null);

  const contact = !chat.isGroup
    ? contacts.find((c) => c.id === chat.contactId)
    : undefined;

  const groupMembers = chat.isGroup
    ? contacts.filter((c) => chat.memberIds.includes(c.id))
    : [];

  const memberPhones = chat.isGroup
    ? groupMembers.map((m) => m.phone)
    : contact
      ? [contact.phone]
      : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, chat.id]);

  useEffect(() => {
    return () => {
      if (recordIntervalRef.current) window.clearInterval(recordIntervalRef.current);
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage({
      chatId: chat.id,
      text: trimmed,
      kind: 'text',
    });
    setText('');
    setShowEmoji(false);
    setShowAttach(false);
  };

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendMessage({
          chatId: chat.id,
          text: text.trim() || 'Photo sent via MK Chat SMS',
          kind: 'image',
          mediaUrl: reader.result,
        });
        setText('');
        setShowAttach(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSendLocation = () => {
    onSendMessage({
      chatId: chat.id,
      text: 'Shared GPS location via SMS',
      kind: 'location',
      attachmentMeta: '0.3476° N, 32.5825° E · Kampala, Uganda',
    });
    setShowAttach(false);
  };

  const handleShareContact = () => {
    const sample = contacts.find((c) => c.id !== chat.contactId) || contacts[0];
    if (!sample) return;
    onSendMessage({
      chatId: chat.id,
      text: `Shared contact: ${sample.name}`,
      kind: 'contact',
      attachmentMeta: sample.phone,
    });
    setShowAttach(false);
  };

  const startVoiceRecording = async () => {
    setShowEmoji(false);
    setShowAttach(false);
    setRecordSec(0);
    setRecording(true);
    audioChunksRef.current = [];

    recordIntervalRef.current = window.setInterval(() => {
      setRecordSec((s) => s + 1);
    }, 1000);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        recorder.start();
      }
    } catch {
      // Offline synthetic voice clip fallback if mic permission is blocked
    }
  };

  const stopAndSendVoice = () => {
    if (recordIntervalRef.current) window.clearInterval(recordIntervalRef.current);
    const finalSec = Math.max(2, recordSec);
    setRecording(false);
    setRecordSec(0);

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          onSendMessage({
            chatId: chat.id,
            text: `Voice note (${formatDuration(finalSec)})`,
            kind: 'voice',
            mediaUrl: typeof reader.result === 'string' ? reader.result : undefined,
            voiceDurationSec: finalSec,
          });
        };
        reader.readAsDataURL(blob);
        recorder.stream.getTracks().forEach((t) => t.stop());
      };
      recorder.stop();
      mediaRecorderRef.current = null;
    } else {
      onSendMessage({
        chatId: chat.id,
        text: `Voice note (${formatDuration(finalSec)})`,
        kind: 'voice',
        voiceDurationSec: finalSec,
      });
    }
  };

  const cancelVoiceRecording = () => {
    if (recordIntervalRef.current) window.clearInterval(recordIntervalRef.current);
    setRecording(false);
    setRecordSec(0);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
  };

  const handleOpenNativeSms = () => {
    const draft = text.trim() || 'Hello from MK Chat!';
    const uri = buildSmsUri(memberPhones, draft);
    window.location.href = uri;
    setShowMenu(false);
  };

  const statusSubtitle = chat.isGroup
    ? groupMembers.map((m) => m.name.split(' ')[0]).join(', ') || 'Group SMS'
    : contact?.isOnline
      ? 'Online'
      : contact?.lastSeen || 'SMS Reachable';

  const callTarget: Contact = contact || {
    id: chat.id,
    name: chat.name,
    phone: memberPhones[0] || '+256 772 418 920',
    avatar: chat.avatar,
    about: 'Group Phone Call',
    hasMkChat: true,
    isOnline: true,
    lastSeen: 'Online',
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#EFEAE2] relative">
      {/* Top WhatsApp Dark Green Chat Bar */}
      <header className="bg-[#075E54] text-white h-14 px-2 sm:px-4 flex items-center justify-between shrink-0 z-20 shadow-xs">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chats"
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <Avatar src={chat.avatar} name={chat.name} isGroup={chat.isGroup} size="sm" />

          <div className="min-w-0">
            <h2 className="font-display font-semibold text-[15px] leading-tight truncate">
              {chat.name}
            </h2>
            <p className="text-[12px] text-white/80 truncate leading-tight mt-0.5">
              {statusSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 relative">
          <button
            type="button"
            onClick={() => onCall(callTarget)}
            aria-label="Phone call using airtime"
            title="Voice call (uses phone airtime, no data)"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#25D366] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Phone className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={() => setShowMenu((m) => !m)}
            aria-label="Chat options"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-1 top-12 z-40 w-56 bg-white text-[#111B21] rounded-xl shadow-lg border border-[#E9EDEF] py-1.5 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    onSimulateReply(chat.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-2.5"
                >
                  <MessageSquare className="w-4 h-4 text-[#008069]" />
                  <span>Simulate incoming SMS</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenNativeSms}
                  className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-2.5"
                >
                  <ExternalLink className="w-4 h-4 text-[#54656F]" />
                  <span>Open in Phone SMS app</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearChat(chat.id);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] text-red-600 flex items-center gap-2.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear chat</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Offline Mode Banner */}
      {offlineActive && (
        <div className="bg-[#FFF8DB] border-b border-[#EFE2AF] px-4 py-1.5 flex items-center justify-between text-xs text-[#5C4911] shrink-0 z-10">
          <div className="flex items-center gap-2 font-medium">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline Mode - Using SMS</span>
          </div>
          <span className="text-[11px] text-[#7A621A] hidden sm:inline">
            No mobile data used · Standard SMS airtime applies
          </span>
        </div>
      )}

      {/* Messages Feed */}
      <div
        className="flex-1 overflow-y-auto mk-scroll mk-chat-wallpaper px-3 sm:px-6 md:px-10 py-4 space-y-2"
        onClick={() => {
          setShowEmoji(false);
          setShowAttach(false);
        }}
      >
        {/* Day indicator & Encryption/SMS notice */}
        <div className="flex flex-col items-center gap-2 mb-3">
          <span className="text-[11px] font-medium text-[#54656F] bg-white/90 px-3 py-1 rounded-lg shadow-2xs">
            Today
          </span>
          <div className="max-w-md text-center bg-[#FFEECD]/95 text-[#54656F] text-[11px] px-3.5 py-2 rounded-lg shadow-2xs leading-relaxed">
            Messages in MK Chat are sent via standard phone SMS without internet data. Airtime SMS rates apply.
          </div>
        </div>

        {messages.map((msg) => {
          const isMe = msg.senderId === 'me';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`relative max-w-[85%] sm:max-w-[70%] rounded-lg px-3 py-2 shadow-2xs ${
                  isMe
                    ? 'bg-[#D9FDD3] text-[#111B21] rounded-tr-none'
                    : 'bg-white text-[#111B21] rounded-tl-none'
                }`}
              >
                {chat.isGroup && !isMe && msg.senderName && (
                  <p className="text-xs font-semibold text-[#008069] mb-0.5">
                    {msg.senderName}
                  </p>
                )}

                {msg.kind === 'image' && msg.mediaUrl && (
                  <div className="mb-1.5 rounded-md overflow-hidden bg-black/5 max-w-[260px]">
                    <img
                      src={msg.mediaUrl}
                      alt="SMS Photo attachment"
                      referrerPolicy="no-referrer"
                      className="w-full max-h-60 object-cover"
                    />
                  </div>
                )}

                {msg.kind === 'voice' && (
                  <VoiceNoteBubble
                    mediaUrl={msg.mediaUrl}
                    durationSec={msg.voiceDurationSec}
                    isMe={isMe}
                  />
                )}

                {msg.kind === 'location' && (
                  <div className="mb-1.5 rounded-md bg-black/5 p-2.5 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#008069] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#111B21]">Location Pin</p>
                      <p className="text-[#54656F] font-mono text-[11px]">{msg.attachmentMeta}</p>
                    </div>
                  </div>
                )}

                {msg.kind === 'contact' && (
                  <div className="mb-1.5 rounded-md bg-black/5 p-2.5 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#00A884] text-white flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="text-xs">
                      <p className="font-semibold text-[#111B21]">{msg.text}</p>
                      <p className="text-[#54656F] font-mono tabular-nums">{msg.attachmentMeta}</p>
                    </div>
                  </div>
                )}

                {msg.kind !== 'voice' && msg.kind !== 'contact' && (
                  <p className="text-[14.5px] leading-[1.4] whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>
                )}

                <div className="flex items-center justify-end gap-1.5 mt-1 select-none">
                  <span className="text-[11px] text-[#667781] tabular-nums">
                    {formatMessageTime(msg.timestamp)}
                  </span>
                  {isMe && (
                    msg.status === 'delivered' ? (
                      <CheckCheck className="w-4 h-4 text-[#53BDEB]" aria-label="Delivered via SMS" />
                    ) : (
                      <Check className="w-4 h-4 text-[#667781]" aria-label="Sending via SMS" />
                    )
                  )}
                </div>
              </div>

              {isMe && msg.viaSms && (
                <span className="text-[10.5px] text-[#54656F] mt-0.5 px-1 font-medium">
                  {msg.recipientCount && msg.recipientCount > 1
                    ? `Sent via SMS (${msg.recipientCount} members) - No Data Used`
                    : 'Sent via SMS - No Data Used'}
                </span>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Emoji Popover */}
      {showEmoji && (
        <div className="absolute bottom-16 left-3 right-3 sm:right-auto sm:w-80 bg-white rounded-2xl shadow-xl border border-[#E9EDEF] p-3 z-30">
          <div className="grid grid-cols-8 gap-1">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setText((prev) => prev + emoji)}
                className="h-9 flex items-center justify-center text-xl hover:bg-[#F0F2F5] rounded-lg cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Attach Tray */}
      {showAttach && (
        <div className="absolute bottom-16 left-3 right-3 sm:right-auto sm:w-72 bg-white rounded-2xl shadow-xl border border-[#E9EDEF] p-3 z-30 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-[#F5F6F6] cursor-pointer"
          >
            <span className="w-11 h-11 rounded-full bg-[#7F66FF] text-white flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium text-[#3B4A54]">Gallery</span>
          </button>

          <button
            type="button"
            onClick={handleSendLocation}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-[#F5F6F6] cursor-pointer"
          >
            <span className="w-11 h-11 rounded-full bg-[#00A884] text-white flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium text-[#3B4A54]">Location</span>
          </button>

          <button
            type="button"
            onClick={handleShareContact}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-[#F5F6F6] cursor-pointer"
          >
            <span className="w-11 h-11 rounded-full bg-[#009DE2] text-white flex items-center justify-center">
              <User className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium text-[#3B4A54]">Contact</span>
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleImagePick}
        className="hidden"
      />

      {/* Bottom Composer */}
      <footer className="bg-[#F0F2F5] px-2 sm:px-3 py-2 shrink-0 z-20 border-t border-[#E9EDEF]">
        {recording ? (
          <div className="flex items-center justify-between gap-3 bg-white rounded-full px-4 h-12 shadow-2xs">
            <div className="flex items-center gap-2.5 text-red-600">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
              <span className="text-sm font-mono font-semibold tabular-nums">
                Recording {formatDuration(recordSec)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelVoiceRecording}
                className="px-3 py-1.5 text-xs font-medium text-[#667781] hover:text-red-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={stopAndSendVoice}
                className="h-9 px-4 rounded-full bg-[#25D366] hover:bg-[#1FD060] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Send Voice SMS</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex-1 flex items-center bg-white rounded-full px-2 sm:px-3 min-h-[46px] shadow-2xs border border-[#E9EDEF]">
              <button
                type="button"
                onClick={() => {
                  setShowEmoji((s) => !s);
                  setShowAttach(false);
                }}
                aria-label="Emoji"
                className="min-h-[40px] min-w-[38px] flex items-center justify-center text-[#54656F] hover:text-[#075E54] rounded-full cursor-pointer"
              >
                <Smile className="w-5 h-5" />
              </button>

              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Message via SMS (No Data)"
                className="flex-1 bg-transparent px-2 text-[15px] text-[#111B21] placeholder:text-[#667781] focus:outline-none min-w-0"
              />

              <button
                type="button"
                onClick={() => {
                  setShowAttach((s) => !s);
                  setShowEmoji(false);
                }}
                aria-label="Attach"
                className="min-h-[40px] min-w-[38px] flex items-center justify-center text-[#54656F] hover:text-[#075E54] rounded-full cursor-pointer"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Camera"
                className="min-h-[40px] min-w-[38px] flex items-center justify-center text-[#54656F] hover:text-[#075E54] rounded-full cursor-pointer"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={startVoiceRecording}
              aria-label="Record voice note"
              title="Record voice note"
              className="w-11 h-11 rounded-full bg-white border border-[#E9EDEF] text-[#54656F] hover:text-[#075E54] flex items-center justify-center shrink-0 shadow-2xs cursor-pointer"
            >
              <Mic className="w-5 h-5" />
            </button>

            <button
              type="submit"
              aria-label="Send SMS"
              title="Send via SMS (No Data Used)"
              className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#1FD060] text-white flex items-center justify-center shrink-0 shadow-sm transition-colors cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        )}
      </footer>
    </div>
  );
}
