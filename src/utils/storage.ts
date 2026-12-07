import { INITIAL_STATE } from '../data/seedData';
import { MkChatState } from '../types/chat';

const STORAGE_KEY = 'mk_chat_offline_sms_v1';

export function loadState(): MkChatState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return pruneExpiredStatuses(INITIAL_STATE);
    const parsed = JSON.parse(raw) as MkChatState;
    return pruneExpiredStatuses({
      ...INITIAL_STATE,
      ...parsed,
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings || {}),
      },
    });
  } catch {
    return pruneExpiredStatuses(INITIAL_STATE);
  }
}

export function saveState(state: MkChatState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota overflow gracefully
  }
}

export function pruneExpiredStatuses(state: MkChatState): MkChatState {
  const now = Date.now();
  const validStatuses = state.statuses.filter((s) => s.expiresAt > now);
  if (validStatuses.length === state.statuses.length) return state;
  return { ...state, statuses: validStatuses };
}

export function resetStateToDemo(): MkChatState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return pruneExpiredStatuses(INITIAL_STATE);
}

export function getStorageBreakdownKb(): {
  totalKb: number;
  messagesKb: number;
  statusesKb: number;
  contactsKb: number;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { totalKb: 18, messagesKb: 9, statusesKb: 5, contactsKb: 4 };
    }
    const parsed = JSON.parse(raw) as MkChatState;
    const byteLen = (val: unknown) => new Blob([JSON.stringify(val || {})]).size / 1024;
    const messagesKb = Math.max(1, Math.round(byteLen(parsed.messages)));
    const statusesKb = Math.max(1, Math.round(byteLen(parsed.statuses)));
    const contactsKb = Math.max(1, Math.round(byteLen(parsed.contacts)));
    const totalKb = Math.max(1, Math.round(new Blob([raw]).size / 1024));
    return { totalKb, messagesKb, statusesKb, contactsKb };
  } catch {
    return { totalKb: 18, messagesKb: 9, statusesKb: 5, contactsKb: 4 };
  }
}
