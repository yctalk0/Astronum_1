
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { app } from '@/lib/firebase';

// Extend window interface
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
  }
}

export default function LoginPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const router = useRouter();
  const auth = getAuth(app);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    // This effect manages the lifecycle of the RecaptchaVerifier instance
    // to prevent memory leaks and issues with React's component lifecycle.
    if (!window.recaptchaVerifier) {
      // Initialize RecaptchaVerifier if it doesn't exist
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        },
        'expired-callback': () => {
          // Response expired. User will be asked to solve reCAPTCHA again on next sign-in attempt.
        }
      });
    }

    return () => {
      // Cleanup function to clear the verifier when the component unmounts
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = undefined;
      }
    };
  }, [auth]);

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhoneNumber(e.target.value);
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(e.target.value);
  };

  const handleSendOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        throw new Error("reCAPTCHA verifier not initialized. Please refresh the page.");
      }
      const recaptchaVerifier = window.recaptchaVerifier;
      // NOTE: Phone number must be in E.164 format. Assuming a default country code if not provided.
      const formattedPhoneNumber = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      const confirmation = await signInWithPhoneNumber(auth, formattedPhoneNumber, recaptchaVerifier);
      window.confirmationResult = confirmation;
      setOtpSent(true);
      setResendCooldown(30); // Start 30-second cooldown
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      setError(error.message);
    } finally {
        setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        throw new Error("reCAPTCHA verifier not initialized. Please refresh the page.");
      }
      const recaptchaVerifier = window.recaptchaVerifier;
      const formattedPhoneNumber = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      const confirmation = await signInWithPhoneNumber(auth, formattedPhoneNumber, recaptchaVerifier);
      window.confirmationResult = confirmation;
      setResendCooldown(30); // Restart 30-second cooldown
    } catch (error: any) {
      console.error('Error resending OTP:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      if (window.confirmationResult) {
        await window.confirmationResult.confirm(otp);
        router.push('/profile');
      } else {
        setError("Could not verify OTP, please try again.");
      }
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      setError(error.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-white mb-6">Login</h1>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {!otpSent ? (
          <div className="space-y-4">
            <input
              type="tel"
              value={phoneNumber}
              onChange={handlePhoneNumberChange}
              placeholder="Enter phone number"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <button
              onClick={handleSendOtp}
              disabled={loading || !acceptedTerms}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              value={otp}
              onChange={handleOtpChange}
              placeholder="Enter OTP"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <button
              onClick={handleVerifyOtp}
              disabled={loading || !acceptedTerms}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-bold hover:bg-green-700 transition-all disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button
              onClick={handleResendOtp}
              disabled={loading || resendCooldown > 0}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg font-bold hover:bg-gray-700 transition-all disabled:opacity-50"
            >
              {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
            </button>
          </div>
        )}
        <div className="flex items-center mt-4">
          <input
            type="checkbox"
            id="terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
          />
          <label htmlFor="terms" className="ml-2 text-sm text-gray-400">
            I accept the{' '}
            <a href="/terms-of-service" className="text-blue-500 hover:underline">
              Terms and Conditions
            </a>{' '}
            and{' '}
            <a href="/privacy-policy" className="text-blue-500 hover:underline">
              Privacy Policy
            </a>
          </label>
        </div>
        <div id="recaptcha-container" className="mt-4"></div>
      </div>
    </div>
  );
}
