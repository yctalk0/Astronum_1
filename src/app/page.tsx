
'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, ConfirmationResult } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { saveUserData, getUserData } from '@/services/user';

// Extend the Window interface
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
    grecaptcha?: any;
  }
}

export default function UserForm() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [otp, setOtp] = useState('');
  
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('onAuthStateChanged fired, user:', user); // Log user before check
      if (user) {
        console.log('User object exists:', user); // Log user inside if block
 setAuthLoading(true); // Set authLoading to true while fetching profile
        try {
          const profile = await getUserData(user.uid);
          if (profile) {
            router.push('/PredictionResult');
          } else {
            // This case can happen if user verified phone but didn't complete profile
            setStep(1); 
            setAuthLoading(false);
          }
        } catch (error: any) {
          console.error('Error fetching user data:', error);
          setError(error.message);
        } finally {
          setAuthLoading(false);
        }
      } else {
        setStep(1);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleNextStep = () => {
    if (step === 1 && isStep1Valid) {
      handlePhoneSignIn();
    }
  };

  const isStep1Valid = firstName.trim() !== '' && lastName.trim() !== '' && countryCode.trim() !== '' && phoneNumber.trim() !== '' && dateOfBirth.trim() !== '';
  const isStep2Valid = otp.trim() !== '';

  const handlePhoneSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        // The container ID is the second argument, options object is the third.
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: (response: any) => {
            console.log('reCAPTCHA solved, indicating user is legitimate.');
          },
          'expired-callback': () => {
            setError('reCAPTCHA expired. Please try sending the OTP again.');
            if (window.recaptchaVerifier) {
              window.recaptchaVerifier.clear();
              window.recaptchaVerifier = undefined;
            }
          },
        });
      }
      
      const phoneNumberWithCode = `${countryCode}${phoneNumber}`;
      console.log("Sending OTP to:", phoneNumberWithCode);
      
      const appVerifier = window.recaptchaVerifier;
      if (!appVerifier) {
          throw new Error("reCAPTCHA verifier not initialized.");
      }

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        phoneNumberWithCode,
        appVerifier
      );
      window.confirmationResult = confirmationResult;
      setStep(2);
      console.log("OTP sent successfully.");
    } catch (error: any) {
      console.error("Phone sign-in error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError(null);
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        // The container ID is the second argument, options object is the third.
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: (response: any) => {
            console.log('reCAPTCHA solved, indicating user is legitimate.');
          },
          'expired-callback': () => {
            setError('reCAPTCHA expired. Please try sending the OTP again.');
            if (window.recaptchaVerifier) {
              window.recaptchaVerifier.clear();
              window.recaptchaVerifier = undefined;
            }
          },
        });
      }
      const phoneNumberWithCode = `${countryCode}${phoneNumber}`;
      console.log("Resending OTP to:", phoneNumberWithCode);
      const appVerifier = window.recaptchaVerifier;
      window.confirmationResult = await signInWithPhoneNumber(auth, phoneNumberWithCode, appVerifier);
      console.log("New OTP sent successfully.");
    } catch (error: any) {
      console.error("Error resending OTP:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async () => {
      setError(null);
      setLoading(true);
      try {
        const confirmationResult = window.confirmationResult;
        if (!confirmationResult) {
            throw new Error("Confirmation result not found.");
        }

        const userCredential = await confirmationResult.confirm(otp);
        const user = userCredential.user;
        console.log("User signed in:", user);

        // Save user data
        await saveUserData({
          uid: user.uid,
          firstName,
          lastName,
          countryCode,
          phoneNumber,
          dateOfBirth,
        });

        router.push('/PredictionResult');
      } catch (error: any) {
        console.error("OTP verification error:", error);
        if (error.code === 'auth/code-expired') {
          setError('The verification code has expired. Please request a new one.');
        } else {
          setError(error.message);
        }
      } finally {
        setLoading(false);
      }
  };

  const handleBackStep = () => {
      if (step > 1) {
        setStep(step - 1);
      }
  };

  if (authLoading) {
    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <p>Loading authentication state...</p>
        </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded shadow-md">
        <h2 className="text-2xl font-bold text-center">User Information</h2>
        
        <div id="recaptcha-container"></div>

        {error && (
            <div className="p-4 text-sm text-red-700 bg-red-100 rounded" role="alert">
                {error}
            </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name</label>
              <input
                type="text"
                id="firstName"
                className="block w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
              <input
                type="text"
                id="lastName"
                className="block w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="countryCode" className="block text-sm font-medium text-gray-700">Country Code</label>
              <input
                type="text"
                id="countryCode"
                className="block w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="text"
                id="phoneNumber"
                className="block w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">Date of Birth</label>
              <input
                type="date"
                id="dateOfBirth"
                className="block w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                required
              />
            </div>
            <button
              onClick={handleNextStep}
              disabled={!isStep1Valid || loading}
              className={
                `w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500
                ${(!isStep1Valid || loading) ? 'opacity-50 cursor-not-allowed' : ''}`
              }
            >
              {loading ? 'Sending OTP...' : 'Next'}
            </button>
          </div>
        )}

        {step === 2 && (
            <div className="space-y-4">
                <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700">OTP</label>
                    <input
                        type="text"
                        id="otp"
                        className="block w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                    />
                </div>
                <button
                    onClick={handleOtpSubmit}
                    disabled={!isStep2Valid || loading}
                    className={
                        `w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500
                        ${(!isStep2Valid || loading) ? 'opacity-50 cursor-not-allowed' : ''}`
                    }
                >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                <button
                    onClick={handleBackStep}
                    disabled={loading}
 className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-600 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    Back
                </button>

                <button
                    onClick={handleResendCode}
                    disabled={loading}
                    className={
 `w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-600 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500
                        ${loading ? 'opacity-50 cursor-not-allowed' : ''}`
                    }
                >
                    Resend Code
                </button>
            </div>
        )}

      </div>

    </div>
  );
}
