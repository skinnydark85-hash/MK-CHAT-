import { useState, ChangeEvent, FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Camera, Check, Users } from 'lucide-react';
import { Contact } from '../types/chat';
import { Avatar } from './Avatar';

interface NewGroupModalProps {
  contacts: Contact[];
  onClose: () => void;
  onCreateGroup: (data: { name: string; memberIds: string[]; avatar?: string }) => void;
}

export function NewGroupModal({ contacts, onClose, onCreateGroup }: NewGroupModalProps) {
  const [step, setStep] = useState<'members' | 'details'>('members');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupAvatar, setGroupAvatar] = useState<string | undefined>(undefined);

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGroupAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || selectedIds.length === 0) return;
    onCreateGroup({
      name: groupName.trim(),
      memberIds: selectedIds,
      avatar: groupAvatar,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center md:p-4">
      <div className="w-full h-full md:h-[85vh] md:max-w-lg bg-white md:rounded-2xl overflow-hidden flex flex-col shadow-xl">
        {/* Top bar */}
        <div className="bg-[#075E54] text-white px-4 h-14 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => (step === 'details' ? setStep('members') : onClose())}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-display font-semibold text-base leading-tight">New group</h2>
            <p className="text-xs text-white/80">
              {step === 'members'
                ? `${selectedIds.length} of ${contacts.length} selected`
                : 'Group name & photo'}
            </p>
          </div>
        </div>

        {step === 'members' ? (
          <>
            {selectedIds.length > 0 && (
              <div className="px-4 py-3 border-b border-[#E9EDEF] flex items-center gap-3 overflow-x-auto bg-[#F8FAFB]">
                {selectedIds.map((id) => {
                  const c = contacts.find((item) => item.id === id);
                  if (!c) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleMember(id)}
                      className="flex flex-col items-center gap-1 shrink-0 w-14 group"
                    >
                      <div className="relative">
                        <Avatar src={c.avatar} name={c.name} size="sm" />
                        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#667781] text-white text-[10px] flex items-center justify-center">
                          ×
                        </span>
                      </div>
                      <span className="text-[11px] text-[#3B4A54] truncate w-full text-center">
                        {c.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex-1 overflow-y-auto mk-scroll">
              {contacts.map((contact) => {
                const selected = selectedIds.includes(contact.id);
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => toggleMember(contact.id)}
                    className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-[#F5F6F6] transition-colors text-left min-h-[64px]"
                  >
                    <div className="relative">
                      <Avatar src={contact.avatar} name={contact.name} size="md" />
                      {selected && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#25D366] text-white flex items-center justify-center border-2 border-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 border-b border-[#F0F2F5] pb-3 -mb-3">
                      <p className="font-medium text-[15px] text-[#111B21] truncate">{contact.name}</p>
                      <p className="text-xs text-[#667781] truncate mt-0.5">{contact.phone}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedIds.length > 0 && (
              <div className="p-4 border-t border-[#E9EDEF] flex justify-end bg-white">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1FD060] text-white flex items-center justify-center shadow-md cursor-pointer"
                  aria-label="Next step"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between p-6">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <label className="relative w-16 h-16 rounded-full bg-[#E9EDEF] flex items-center justify-center cursor-pointer overflow-hidden shrink-0 hover:opacity-90">
                  {groupAvatar ? (
                    <img
                      src={groupAvatar}
                      alt="Group preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Camera className="w-6 h-6 text-[#54656F]" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                <div className="flex-1">
                  <input
                    type="text"
                    required
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Type group subject here..."
                    className="w-full h-11 border-b-2 border-[#00A884] text-base text-[#111B21] focus:outline-none"
                    autoFocus
                  />
                  <p className="text-xs text-[#667781] mt-1">
                    Add a group name and optional photo
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F0F2F5] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#111B21]">
                  <Users className="w-4 h-4 text-[#008069]" />
                  <span>Group SMS Delivery</span>
                </div>
                <p className="text-xs text-[#54656F] leading-relaxed">
                  Messages in this group are sent via SMS to all {selectedIds.length} selected members without internet data.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!groupName.trim()}
                className="px-6 h-12 rounded-full bg-[#25D366] hover:bg-[#1FD060] disabled:opacity-40 text-white font-semibold text-sm flex items-center gap-2 shadow-md cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Create Group</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
