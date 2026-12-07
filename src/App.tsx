import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  MoreVertical,
  Plus,
  Check,
  CheckCheck,
  WifiOff,
  MessageSquare,
  Phone,
  X,
  Users,
  UserCircle,
  Settings as SettingsIcon,
  RefreshCw,
} from 'lucide-react';
import {
  AppSettings,
  CallRecord,
  ChatThread,
  Contact,
  Message,
  MessageKind,
  MkChatState,
  StatusItem,
  UserProfile,
} from './types/chat';
import {
  CONTEXTUAL_SMS_REPLIES,
  formatChatListTime,
} from './data/seedData';
import { loadState, resetStateToDemo, saveState } from './utils/storage';
import { Avatar } from './components/Avatar';
import { PhoneLogin } from './components/PhoneLogin';
import { ChatScreen } from './components/ChatScreen';
import { ContactsModal } from './components/ContactsModal';
import { NewGroupModal } from './components/NewGroupModal';
import { StatusTab } from './components/StatusTab';
import { StatusViewer } from './components/StatusViewer';
import { CallsTab } from './components/CallsTab';
import { ActiveCallOverlay } from './components/ActiveCallOverlay';
import { ProfileModal } from './components/ProfileModal';
import { SettingsModal } from './components/SettingsModal';

type HomeTab = 'chats' | 'status' | 'calls';

export default function App() {
  const [state, setState] = useState<MkChatState>(() => loadState());
  const [activeTab, setActiveTab] = useState<HomeTab>('chats');
  const [activeChatId, setActiveChatId] = useState<string | null>(() => {
    const initial = loadState();
    return initial.chats[0]?.id ?? null;
  });
  // On mobile (< md), start on Home Screen list so user sees Chats/Status/Calls tabs first
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [isBrowserOnline, setIsBrowserOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : false
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const [showContactsModal, setShowContactsModal] = useState<'chat' | 'call' | null>(null);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [viewingStatus, setViewingStatus] = useState<StatusItem | null>(null);
  const [activeCallContact, setActiveCallContact] = useState<Contact | null>(null);
  const [toastNotice, setToastNotice] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => setIsBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const offlineActive = state.settings.offlineMode || !isBrowserOnline;

  const showNotice = useCallback(
    (title: string, body: string) => {
      if (!state.settings.notifications) return;
      setToastNotice({ title, body });
      window.setTimeout(() => {
        setToastNotice((prev) => (prev?.title === title && prev?.body === body ? null : prev));
      }, 3200);
    },
    [state.settings.notifications]
  );

  const handleLoginComplete = ({
    phone,
    name,
    carrier,
  }: {
    phone: string;
    name: string;
    carrier: string;
  }) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: {
        ...prev.profile,
        phone,
        name,
        carrier,
      },
    }));
  };

  const openChat = (chatId: string) => {
    setActiveChatId(chatId);
    setMobileShowChat(true);
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
    }));
  };

  const openOrCreateChatForContact = (contact: Contact) => {
    const existing = state.chats.find(
      (c) => !c.isGroup && c.contactId === contact.id
    );
    if (existing) {
      setShowContactsModal(null);
      openChat(existing.id);
      return;
    }

    const newChatId = `chat_${contact.id}_${Date.now()}`;
    const newChat: ChatThread = {
      id: newChatId,
      isGroup: false,
      name: contact.name,
      avatar: contact.avatar,
      contactId: contact.id,
      memberIds: [contact.id],
      unreadCount: 0,
      lastActivity: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      chats: [newChat, ...prev.chats],
      messages: { ...prev.messages, [newChatId]: [] },
    }));
    setShowContactsModal(null);
    setActiveChatId(newChatId);
    setMobileShowChat(true);
  };

  const triggerIncomingReply = useCallback(
    (chatId: string) => {
      setState((prev) => {
        const chat = prev.chats.find((c) => c.id === chatId);
        if (!chat) return prev;
        const senderId = chat.memberIds[0] || 'c1';
        const sender = prev.contacts.find((c) => c.id === senderId);
        const replyText =
          CONTEXTUAL_SMS_REPLIES[Math.floor(Math.random() * CONTEXTUAL_SMS_REPLIES.length)];

        const replyMsg: Message = {
          id: `m_in_${Date.now()}`,
          chatId,
          senderId,
          senderName: sender?.name || chat.name,
          text: replyText,
          kind: 'text',
          timestamp: Date.now(),
          status: 'delivered',
          viaSms: true,
        };

        const isViewing = activeChatId === chatId;
        return {
          ...prev,
          chats: prev.chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  lastActivity: replyMsg.timestamp,
                  unreadCount: isViewing ? 0 : c.unreadCount + 1,
                }
              : c
          ),
          messages: {
            ...prev.messages,
            [chatId]: [...(prev.messages[chatId] || []), replyMsg],
          },
        };
      });
    },
    [activeChatId]
  );

  const handleSendMessage = ({
    chatId,
    text,
    kind,
    mediaUrl,
    voiceDurationSec,
    attachmentMeta,
  }: {
    chatId: string;
    text: string;
    kind: MessageKind;
    mediaUrl?: string;
    voiceDurationSec?: number;
    attachmentMeta?: string;
  }) => {
    const targetChat = state.chats.find((c) => c.id === chatId);
    const recipientCount = targetChat?.isGroup ? targetChat.memberIds.length : 1;
    const msgId = `m_${Date.now()}`;
    const timestamp = Date.now();

    const newMsg: Message = {
      id: msgId,
      chatId,
      senderId: 'me',
      text,
      kind,
      mediaUrl,
      voiceDurationSec,
      attachmentMeta,
      timestamp,
      status: 'sent',
      viaSms: true,
      recipientCount,
    };

    setState((prev) => ({
      ...prev,
      smsSentCount: prev.smsSentCount + Math.max(1, recipientCount),
      chats: prev.chats.map((c) =>
        c.id === chatId ? { ...c, lastActivity: timestamp, unreadCount: 0 } : c
      ),
      messages: {
        ...prev.messages,
        [chatId]: [...(prev.messages[chatId] || []), newMsg],
      },
    }));

    // Simulate SMS delivery confirmation report (single tick -> blue double tick)
    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        messages: {
          ...prev.messages,
          [chatId]: (prev.messages[chatId] || []).map((m) =>
            m.id === msgId ? { ...m, status: 'delivered' } : m
          ),
        },
      }));
    }, 550);

    // Simulate realistic SMS reply after 2.2s if autoReplyDemo is enabled
    if (state.settings.autoReplyDemo && kind === 'text') {
      window.setTimeout(() => {
        triggerIncomingReply(chatId);
      }, 2200);
    }
  };

  const handleCreateGroup = ({
    name,
    memberIds,
    avatar,
  }: {
    name: string;
    memberIds: string[];
    avatar?: string;
  }) => {
    const newGroupId = `chat_group_${Date.now()}`;
    const now = Date.now();
    const newGroup: ChatThread = {
      id: newGroupId,
      isGroup: true,
      name,
      avatar,
      memberIds,
      unreadCount: 0,
      lastActivity: now,
    };
    const systemWelcome: Message = {
      id: `m_grp_${now}`,
      chatId: newGroupId,
      senderId: 'me',
      text: `Created group "${name}" (${memberIds.length} contacts via SMS)`,
      kind: 'text',
      timestamp: now,
      status: 'delivered',
      viaSms: true,
      recipientCount: memberIds.length,
    };

    setState((prev) => ({
      ...prev,
      chats: [newGroup, ...prev.chats],
      messages: { ...prev.messages, [newGroupId]: [systemWelcome] },
    }));
    setShowNewGroupModal(false);
    setShowContactsModal(null);
    setActiveTab('chats');
    openChat(newGroupId);
  };

  const handleAddContact = (contact: Contact) => {
    setState((prev) => ({
      ...prev,
      contacts: [contact, ...prev.contacts],
    }));
  };

  const handleSyncContacts = (discovered: Contact[]): number => {
    let addedCount = 0;
    setState((prev) => {
      const existingPhones = new Set(
        prev.contacts.map((c) => c.phone.replace(/\D/g, ''))
      );
      const fresh = discovered.filter(
        (d) => !existingPhones.has(d.phone.replace(/\D/g, ''))
      );
      addedCount = fresh.length;
      if (fresh.length === 0) return prev;
      return {
        ...prev,
        contacts: [...prev.contacts, ...fresh],
      };
    });
    return addedCount;
  };

  const handleAddStatus = (
    item: Omit<StatusItem, 'id' | 'createdAt' | 'expiresAt' | 'viewed'>
  ) => {
    const now = Date.now();
    const newStatus: StatusItem = {
      ...item,
      id: `st_${now}`,
      createdAt: now,
      expiresAt: now + 24 * 60 * 60 * 1000,
      viewed: true,
    };
    setState((prev) => ({
      ...prev,
      statuses: [newStatus, ...prev.statuses],
    }));
    showNotice('Status updated', 'Visible to MK Chat contacts for 24 hours');
  };

  const handleViewStatus = (status: StatusItem) => {
    setViewingStatus(status);
    setState((prev) => ({
      ...prev,
      statuses: prev.statuses.map((s) =>
        s.id === status.id ? { ...s, viewed: true } : s
      ),
    }));
  };

  const handleReplyFromStatus = (authorId: string, replyText: string) => {
    const contact = state.contacts.find((c) => c.id === authorId);
    if (!contact) return;
    const existing = state.chats.find((c) => !c.isGroup && c.contactId === contact.id);
    const targetId = existing ? existing.id : `chat_${contact.id}_${Date.now()}`;

    if (!existing) {
      const newChat: ChatThread = {
        id: targetId,
        isGroup: false,
        name: contact.name,
        avatar: contact.avatar,
        contactId: contact.id,
        memberIds: [contact.id],
        unreadCount: 0,
        lastActivity: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        chats: [newChat, ...prev.chats],
        messages: { ...prev.messages, [targetId]: [] },
      }));
    }

    handleSendMessage({ chatId: targetId, text: replyText, kind: 'text' });
    setActiveTab('chats');
    openChat(targetId);
  };

  const handleStartCall = (contact: Contact) => {
    setActiveCallContact(contact);
  };

  const handleEndCall = (durationSec: number) => {
    if (!activeCallContact) return;
    const record: CallRecord = {
      id: `call_${Date.now()}`,
      contactId: activeCallContact.id,
      name: activeCallContact.name,
      phone: activeCallContact.phone,
      avatar: activeCallContact.avatar,
      direction: 'outgoing',
      timestamp: Date.now(),
      durationSec,
      viaAirtime: true,
    };
    setState((prev) => ({
      ...prev,
      calls: [record, ...prev.calls],
    }));
    setActiveCallContact(null);
  };

  const handleClearChat = (chatId: string) => {
    setState((prev) => ({
      ...prev,
      messages: { ...prev.messages, [chatId]: [] },
    }));
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    setState((prev) => ({ ...prev, profile: updated }));
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetDemo = () => {
    const fresh = resetStateToDemo();
    fresh.isAuthenticated = true;
    setState(fresh);
    setActiveChatId(fresh.chats[0]?.id ?? null);
    setShowSettingsModal(false);
    showNotice('Reset complete', 'Sample offline SMS chats restored');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setShowSettingsModal(false);
  };

  const sortedChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...state.chats]
      .filter((c) => {
        if (!q) return true;
        if (c.name.toLowerCase().includes(q)) return true;
        const msgs = state.messages[c.id] || [];
        return msgs.some((m) => m.text.toLowerCase().includes(q));
      })
      .sort((a, b) => b.lastActivity - a.lastActivity);
  }, [state.chats, state.messages, searchQuery]);

  const totalUnreadChats = useMemo(
    () => state.chats.reduce((acc, c) => acc + (c.unreadCount > 0 ? 1 : 0), 0),
    [state.chats]
  );

  const hasUnseenStatus = useMemo(() => {
    const now = Date.now();
    return state.statuses.some((s) => s.expiresAt > now && s.authorId !== 'me' && !s.viewed);
  }, [state.statuses]);

  const activeChat = state.chats.find((c) => c.id === activeChatId) || null;

  if (!state.isAuthenticated) {
    return (
      <PhoneLogin
        initialPhone={state.profile.phone}
        initialName={state.profile.name}
        onComplete={handleLoginComplete}
      />
    );
  }

  return (
    <div className="h-dvh w-full bg-[#F0F2F5] flex overflow-hidden relative">
      {/* Incoming Notification Toast */}
      {toastNotice && (
        <div className="fixed top-4 right-4 z-50 bg-[#111B21] text-white px-4 py-3 rounded-xl shadow-xl border border-white/10 max-w-xs">
          <p className="text-xs font-semibold text-[#25D366]">{toastNotice.title}</p>
          <p className="text-xs text-white/85 mt-0.5">{toastNotice.body}</p>
        </div>
      )}

      {/* LEFT PANE: Home Screen (Chats / Status / Calls) */}
      <aside
        className={`w-full md:w-[370px] lg:w-[410px] h-full flex flex-col bg-white border-r border-[#D1D7DB] relative shrink-0 ${
          mobileShowChat ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Top Dark Green Bar */}
        <header className="bg-[#075E54] text-white shrink-0">
          <div className="h-14 px-4 flex items-center justify-between">
            <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
              MK Chat
            </h1>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((s) => !s);
                  if (searchOpen) setSearchQuery('');
                }}
                aria-label="Search chats"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              >
                {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((m) => !m)}
                  aria-label="Menu"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-12 z-40 w-56 bg-white text-[#111B21] rounded-xl shadow-xl border border-[#E9EDEF] py-1.5 text-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setShowNewGroupModal(true);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-3"
                      >
                        <Users className="w-4 h-4 text-[#54656F]" />
                        <span>New group</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setShowContactsModal('chat');
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-3"
                      >
                        <RefreshCw className="w-4 h-4 text-[#54656F]" />
                        <span>Sync contacts</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setShowProfileModal(true);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-3"
                      >
                        <UserCircle className="w-4 h-4 text-[#54656F]" />
                        <span>Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setShowSettingsModal(true);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-3"
                      >
                        <SettingsIcon className="w-4 h-4 text-[#54656F]" />
                        <span>Settings</span>
                      </button>
                      <div className="my-1 border-t border-[#F0F2F5]" />
                      <button
                        type="button"
                        onClick={() => {
                          handleUpdateSettings({ offlineMode: !state.settings.offlineMode });
                          setMenuOpen(false);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[#F5F6F6] flex items-center gap-3 text-[#008069] font-medium"
                      >
                        <WifiOff className="w-4 h-4" />
                        <span>
                          {state.settings.offlineMode ? 'Disable Offline Banner' : 'Enable Offline Mode'}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Search Bar (Expandable) */}
          {searchOpen && (
            <div className="px-3 pb-2.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats or SMS messages..."
                autoFocus
                className="w-full h-9 px-3.5 rounded-lg bg-white text-sm text-[#111B21] placeholder:text-[#667781] focus:outline-none"
              />
            </div>
          )}

          {/* Tabs: Chats, Status, Calls */}
          <nav className="grid grid-cols-3 h-11 text-[13px] font-display font-semibold tracking-wide">
            <button
              type="button"
              onClick={() => setActiveTab('chats')}
              className={`flex items-center justify-center gap-2 transition-colors cursor-pointer border-b-[3px] ${
                activeTab === 'chats'
                  ? 'border-white text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <span>Chats</span>
              {totalUnreadChats > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#25D366] text-[#075E54] text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {totalUnreadChats}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('status')}
              className={`flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-[3px] ${
                activeTab === 'status'
                  ? 'border-white text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <span>Status</span>
              {hasUnseenStatus && (
                <span className="w-2 h-2 rounded-full bg-[#25D366]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('calls')}
              className={`flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-[3px] ${
                activeTab === 'calls'
                  ? 'border-white text-white'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              <span>Calls</span>
            </button>
          </nav>
        </header>

        {/* Offline Mode Banner */}
        {offlineActive && (
          <div className="bg-[#FFF8DB] border-b border-[#EFE2AF] px-4 py-1.5 flex items-center justify-between text-xs text-[#5C4911] shrink-0">
            <div className="flex items-center gap-2 font-semibold">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>Offline Mode - Using SMS</span>
            </div>
            <span className="text-[11px] text-[#7A621A]">No Data Used</span>
          </div>
        )}

        {/* Tab Body */}
        {activeTab === 'chats' && (
          <div className="flex-1 overflow-y-auto mk-scroll bg-white divide-y divide-[#F0F2F5]">
            {sortedChats.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#667781]">
                No chats match your search. Tap + to start a new SMS chat.
              </div>
            ) : (
              sortedChats.map((chat) => {
                const threadMessages = state.messages[chat.id] || [];
                const lastMsg = threadMessages[threadMessages.length - 1];
                const isSelected = activeChatId === chat.id;

                return (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => openChat(chat.id)}
                    className={`w-full px-4 py-3 flex items-center gap-3.5 text-left transition-colors min-h-[72px] cursor-pointer ${
                      isSelected ? 'bg-[#F0F2F5]' : 'hover:bg-[#F5F6F6]'
                    }`}
                  >
                    <Avatar
                      src={chat.avatar}
                      name={chat.name}
                      isGroup={chat.isGroup}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-[15.5px] text-[#111B21] truncate">
                          {chat.name}
                        </p>
                        <span
                          className={`text-[11.5px] tabular-nums shrink-0 ${
                            chat.unreadCount > 0 ? 'text-[#25D366] font-semibold' : 'text-[#667781]'
                          }`}
                        >
                          {formatChatListTime(lastMsg ? lastMsg.timestamp : chat.lastActivity)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <div className="flex items-center gap-1 min-w-0 text-[13.5px] text-[#667781]">
                          {lastMsg && lastMsg.senderId === 'me' && (
                            lastMsg.status === 'delivered' ? (
                              <CheckCheck className="w-4 h-4 text-[#53BDEB] shrink-0" />
                            ) : (
                              <Check className="w-4 h-4 text-[#8696A0] shrink-0" />
                            )
                          )}
                          <p className="truncate">
                            {lastMsg
                              ? lastMsg.kind === 'voice'
                                ? `Voice message (${lastMsg.voiceDurationSec || 4}s)`
                                : lastMsg.kind === 'image'
                                  ? 'Photo via SMS'
                                  : chat.isGroup && lastMsg.senderId !== 'me' && lastMsg.senderName
                                    ? `${lastMsg.senderName.split(' ')[0]}: ${lastMsg.text}`
                                    : lastMsg.text
                              : 'Tap to send first SMS'}
                          </p>
                        </div>

                        {chat.unreadCount > 0 && (
                          <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#25D366] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'status' && (
          <StatusTab
            profile={state.profile}
            statuses={state.statuses}
            onViewStatus={handleViewStatus}
            onAddStatus={handleAddStatus}
          />
        )}

        {activeTab === 'calls' && (
          <CallsTab
            calls={state.calls}
            contacts={state.contacts}
            onCallContact={handleStartCall}
          />
        )}

        {/* Floating Green + Button */}
        <button
          type="button"
          onClick={() => {
            if (activeTab === 'calls') setShowContactsModal('call');
            else setShowContactsModal('chat');
          }}
          aria-label={activeTab === 'calls' ? 'New airtime call' : 'Start new SMS chat'}
          title={
            activeTab === 'calls'
              ? 'New airtime call'
              : 'Start new SMS chat'
          }
          className="absolute bottom-5 right-5 z-20 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1FD060] text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
        >
          {activeTab === 'calls' ? (
            <Phone className="w-6 h-6" />
          ) : (
            <Plus className="w-7 h-7 stroke-[2.5]" />
          )}
        </button>
      </aside>

      {/* RIGHT PANE: Chat Screen (Full screen on mobile when chat active, split pane on desktop) */}
      <main
        className={`flex-1 h-full min-w-0 ${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        }`}
      >
        {activeChat ? (
          <ChatScreen
            chat={activeChat}
            messages={state.messages[activeChat.id] || []}
            contacts={state.contacts}
            offlineActive={offlineActive}
            onBack={() => setMobileShowChat(false)}
            onSendMessage={handleSendMessage}
            onCall={handleStartCall}
            onSimulateReply={triggerIncomingReply}
            onClearChat={handleClearChat}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#F0F2F5] p-8 text-center border-b-[6px] border-[#25D366]">
            <div className="w-20 h-20 rounded-full bg-[#D9FDD3] text-[#075E54] flex items-center justify-center mb-5">
              <MessageSquare className="w-10 h-10" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#111B21]">
              MK Chat Offline SMS
            </h2>
            <p className="text-sm text-[#54656F] max-w-md mt-2 leading-relaxed">
              Select a chat on the left or tap the green + button to send messages over carrier SMS without using internet data.
            </p>
          </div>
        )}
      </main>

      {/* Modals & Overlays */}
      {showContactsModal && (
        <ContactsModal
          contacts={state.contacts}
          onClose={() => setShowContactsModal(null)}
          onSelectContact={(contact) => {
            if (showContactsModal === 'call') {
              setShowContactsModal(null);
              handleStartCall(contact);
            } else {
              openOrCreateChatForContact(contact);
            }
          }}
          onOpenNewGroup={() => {
            setShowContactsModal(null);
            setShowNewGroupModal(true);
          }}
          onAddContact={handleAddContact}
          onSyncContacts={handleSyncContacts}
        />
      )}

      {showNewGroupModal && (
        <NewGroupModal
          contacts={state.contacts}
          onClose={() => setShowNewGroupModal(false)}
          onCreateGroup={handleCreateGroup}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          profile={state.profile}
          onClose={() => setShowProfileModal(false)}
          onSave={handleUpdateProfile}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          profile={state.profile}
          settings={state.settings}
          smsSentCount={state.smsSentCount}
          onClose={() => setShowSettingsModal(false)}
          onOpenProfile={() => {
            setShowSettingsModal(false);
            setShowProfileModal(true);
          }}
          onUpdateSettings={handleUpdateSettings}
          onResetDemo={handleResetDemo}
          onLogout={handleLogout}
        />
      )}

      {viewingStatus && (
        <StatusViewer
          status={viewingStatus}
          onClose={() => setViewingStatus(null)}
          onReplyViaSms={handleReplyFromStatus}
        />
      )}

      {activeCallContact && (
        <ActiveCallOverlay
          contact={activeCallContact}
          onEndCall={handleEndCall}
        />
      )}
    </div>
  );
}
