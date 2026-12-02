import { useState, useEffect, useRef } from 'react';
import { X, LogIn, Phone, Key, AlertCircle, CheckCircle, ArrowLeft, MessageSquare } from 'lucide-react';
import { supabase } from './lib/supabaseClient';

// Normalize input to E.164 (defaults to US +1 when no country code given)
const formatToE164 = (raw) => {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  if (raw.trim().startsWith('+')) return `+${digits}`;
  return `+${digits}`;
};

const isValidPhone = (raw) => {
  const e164 = formatToE164(raw);
  return /^\+\d{10,15}$/.test(e164);
};

const prettyPhone = (e164) => {
  if (!e164) return '';
  const digits = e164.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    const d = digits.slice(1);
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  }
  return e164;
};

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [resendAvailable, setResendAvailable] = useState(false);

  const phoneInputRef = useRef(null);
  const otpInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && mode === 'phone') {
      setTimeout(() => phoneInputRef.current?.focus(), 100);
    }
  }, [isOpen, mode]);

  useEffect(() => {
    if (mode === 'otp') {
      setTimeout(() => otpInputRef.current?.focus(), 100);
    }
  }, [mode]);

  useEffect(() => {
    if (!isOpen) {
      setMode('phone');
      setPhone('');
      setOtpCode('');
      setError('');
      setInfo('');
      setResendAvailable(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number, for example (346) 326-3650.');
      return;
    }
    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        phone: formatToE164(phone),
      });
      if (otpError) throw otpError;
      setMode('otp');
      setResendAvailable(false);
      setInfo(`A 6-digit code was sent by text message to ${prettyPhone(formatToE164(phone))}.`);
      // Brief cooldown before allowing a resend
      setTimeout(() => setResendAvailable(true), 30000);
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('fetch') || msg.includes('Failed to fetch') || msg.includes('network')) {
        setError('Unable to connect to the authentication service. Please check your internet connection and try again.');
      } else if (msg.includes('Invalid API key') || msg.includes('api_key') || msg.includes('apikey')) {
        setError('Authentication service configuration error. Please contact support.');
      } else if (msg.includes('Phone provider is not enabled') || msg.includes('SMS')) {
        setError('Text message sign-in is not available right now. Please try again later.');
      } else {
        setError(msg || 'Unable to send the verification code. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const { data, error: otpError } = await supabase.auth.verifyOtp({
        phone: formatToE164(phone),
        token: otpCode,
        type: 'sms',
      });
      if (otpError) throw otpError;
      if (!data) throw new Error('Verification failed. Please try again.');
      onAuthSuccess();
      onClose();
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('fetch') || msg.includes('Failed to fetch') || msg.includes('network')) {
        setError('Unable to connect to the authentication service. Please check your connection and try again.');
      } else if (msg.includes('expired') || msg.toLowerCase().includes('invalid token')) {
        setError('That code has expired or is incorrect. Request a new code and try again.');
      } else {
        setError(msg || 'Invalid or expired code. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const { error: resendError } = await supabase.auth.signInWithOtp({
        phone: formatToE164(phone),
      });
      if (resendError) throw resendError;
      setResendAvailable(false);
      setInfo('A new 6-digit code has been sent to your phone.');
      setTimeout(() => setResendAvailable(true), 30000);
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('fetch') || msg.includes('Failed to fetch') || msg.includes('network')) {
        setError('Unable to connect to the authentication service. Please try again.');
      } else {
        setError(msg || 'Unable to resend code. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBackToPhone = () => {
    setMode('phone');
    setOtpCode('');
    setError('');
    setInfo('');
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-ocean-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-slide-up relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 hover:bg-ocean-50 rounded-full flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-ocean-600" />
        </button>

        {mode === 'phone' && (
          <div>
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-ocean-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Phone className="w-7 h-7 text-white" />
            </div>
            <h3 className="font-display text-2xl font-bold text-ocean-900 mb-2 text-center">
              Sign In or Create Account
            </h3>
            <p className="text-ocean-600 text-sm text-center mb-6">
              Enter your phone number and we'll text you a 6-digit code. New numbers are set up automatically.
            </p>
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="relative">
                <Phone className="w-5 h-5 text-ocean-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  ref={phoneInputRef}
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-ocean-200 bg-ocean-50/50 text-ocean-900 font-medium focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 text-red-500 text-sm font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-ocean-600 hover:from-cyan-600 hover:to-ocean-700 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? 'Sending code...' : (<><MessageSquare className="w-5 h-5" /> Send Code</>)}
              </button>
            </form>
            <p className="text-center text-xs text-ocean-400 mt-4">
              US and Canada numbers only (format +1). Message and data rates may apply.
            </p>
          </div>
        )}

        {mode === 'otp' && (
          <div>
            <button
              onClick={handleBackToPhone}
              className="flex items-center gap-1.5 text-sm text-ocean-500 hover:text-ocean-700 mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Change phone number
            </button>
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-ocean-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Key className="w-7 h-7 text-white" />
            </div>
            <h3 className="font-display text-2xl font-bold text-ocean-900 mb-2 text-center">
              Enter Your Code
            </h3>
            <p className="text-ocean-600 text-sm text-center mb-6">
              {info || `Enter the 6-digit code sent by text to ${prettyPhone(formatToE164(phone))}.`}
            </p>
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <input
                ref={otpInputRef}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit code"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-ocean-200 bg-ocean-50/50 text-ocean-900 text-center text-2xl font-bold tracking-[0.5em] focus:outline-none focus:border-cyan-500 transition-colors"
              />
              {error && (
                <div className="flex items-center gap-2 text-red-500 text-sm font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-ocean-600 hover:from-cyan-600 hover:to-ocean-700 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? 'Verifying...' : (<><CheckCircle className="w-5 h-5" /> Verify & Continue</>)}
              </button>
            </form>
            <button
              onClick={handleResendOtp}
              disabled={loading || !resendAvailable}
              className="w-full text-center text-sm text-cyan-600 hover:text-cyan-700 font-medium mt-4 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {resendAvailable ? "Didn't receive a code? Resend" : 'Resend available in 30 seconds...'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
