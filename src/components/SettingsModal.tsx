import { useState } from 'react';
import {
  ArrowLeft,
  Shield,
  Bell,
  HardDrive,
  HelpCircle,
  WifiOff,
  LogOut,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import { AppSettings, UserProfile } from '../types/chat';
import { Avatar } from './Avatar';
import { getStorageBreakdownKb } from '../utils/storage';

interface SettingsModalProps {
  profile: UserProfile;
  settings: AppSettings;
  smsSentCount: number;
  onClose: () => void;
  onOpenProfile: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetDemo: () => void;
  onLogout: () => void;
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
        checked ? 'bg-[#00A884]' : 'bg-[#D1D7DB]'
      }`}
    >
      <span
        className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function SettingsModal({
  profile,
  settings,
  smsSentCount,
  onClose,
  onOpenProfile,
  onUpdateSettings,
  onResetDemo,
  onLogout,
}: SettingsModalProps) {
  const [section, setSection] = useState<'main' | 'storage' | 'help'>('main');
  const storage = getStorageBreakdownKb();
  const estimatedUgx = smsSentCount * settings.smsCostUgx;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center md:p-4">
      <div className="w-full h-full md:h-[85vh] md:max-w-lg bg-[#F0F2F5] md:rounded-2xl overflow-hidden flex flex-col shadow-xl">
        {/* Top bar */}
        <div className="bg-[#075E54] text-white px-4 h-14 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => (section === 'main' ? onClose() : setSection('main'))}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-display font-semibold text-base">
            {section === 'main'
              ? 'Settings'
              : section === 'storage'
                ? 'Storage & SMS Usage'
                : 'Help & Offline SMS Guide'}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto mk-scroll">
          {section === 'main' && (
            <div className="divide-y divide-[#E9EDEF]">
              {/* Profile Header */}
              <button
                type="button"
                onClick={onOpenProfile}
                className="w-full bg-white px-4 py-4 flex items-center gap-4 hover:bg-[#F5F6F6] transition-colors text-left cursor-pointer"
              >
                <Avatar src={profile.avatar} name={profile.name} size="lg" />
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-base text-[#111B21] truncate">
                    {profile.name}
                  </p>
                  <p className="text-xs text-[#667781] truncate mt-0.5">{profile.about}</p>
                  <p className="text-xs font-mono text-[#008069] tabular-nums mt-0.5">
                    {profile.phone}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#8696A0]" />
              </button>

              {/* Main Settings List */}
              <div className="bg-white mt-2 divide-y divide-[#F0F2F5]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <Shield className="w-5 h-5 text-[#008069] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[15px] font-medium text-[#111B21]">Data Saver</p>
                      <p className="text-xs text-[#667781]">
                        {settings.dataSaver ? 'ON — Zero mobile data used (SMS only)' : 'OFF'}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={settings.dataSaver}
                    onChange={(val) => onUpdateSettings({ dataSaver: val })}
                    label="Toggle Data Saver"
                  />
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <Bell className="w-5 h-5 text-[#008069] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[15px] font-medium text-[#111B21]">Notifications</p>
                      <p className="text-xs text-[#667781]">
                        {settings.notifications ? 'ON — SMS alerts & banners enabled' : 'Muted'}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={settings.notifications}
                    onChange={(val) => onUpdateSettings({ notifications: val })}
                    label="Toggle Notifications"
                  />
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <WifiOff className="w-5 h-5 text-[#008069] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[15px] font-medium text-[#111B21]">
                        Offline Mode (No Data)
                      </p>
                      <p className="text-xs text-[#667781]">
                        Show &ldquo;Offline Mode - Using SMS&rdquo; banner
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={settings.offlineMode}
                    onChange={(val) => onUpdateSettings({ offlineMode: val })}
                    label="Toggle Offline Mode"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setSection('storage')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] text-left cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <HardDrive className="w-5 h-5 text-[#008069] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[15px] font-medium text-[#111B21]">Storage</p>
                      <p className="text-xs text-[#667781] tabular-nums">
                        {storage.totalKb} KB offline storage · {smsSentCount} SMS sent
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#8696A0]" />
                </button>

                <button
                  type="button"
                  onClick={() => setSection('help')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] text-left cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <HelpCircle className="w-5 h-5 text-[#008069] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[15px] font-medium text-[#111B21]">Help</p>
                      <p className="text-xs text-[#667781]">
                        How offline SMS & airtime calls work in Uganda
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#8696A0]" />
                </button>
              </div>

              {/* Account actions */}
              <div className="bg-white mt-2 divide-y divide-[#F0F2F5]">
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="w-full px-4 py-3.5 flex items-center gap-3.5 hover:bg-[#F5F6F6] text-left text-[#54656F] cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span className="text-sm font-medium">Reset sample chats & statuses</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full px-4 py-3.5 flex items-center gap-3.5 hover:bg-[#F5F6F6] text-left text-red-600 cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-medium">Log out ({profile.phone})</span>
                </button>
              </div>
            </div>
          )}

          {section === 'storage' && (
            <div className="p-4 space-y-4">
              <div className="bg-white rounded-xl p-4 border border-[#E9EDEF] space-y-3">
                <h3 className="font-display font-semibold text-sm text-[#111B21]">
                  Offline Device Storage
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-[#F8FAFB]">
                    <p className="text-xs text-[#667781]">Total Offline Cache</p>
                    <p className="font-mono font-bold text-lg text-[#111B21] tabular-nums">
                      {storage.totalKb} KB
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F8FAFB]">
                    <p className="text-xs text-[#667781]">Internet Data Used</p>
                    <p className="font-mono font-bold text-lg text-[#008069] tabular-nums">0.0 MB</p>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs text-[#54656F] pt-1">
                  <div className="flex justify-between">
                    <span>SMS Chats & Voice Notes</span>
                    <span className="font-mono tabular-nums">{storage.messagesKb} KB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status Updates (24h)</span>
                    <span className="font-mono tabular-nums">{storage.statusesKb} KB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Synced Contacts</span>
                    <span className="font-mono tabular-nums">{storage.contactsKb} KB</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-[#E9EDEF] space-y-2">
                <h3 className="font-display font-semibold text-sm text-[#111B21]">
                  SMS Airtime Tracker
                </h3>
                <p className="text-xs text-[#667781] leading-relaxed">
                  Messages sent via MK Chat use standard carrier SMS (~50–100 UGX per SMS on MTN/Airtel Uganda).
                </p>
                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="text-[#54656F]">SMS Messages Sent</span>
                  <span className="font-mono font-semibold tabular-nums">{smsSentCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#54656F]">Estimated Airtime Used</span>
                  <span className="font-mono font-semibold text-[#008069] tabular-nums">
                    ~{estimatedUgx.toLocaleString()} UGX
                  </span>
                </div>
              </div>
            </div>
          )}

          {section === 'help' && (
            <div className="p-4 space-y-3">
              <div className="bg-white rounded-xl p-4 border border-[#E9EDEF] space-y-2">
                <h3 className="font-display font-semibold text-sm text-[#111B21]">
                  How MK Chat works without internet
                </h3>
                <p className="text-xs text-[#54656F] leading-relaxed">
                  MK Chat routes messages over standard GSM SMS instead of mobile internet data. Even in areas with zero 3G/4G/5G coverage, your messages still deliver anywhere there is basic mobile signal.
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E9EDEF] space-y-2">
                <h3 className="font-display font-semibold text-sm text-[#111B21]">
                  Airtime &amp; Carrier Costs (Uganda)
                </h3>
                <p className="text-xs text-[#54656F] leading-relaxed">
                  Sending an SMS uses normal airtime — typically 50 to 100 UGX per SMS on MTN Uganda or Airtel Uganda (or free within SMS bundles). Voice calls dial via normal phone airtime, not internet data.
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E9EDEF] space-y-2">
                <h3 className="font-display font-semibold text-sm text-[#111B21]">
                  Group SMS &amp; Status Updates
                </h3>
                <p className="text-xs text-[#54656F] leading-relaxed">
                  Group messages dispatch via SMS to every member in the group. Status updates automatically expire after 24 hours and stay cached offline on your phone.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
