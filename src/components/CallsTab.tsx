import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed } from 'lucide-react';
import { CallRecord, Contact } from '../types/chat';
import { Avatar } from './Avatar';
import { formatChatListTime, formatDuration } from '../data/seedData';

interface CallsTabProps {
  calls: CallRecord[];
  contacts: Contact[];
  onCallContact: (contact: Contact) => void;
}

export function CallsTab({ calls, contacts, onCallContact }: CallsTabProps) {
  const handleTriggerCall = (call: CallRecord) => {
    const matched = contacts.find((c) => c.id === call.contactId) || {
      id: call.contactId,
      name: call.name,
      phone: call.phone,
      avatar: call.avatar,
      about: 'Airtime Voice Call',
      hasMkChat: true,
      isOnline: false,
      lastSeen: 'SMS Ready',
    };
    onCallContact(matched);
  };

  return (
    <div className="flex-1 overflow-y-auto mk-scroll bg-white">
      <div className="px-4 py-2.5 bg-[#F8FAFB] border-b border-[#F0F2F5] text-xs text-[#54656F] flex items-center justify-between">
        <span>Voice calls use normal phone airtime (no data used)</span>
      </div>

      {calls.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#667781]">
          No recent airtime calls yet. Tap the green phone icon on any contact to place a normal phone call.
        </div>
      ) : (
        calls.map((call) => (
          <div
            key={call.id}
            className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F5F6F6] transition-colors border-b border-[#F0F2F5]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <Avatar src={call.avatar} name={call.name} size="md" />
              <div className="min-w-0">
                <p
                  className={`font-medium text-[15px] truncate ${
                    call.direction === 'missed' ? 'text-red-600' : 'text-[#111B21]'
                  }`}
                >
                  {call.name}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-[#667781] mt-0.5">
                  {call.direction === 'incoming' && (
                    <PhoneIncoming className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                  )}
                  {call.direction === 'outgoing' && (
                    <PhoneOutgoing className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                  )}
                  {call.direction === 'missed' && (
                    <PhoneMissed className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  )}
                  <span>{formatChatListTime(call.timestamp)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {call.durationSec > 0 ? formatDuration(call.durationSec) : 'Missed'} · Airtime
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleTriggerCall(call)}
              aria-label={`Call ${call.name} via phone airtime`}
              className="min-h-[44px] min-w-[44px] rounded-full text-[#25D366] hover:bg-[#D9FDD3]/60 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Phone className="w-5 h-5 fill-current" />
            </button>
          </div>
        ))
      )}
    </div>
  );
}
