import { useState, ChangeEvent, FormEvent } from 'react';
import { ArrowLeft, Camera, Check, Phone, User, Info } from 'lucide-react';
import { UserProfile } from '../types/chat';
import { Avatar } from './Avatar';

interface ProfileModalProps {
  profile: UserProfile;
  onClose: () => void;
  onSave: (updated: UserProfile) => void;
}

const ABOUT_PRESETS = [
  'Using MK Chat via SMS · No Data Needed',
  'Available on SMS & Airtime Calls',
  'In the village — SMS works great!',
  'Busy at work, send SMS',
];

export function ProfileModal({ profile, onClose, onSave }: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [about, setAbout] = useState(profile.about);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [savedToast, setSavedToast] = useState(false);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...profile,
      name: name.trim() || profile.name,
      about: about.trim() || profile.about,
      avatar,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center md:p-4">
      <div className="w-full h-full md:h-auto md:max-h-[90vh] md:max-w-lg bg-[#F0F2F5] md:rounded-2xl overflow-hidden flex flex-col shadow-xl">
        <div className="bg-[#075E54] text-white px-4 h-14 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-display font-semibold text-base">Profile</h2>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto mk-scroll p-6 space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <label className="relative cursor-pointer group">
              <Avatar src={avatar} name={name} size="xl" />
              <span className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#00A884] text-white flex items-center justify-center shadow-md border-2 border-white">
                <Camera className="w-4 h-4" />
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            <p className="text-xs text-[#667781]">Tap photo to update your profile picture</p>
          </div>

          {/* Fields */}
          <div className="bg-white rounded-xl border border-[#E9EDEF] divide-y divide-[#F0F2F5]">
            <div className="p-4 flex items-start gap-3.5">
              <User className="w-5 h-5 text-[#008069] mt-1 shrink-0" />
              <div className="flex-1">
                <label className="block text-xs font-medium text-[#008069]">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-[15px] text-[#111B21] mt-1 focus:outline-none border-b border-transparent focus:border-[#00A884] pb-1"
                />
              </div>
            </div>

            <div className="p-4 flex items-start gap-3.5">
              <Info className="w-5 h-5 text-[#008069] mt-1 shrink-0" />
              <div className="flex-1">
                <label className="block text-xs font-medium text-[#008069]">About</label>
                <input
                  type="text"
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="w-full text-[15px] text-[#111B21] mt-1 focus:outline-none border-b border-transparent focus:border-[#00A884] pb-1"
                />
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  {ABOUT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAbout(preset)}
                      className="text-xs text-[#008069] hover:underline text-left"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#008069] mt-1 shrink-0" />
              <div className="flex-1">
                <span className="block text-xs font-medium text-[#008069]">Phone Number</span>
                <p className="text-[15px] font-mono text-[#111B21] mt-1 tabular-nums">
                  {profile.phone}
                </p>
                <p className="text-xs text-[#667781] mt-0.5">
                  Verified via SMS · {profile.carrier}
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#00A884] hover:bg-[#008069] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{savedToast ? 'Profile Saved' : 'Save Profile'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
