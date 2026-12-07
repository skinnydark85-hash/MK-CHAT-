import { useState, FormEvent } from 'react';
import { MessageSquare, Phone, ShieldCheck, ArrowRight, WifiOff, CheckCircle2 } from 'lucide-react';
import { detectCarrier } from '../data/seedData';

interface PhoneLoginProps {
  initialPhone?: string;
  initialName?: string;
  onComplete: (data: { phone: string; name: string; carrier: string }) => void;
}

const COUNTRY_CODES = [
  { code: '+256', label: 'UG (+256)' },
  { code: '+254', label: 'KE (+254)' },
  { code: '+255', label: 'TZ (+255)' },
  { code: '+250', label: 'RW (+250)' },
  { code: '+1', label: 'US (+1)' },
  { code: '+44', label: 'UK (+44)' },
];

export function PhoneLogin({ initialPhone, initialName, onComplete }: PhoneLoginProps) {
  const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
  const [countryCode, setCountryCode] = useState('+256');
  const [localPhone, setLocalPhone] = useState(
    initialPhone ? initialPhone.replace(/^\+\d+\s*/, '') : '772 418 920'
  );
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [name, setName] = useState(initialName || 'Kato Moses');
  const [error, setError] = useState('');
  const [smsBannerVisible, setSmsBannerVisible] = useState(false);

  const fullPhone = `${countryCode} ${localPhone.trim()}`;

  const handleSendCode = (e: FormEvent) => {
    e.preventDefault();
    const digits = localPhone.replace(/\D/g, '');
    if (digits.length < 7) {
      setError('Enter a valid phone number (at least 7 digits).');
      return;
    }
    setError('');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setEnteredOtp('');
    setStep('otp');
    setSmsBannerVisible(true);
  };

  const handleVerifyCode = (e: FormEvent) => {
    e.preventDefault();
    if (enteredOtp.trim() !== generatedOtp) {
      setError('SMS code does not match. Check the SMS message banner above.');
      return;
    }
    setError('');
    setSmsBannerVisible(false);
    setStep('name');
  };

  const handleFinish = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || 'MK Chat User';
    onComplete({
      phone: fullPhone,
      name: trimmedName,
      carrier: detectCarrier(fullPhone),
    });
  };

  return (
    <div className="min-h-dvh w-full bg-[#F0F2F5] flex flex-col">
      {/* Authentic WhatsApp top dark green bar */}
      <header className="bg-[#075E54] text-white h-28 md:h-36 px-6 flex items-start pt-6">
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center text-[#075E54] shadow-sm">
              <MessageSquare className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
                MK Chat
              </h1>
              <p className="text-xs text-white/80">SMS Messenger · Works Without Internet Data</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-white/90">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Offline Mode - Using SMS</span>
          </div>
        </div>
      </header>

      {/* Simulated Incoming SMS OTP Toast */}
      {smsBannerVisible && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-[#111B21] text-white rounded-2xl shadow-xl border border-white/10 p-4 transition-all">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#25D366] text-[#111B21] flex items-center justify-center shrink-0 mt-0.5">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-white/70">Incoming SMS · No Data Used</p>
                <p className="text-sm font-medium mt-0.5">
                  MK Chat code:{' '}
                  <span className="font-mono font-bold text-[#25D366] tracking-wider tabular-nums">
                    {generatedOtp}
                  </span>
                </p>
                <p className="text-xs text-white/60 mt-0.5">Sent to {fullPhone}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEnteredOtp(generatedOtp)}
              className="px-3 py-1.5 rounded-lg bg-[#25D366] text-[#111B21] text-xs font-semibold hover:bg-[#1FD060] transition-colors shrink-0 min-h-[36px]"
            >
              Auto-fill
            </button>
          </div>
        </div>
      )}

      {/* Main Card */}
      <main className="flex-1 px-4 -mt-10 md:-mt-14 pb-10 flex items-start justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-[#E9EDEF] overflow-hidden">
          <div className="p-6 sm:p-8">
            {step === 'phone' && (
              <form onSubmit={handleSendCode} className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#111B21]">
                    Verify your phone number
                  </h2>
                  <p className="text-sm text-[#667781] mt-1.5 leading-relaxed">
                    MK Chat uses your phone number and standard SMS. No email or internet data is required.
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="mk-phone" className="block text-xs font-semibold text-[#54656F]">
                    Phone Number
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="h-12 px-3 rounded-xl border border-[#D1D7DB] bg-[#F8FAFB] text-sm font-medium text-[#111B21] focus:outline-none focus:border-[#008069]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-[#667781] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="mk-phone"
                        type="tel"
                        value={localPhone}
                        onChange={(e) => setLocalPhone(e.target.value)}
                        placeholder="772 418 920"
                        className="w-full h-12 pl-10 pr-4 rounded-xl border border-[#D1D7DB] text-sm font-mono tabular-nums text-[#111B21] focus:outline-none focus:border-[#008069]"
                      />
                    </div>
                  </div>
                </div>

                {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

                <div className="rounded-xl bg-[#F0F2F5] p-3.5 text-xs text-[#54656F] space-y-1">
                  <p className="font-semibold text-[#111B21]">Works anywhere without data</p>
                  <p>
                    Messages send via carrier SMS (~50–100 UGX on MTN/Airtel Uganda). Calls use normal phone airtime.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#00A884] hover:bg-[#008069] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Send SMS Verification Code</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyCode} className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#111B21]">
                    Enter SMS code
                  </h2>
                  <p className="text-sm text-[#667781] mt-1.5">
                    We sent a 6-digit SMS verification code to{' '}
                    <span className="font-mono font-medium text-[#111B21] tabular-nums">
                      {fullPhone}
                    </span>
                    .
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="mk-otp" className="block text-xs font-semibold text-[#54656F]">
                    6-Digit SMS Code
                  </label>
                  <input
                    id="mk-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full h-14 px-4 rounded-xl border border-[#D1D7DB] text-center text-2xl font-mono font-semibold tracking-[0.4em] tabular-nums text-[#111B21] focus:outline-none focus:border-[#008069]"
                  />
                </div>

                {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

                <div className="flex items-center justify-between text-xs text-[#667781]">
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-[#008069] font-medium hover:underline py-2"
                  >
                    Change phone number
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const code = Math.floor(100000 + Math.random() * 900000).toString();
                      setGeneratedOtp(code);
                      setSmsBannerVisible(true);
                    }}
                    className="text-[#008069] font-medium hover:underline py-2"
                  >
                    Resend SMS code
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#00A884] hover:bg-[#008069] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify Phone Number</span>
                </button>
              </form>
            )}

            {step === 'name' && (
              <form onSubmit={handleFinish} className="space-y-5">
                <div className="flex items-center gap-2.5 text-[#008069]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm font-semibold">Phone verified via SMS</span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-[#111B21]">
                    Set your MK Chat profile
                  </h2>
                  <p className="text-sm text-[#667781] mt-1">
                    Contacts who have your number ({fullPhone}) will see this name.
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="mk-name" className="block text-xs font-semibold text-[#54656F]">
                    Your Name
                  </label>
                  <input
                    id="mk-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full h-12 px-4 rounded-xl border border-[#D1D7DB] text-sm text-[#111B21] focus:outline-none focus:border-[#008069]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#00A884] hover:bg-[#008069] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Start Chatting via SMS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
