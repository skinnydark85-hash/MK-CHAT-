export type MessageDeliveryStatus = 'sending' | 'sent' | 'delivered';

export type MessageKind = 'text' | 'image' | 'voice' | 'location' | 'contact';

export interface Message {
  id: string;
  chatId: string;
  senderId: string; // 'me' or contact id
  senderName?: string;
  text: string;
  kind: MessageKind;
  mediaUrl?: string; // data URL or asset path for image/voice
  voiceDurationSec?: number;
  attachmentMeta?: string; // e.g., coordinates or shared contact phone
  timestamp: number;
  status: MessageDeliveryStatus;
  viaSms: boolean;
  recipientCount?: number; // for group SMS broadcast
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  about: string;
  hasMkChat: boolean;
  isOnline: boolean;
  lastSeen: string;
  carrier?: 'MTN Uganda' | 'Airtel Uganda' | 'Other';
}

export interface ChatThread {
  id: string;
  isGroup: boolean;
  name: string;
  avatar?: string;
  contactId?: string; // for 1:1 chats
  memberIds: string[]; // for groups (or [contactId])
  unreadCount: number;
  lastActivity: number;
}

export interface StatusItem {
  id: string;
  authorId: string; // 'me' or contact id
  authorName: string;
  authorAvatar?: string;
  kind: 'image' | 'video' | 'text';
  mediaUrl?: string;
  text?: string;
  bgColor?: string;
  caption?: string;
  createdAt: number;
  expiresAt: number; // createdAt + 24 hours
  viewed: boolean;
}

export interface CallRecord {
  id: string;
  contactId: string;
  name: string;
  phone: string;
  avatar?: string;
  direction: 'incoming' | 'outgoing' | 'missed';
  timestamp: number;
  durationSec: number;
  viaAirtime: boolean;
}

export interface UserProfile {
  name: string;
  phone: string;
  about: string;
  avatar?: string;
  carrier: string;
}

export interface AppSettings {
  dataSaver: boolean;
  notifications: boolean;
  offlineMode: boolean; // When true or navigator.onLine === false, shows "Offline Mode - Using SMS"
  autoReplyDemo: boolean;
  smsCostUgx: number; // default 70 UGX per SMS estimate
}

export interface MkChatState {
  isAuthenticated: boolean;
  profile: UserProfile;
  contacts: Contact[];
  chats: ChatThread[];
  messages: Record<string, Message[]>;
  statuses: StatusItem[];
  calls: CallRecord[];
  settings: AppSettings;
  smsSentCount: number;
}
