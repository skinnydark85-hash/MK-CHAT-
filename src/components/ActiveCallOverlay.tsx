import { useState, useEffect } from 'react';
import { PhoneOff, Mic, MicOff, Volume2, ExternalLink } from 'lucide-react';
import { Contact } from '../types/chat';
import { Avatar } from './Avatar';
import { buildTelUri, formatDuration } from '../data/seedData';

interface ActiveCallOverlayProps {
  contact: Contact;
  onEndCall: (durationSec: number) => void;
}

export function ActiveCallOverlay({ contact, onEndCall }: ActiveCallOverlayProps) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B141A] text-white flex flex-col items-center justify-between py-12 px-6">
      <div className="text-center space-y-1.5">
        <p className="text-xs font-medium text-[#25D366]">
          Normal Phone Call (Airtime) · No Data Used
        </p>
        <h2 className="font-display text-2xl font-bold">{contact.name}</h2>
        <p className="text-sm font-mono text-white/75 tabular-nums">{contact.phone}</p>
        <p className="text-sm font-mono text-white/90 pt-2 tabular-nums">
          {seconds < 2 ? 'Dialing via carrier line...' : formatDuration(seconds)}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <Avatar src={contact.avatar} name={contact.name} size="xl" />
        <a
          href={buildTelUri(contact.phone)}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium flex items-center gap-2 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open Phone Dialer ({contact.phone})</span>
        </a>
      </div>

      <div className="w-full max-w-xs flex items-center justify-around">
        <button
          type="button"
          onClick={() => setSpeaker((s) => !s)}
          aria-label="Toggle speaker"
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            speaker ? 'bg-white text-[#111B21]' : 'bg-white/15 text-white hover:bg-white/25'
          }`}
        >
          <Volume2 className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label="Toggle mute"
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            muted ? 'bg-white text-[#111B21]' : 'bg-white/15 text-white hover:bg-white/25'
          }`}
        >
          {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        <button
          type="button"
          onClick={() => onEndCall(seconds)}
          aria-label="End call"
          className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg cursor-pointer"
        >
          <PhoneOff className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
}
