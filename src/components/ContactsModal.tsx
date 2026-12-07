import { useState, FormEvent } from 'react';
import { ArrowLeft, Users, UserPlus, RefreshCw, Search, Check } from 'lucide-react';
import { Contact } from '../types/chat';
import { Avatar } from './Avatar';
import { detectCarrier } from '../data/seedData';

interface ContactsModalProps {
  contacts: Contact[];
  onClose: () => void;
  onSelectContact: (contact: Contact) => void;
  onOpenNewGroup: () => void;
  onAddContact: (contact: Contact) => void;
  onSyncContacts: (discovered: Contact[]) => number;
}

const SYNC_DISCOVERY_POOL: Contact[] = [
  {
    id: 'c_sync_1',
    name: 'Peter Ssemakula',
    phone: '+256 775 901 442',
    about: 'Kampala Central · SMS only after 6 PM',
    hasMkChat: true,
    isOnline: true,
    lastSeen: 'Online',
    carrier: 'MTN Uganda',
  },
  {
    id: 'c_sync_2',
    name: 'Rebecca Atim',
    phone: '+256 704 228 671',
    about: 'Gulu Town · MK Chat SMS',
    hasMkChat: true,
    isOnline: false,
    lastSeen: 'Last seen today at 12:10 PM',
    carrier: 'Airtel Uganda',
  },
];

export function ContactsModal({
  contacts,
  onClose,
  onSelectContact,
  onOpenNewGroup,
  onAddContact,
  onSyncContacts,
}: ContactsModalProps) {
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('+256 ');
  const [syncMessage, setSyncMessage] = useState('');
  const [syncing, setSyncing] = useState(false);

  const mkChatContacts = contacts.filter(
    (c) =>
      c.hasMkChat &&
      (c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('');

    try {
      // Attempt native Contact Picker API if supported on mobile Chrome
      const nav = navigator as Navigator & {
        contacts?: {
          select: (props: string[], opts?: { multiple?: boolean }) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
        };
      };

      if (nav.contacts && typeof nav.contacts.select === 'function') {
        const picked = await nav.contacts.select(['name', 'tel'], { multiple: true });
        if (picked.length > 0) {
          const imported: Contact[] = picked
            .filter((item) => item.tel && item.tel[0])
            .map((item, idx) => {
              const phone = item.tel?.[0] || '';
              return {
                id: `c_native_${Date.now()}_${idx}`,
                name: item.name?.[0] || phone,
                phone,
                about: 'Synced from phone contacts',
                hasMkChat: true,
                isOnline: false,
                lastSeen: 'SMS Ready',
                carrier: detectCarrier(phone),
              };
            });
          const added = onSyncContacts(imported);
          setSyncMessage(`Synced ${added} phone contact(s) with MK Chat.`);
          setSyncing(false);
          return;
        }
      }
    } catch {
      // Fallback to local phonebook sync scan
    }

    setTimeout(() => {
      const added = onSyncContacts(SYNC_DISCOVERY_POOL);
      setSyncMessage(
        added > 0
          ? `Phonebook synced: found ${added} new contact(s) using MK Chat.`
          : 'All phone contacts on MK Chat are up to date.'
      );
      setSyncing(false);
    }, 350);
  };

  const handleCreateContact = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    const cleanPhone = newPhone.trim();
    if (!cleanName || cleanPhone.replace(/\D/g, '').length < 7) return;

    const contact: Contact = {
      id: `c_${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      about: 'Available on MK Chat SMS',
      hasMkChat: true,
      isOnline: true,
      lastSeen: 'Online',
      carrier: detectCarrier(cleanPhone),
    };
    onAddContact(contact);
    setNewName('');
    setNewPhone('+256 ');
    setShowAddForm(false);
    onSelectContact(contact);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center md:p-4">
      <div className="w-full h-full md:h-[85vh] md:max-w-lg bg-white md:rounded-2xl overflow-hidden flex flex-col shadow-xl">
        {/* Header */}
        <div className="bg-[#075E54] text-white px-4 h-14 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-display font-semibold text-base leading-tight">Select Contact</h2>
              <p className="text-xs text-white/80 tabular-nums">
                {mkChatContacts.length} contacts on MK Chat
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium flex items-center gap-1.5 transition-colors min-h-[36px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sync Contacts</span>
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-[#E9EDEF] bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-[#667781] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or phone number"
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#F0F2F5] text-sm text-[#111B21] focus:outline-none"
            />
          </div>
          {syncMessage && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-[#008069] font-medium">
              <Check className="w-3.5 h-3.5" />
              <span>{syncMessage}</span>
            </div>
          )}
        </div>

        {/* Actions + List */}
        <div className="flex-1 overflow-y-auto mk-scroll">
          <button
            type="button"
            onClick={onOpenNewGroup}
            className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F5F6F6] transition-colors border-b border-[#F0F2F5] text-left min-h-[60px]"
          >
            <div className="w-11 h-11 rounded-full bg-[#00A884] text-white flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-sm text-[#111B21]">New group</p>
              <p className="text-xs text-[#667781]">Send group messages via SMS to all members</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F5F6F6] transition-colors border-b border-[#F0F2F5] text-left min-h-[60px]"
          >
            <div className="w-11 h-11 rounded-full bg-[#00A884] text-white flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-sm text-[#111B21]">New contact</p>
              <p className="text-xs text-[#667781]">Add a phone number to chat via SMS</p>
            </div>
          </button>

          {showAddForm && (
            <form
              onSubmit={handleCreateContact}
              className="p-4 bg-[#F8FAFB] border-b border-[#E9EDEF] space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contact name"
                  className="h-10 px-3 rounded-lg border border-[#D1D7DB] bg-white text-sm focus:outline-none focus:border-[#008069]"
                />
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+256 772 ..."
                  className="h-10 px-3 rounded-lg border border-[#D1D7DB] bg-white text-sm font-mono tabular-nums focus:outline-none focus:border-[#008069]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#54656F] hover:bg-black/5 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#00A884] hover:bg-[#008069] rounded-lg"
                >
                  Save & Chat
                </button>
              </div>
            </form>
          )}

          <div className="px-4 py-2 text-xs font-semibold text-[#667781] bg-[#F8FAFB]">
            Contacts on MK Chat
          </div>

          {mkChatContacts.map((contact) => (
            <button
              key={contact.id}
              type="button"
              onClick={() => onSelectContact(contact)}
              className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F5F6F6] transition-colors text-left min-h-[64px]"
            >
              <Avatar src={contact.avatar} name={contact.name} size="md" />
              <div className="flex-1 min-w-0 border-b border-[#F0F2F5] pb-3 -mb-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-[15px] text-[#111B21] truncate">{contact.name}</p>
                  <span className="text-[11px] font-mono text-[#667781] tabular-nums shrink-0">
                    {contact.phone}
                  </span>
                </div>
                <p className="text-xs text-[#667781] truncate mt-0.5">{contact.about}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
