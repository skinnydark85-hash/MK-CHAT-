import { MkChatState } from '../types/chat';

const now = Date.now();
const min = 60 * 1000;
const hr = 60 * min;

export const INITIAL_STATE: MkChatState = {
  isAuthenticated: false,
  profile: {
    name: 'Kato Moses',
    phone: '+256 772 418 920',
    about: 'Using MK Chat via SMS · No Data Needed',
    avatar: '/src/assets/images/avatar_brian_mugisha_1796682163150.jpg',
    carrier: 'MTN Uganda',
  },
  contacts: [
    {
      id: 'c1',
      name: 'Grace Namukasa',
      phone: '+256 774 312 805',
      avatar: '/src/assets/images/avatar_grace_namukasa_1796682161641.jpg',
      about: 'In Jinja for the week — reach me on SMS!',
      hasMkChat: true,
      isOnline: true,
      lastSeen: 'Online',
      carrier: 'MTN Uganda',
    },
    {
      id: 'c2',
      name: 'David Okello',
      phone: '+256 701 884 219',
      avatar: '/src/assets/images/avatar_david_okello_1796682162732.jpg',
      about: 'Boda deliveries & Kampala errands',
      hasMkChat: true,
      isOnline: false,
      lastSeen: 'Last seen today at 1:45 PM',
      carrier: 'Airtel Uganda',
    },
    {
      id: 'c3',
      name: 'Sarah Kato',
      phone: '+256 782 559 104',
      avatar: '/src/assets/images/avatar_sarah_kato_1796682162093.jpg',
      about: 'At the farm in Masaka. SMS works great here.',
      hasMkChat: true,
      isOnline: false,
      lastSeen: 'Last seen today at 11:20 AM',
      carrier: 'MTN Uganda',
    },
    {
      id: 'c4',
      name: 'Brian Mugisha',
      phone: '+256 752 609 341',
      avatar: '/src/assets/images/avatar_brian_mugisha_1796682163150.jpg',
      about: 'Available on SMS & Airtime Calls',
      hasMkChat: true,
      isOnline: true,
      lastSeen: 'Online',
      carrier: 'Airtel Uganda',
    },
    {
      id: 'c5',
      name: 'Amina Nabirye',
      phone: '+256 779 114 582',
      about: 'Hardware shop Mbale Town',
      hasMkChat: true,
      isOnline: false,
      lastSeen: 'Last seen yesterday at 8:10 PM',
      carrier: 'MTN Uganda',
    },
  ],
  chats: [
    {
      id: 'chat_c1',
      isGroup: false,
      name: 'Grace Namukasa',
      avatar: '/src/assets/images/avatar_grace_namukasa_1796682161641.jpg',
      contactId: 'c1',
      memberIds: ['c1'],
      unreadCount: 2,
      lastActivity: now - 8 * min,
    },
    {
      id: 'chat_group_family',
      isGroup: true,
      name: 'Kampala Family SMS',
      memberIds: ['c1', 'c2', 'c3'],
      unreadCount: 1,
      lastActivity: now - 42 * min,
    },
    {
      id: 'chat_c2',
      isGroup: false,
      name: 'David Okello',
      avatar: '/src/assets/images/avatar_david_okello_1796682162732.jpg',
      contactId: 'c2',
      memberIds: ['c2'],
      unreadCount: 0,
      lastActivity: now - 2 * hr,
    },
    {
      id: 'chat_c3',
      isGroup: false,
      name: 'Sarah Kato',
      avatar: '/src/assets/images/avatar_sarah_kato_1796682162093.jpg',
      contactId: 'c3',
      memberIds: ['c3'],
      unreadCount: 0,
      lastActivity: now - 5 * hr,
    },
  ],
  messages: {
    chat_c1: [
      {
        id: 'm1',
        chatId: 'chat_c1',
        senderId: 'c1',
        senderName: 'Grace Namukasa',
        text: 'Webale! My mobile data finished on the highway to Jinja, good thing MK Chat works over SMS.',
        kind: 'text',
        timestamp: now - 35 * min,
        status: 'delivered',
        viaSms: true,
      },
      {
        id: 'm2',
        chatId: 'chat_c1',
        senderId: 'me',
        text: 'Same here, no internet needed at all. Did you reach safely?',
        kind: 'text',
        timestamp: now - 22 * min,
        status: 'delivered',
        viaSms: true,
      },
      {
        id: 'm3',
        chatId: 'chat_c1',
        senderId: 'c1',
        senderName: 'Grace Namukasa',
        text: 'Yes! Just arrived at Amber Court. Send me the boda stage name when you leave.',
        kind: 'text',
        timestamp: now - 10 * min,
        status: 'delivered',
        viaSms: true,
      },
      {
        id: 'm4',
        chatId: 'chat_c1',
        senderId: 'c1',
        senderName: 'Grace Namukasa',
        text: 'Also bring the solar charger if you still have it 🔋',
        kind: 'text',
        timestamp: now - 8 * min,
        status: 'delivered',
        viaSms: true,
      },
    ],
    chat_group_family: [
      {
        id: 'mg1',
        chatId: 'chat_group_family',
        senderId: 'c3',
        senderName: 'Sarah Kato',
        text: 'Hello everyone, network data is completely down in the village today but SMS signal is full!',
        kind: 'text',
        timestamp: now - 90 * min,
        status: 'delivered',
        viaSms: true,
      },
      {
        id: 'mg2',
        chatId: 'chat_group_family',
        senderId: 'me',
        text: 'Receiving loud and clear on MK Chat! Sending maize prices shortly.',
        kind: 'text',
        timestamp: now - 55 * min,
        status: 'delivered',
        viaSms: true,
        recipientCount: 3,
      },
      {
        id: 'mg3',
        chatId: 'chat_group_family',
        senderId: 'c2',
        senderName: 'David Okello',
        text: 'I am picking up Auntie from Entebbe at 5 PM. Call me on normal line if delayed.',
        kind: 'text',
        timestamp: now - 42 * min,
        status: 'delivered',
        viaSms: true,
      },
    ],
    chat_c2: [
      {
        id: 'm_d1',
        chatId: 'chat_c2',
        senderId: 'me',
        text: 'David, please deliver the parcel to Nakasero Market Gate 2.',
        kind: 'text',
        timestamp: now - 2.4 * hr,
        status: 'delivered',
        viaSms: true,
      },
      {
        id: 'm_d2',
        chatId: 'chat_c2',
        senderId: 'c2',
        senderName: 'David Okello',
        text: 'Delivered and signed! Paid 50 UGX SMS to confirm.',
        kind: 'text',
        timestamp: now - 2 * hr,
        status: 'delivered',
        viaSms: true,
      },
    ],
    chat_c3: [
      {
        id: 'm_s1',
        chatId: 'chat_c3',
        senderId: 'c3',
        senderName: 'Sarah Kato',
        text: 'Harvest looks great this season! Sent you a sunset photo from the hill.',
        kind: 'text',
        timestamp: now - 5 * hr,
        status: 'delivered',
        viaSms: true,
      },
    ],
  },
  statuses: [
    {
      id: 'st_1',
      authorId: 'c3',
      authorName: 'Sarah Kato',
      authorAvatar: '/src/assets/images/avatar_sarah_kato_1796682162093.jpg',
      kind: 'image',
      mediaUrl: '/src/assets/images/status_kampala_sunset_1796682163141.jpg',
      caption: 'Evening road back from the Masaka garden — zero data bars, 4 SMS bars!',
      createdAt: now - 3 * hr,
      expiresAt: now + 21 * hr,
      viewed: false,
    },
    {
      id: 'st_2',
      authorId: 'c1',
      authorName: 'Grace Namukasa',
      authorAvatar: '/src/assets/images/avatar_grace_namukasa_1796682161641.jpg',
      kind: 'text',
      text: 'In Jinja until Friday. Data is off — message me anytime on MK Chat SMS!',
      bgColor: '#075E54',
      createdAt: now - 6 * hr,
      expiresAt: now + 18 * hr,
      viewed: false,
    },
    {
      id: 'st_3',
      authorId: 'c2',
      authorName: 'David Okello',
      authorAvatar: '/src/assets/images/avatar_david_okello_1796682162732.jpg',
      kind: 'text',
      text: 'Kampala -> Entebbe Express deliveries running all afternoon. Call on airtime!',
      bgColor: '#128C7E',
      createdAt: now - 11 * hr,
      expiresAt: now + 13 * hr,
      viewed: true,
    },
  ],
  calls: [
    {
      id: 'call_1',
      contactId: 'c1',
      name: 'Grace Namukasa',
      phone: '+256 774 312 805',
      avatar: '/src/assets/images/avatar_grace_namukasa_1796682161641.jpg',
      direction: 'incoming',
      timestamp: now - 1.5 * hr,
      durationSec: 194,
      viaAirtime: true,
    },
    {
      id: 'call_2',
      contactId: 'c2',
      name: 'David Okello',
      phone: '+256 701 884 219',
      avatar: '/src/assets/images/avatar_david_okello_1796682162732.jpg',
      direction: 'outgoing',
      timestamp: now - 4 * hr,
      durationSec: 68,
      viaAirtime: true,
    },
    {
      id: 'call_3',
      contactId: 'c3',
      name: 'Sarah Kato',
      phone: '+256 782 559 104',
      avatar: '/src/assets/images/avatar_sarah_kato_1796682162093.jpg',
      direction: 'missed',
      timestamp: now - 18 * hr,
      durationSec: 0,
      viaAirtime: true,
    },
  ],
  settings: {
    dataSaver: true,
    notifications: true,
    offlineMode: true,
    autoReplyDemo: true,
    smsCostUgx: 70,
  },
  smsSentCount: 14,
};

export function detectCarrier(phone: string): 'MTN Uganda' | 'Airtel Uganda' | 'Other' {
  const digits = phone.replace(/\D/g, '');
  if (/^(256|0)?(77|78|76|39)/.test(digits)) return 'MTN Uganda';
  if (/^(256|0)?(70|75|74)/.test(digits)) return 'Airtel Uganda';
  return 'Other';
}

export function buildSmsUri(phones: string[], body: string): string {
  const cleanPhones = phones.map((p) => p.replace(/\s+/g, '')).join(',');
  return `sms:${cleanPhones}?body=${encodeURIComponent(body)}`;
}

export function buildTelUri(phone: string): string {
  return `tel:${phone.replace(/\s+/g, '')}`;
}

export function formatMessageTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatChatListTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 24 * 60 * 60 * 1000) {
    return formatMessageTime(ts);
  }
  if (diff < 48 * 60 * 60 * 1000) {
    return 'Yesterday';
  }
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatStatusExpiry(expiresAt: number): string {
  const remainingMs = Math.max(0, expiresAt - Date.now());
  const hrs = Math.floor(remainingMs / (60 * 60 * 1000));
  const mins = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
  if (hrs > 0) return `Expires in ${hrs}h`;
  return `Expires in ${Math.max(1, mins)}m`;
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const CONTEXTUAL_SMS_REPLIES = [
  'Got your SMS! No data on my side either, works smoothly.',
  'Received via SMS. Will call you on airtime shortly.',
  'Okay noted, thanks for texting on MK Chat!',
  'Message received loud and clear! Sending details soon.',
  'Saw your SMS — I am on MTN, signal is solid here.',
];
