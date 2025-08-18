
'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { saveUserData, getUserData } from '@/services/user';

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: any;
  }
}

export default function UserForm() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [otp, setOtp] = useState('');
  
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setLoading(true);
        const profile = await getUserData(user.uid);
        // If user exists and has a profile, they are logged in.
        // New users will not have a profile yet, so the form will continue.
        if (profile) {
            router.push('/PredictionResult');
        }
        setLoading(false);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    // This effect sets up the reCAPTCHA verifier
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
          console.log("reCAPTCHA solved");
        },
        'expired-callback': () => {
          // Response expired. Ask user to solve reCAPTCHA again.
          setError('reCAPTCHA expired. Please try again.');
        }
      });
    }
  }, []);

  const handleNextStep = () => {
    if (step === 1 && isStep1Valid) {
      setStep(2);
    } else if (step === 2 && isStep2Valid) {
      setStep(3);
    }
  };

  const handlePhoneSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!isStep3Valid) {
      setError("Please enter your date of birth.");
      setLoading(false);
      return;
    }

    try {
      const verifier = window.recaptchaVerifier!;
      const fullPhoneNumber = `${countryCode}${phoneNumber}`;
      const confirmation = await signInWithPhoneNumber(auth, fullPhoneNumber, verifier);
      window.confirmationResult = confirmation;
      setStep(4); // Move to OTP step
    } catch (error: any) {
      setError(`Failed to send OTP: ${error.message}`);
      console.error("Phone sign-in error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      setLoading(false);
      return;
    }

    try {
      const result = await window.confirmationResult.confirm(otp);
      const user = result.user;

      // Save user data to Firestore
      await saveUserData({
        uid: user.uid,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: user.phoneNumber || `${countryCode}${phoneNumber.trim()}`,
        dateOfBirth,
        email: user.email || '',
      });
      
      router.push(`/PredictionResult`);

    } catch (error: any) {
      setError(`Failed to verify OTP: ${error.message}`);
      console.error("OTP verification error:", error);
    } finally {
      setLoading(false);
    }
  };


  const isStep1Valid = firstName.trim() && lastName.trim();
  const isStep2Valid = phoneNumber.trim().length > 5;
  const isStep3Valid = dateOfBirth.trim();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-500 mx-auto"></div>
            <p className="text-white mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 px-6 py-8">
       <div id="recaptcha-container"></div>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-3xl font-['Pacifico'] text-purple-400 mb-2">Numerology</div>
          <h1 className="text-2xl font-bold text-white mb-2">Welcome to Your Journey</h1>
          <p className="text-gray-400">Let's create your personalized numerology profile</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-6">
          {[1, 2, 3, 4].map(s => (
            <React.Fragment key={s}>
               <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= s ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                {s}
              </div>
              {s < 4 && <div className={`w-8 h-1 ${step > s ? 'bg-purple-500' : 'bg-gray-700'}`}></div>}
            </React.Fragment>
          ))}
        </div>

        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-gray-700/50">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-magic-line text-2xl text-white"></i>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">Tell us about yourself</h3>
                <p className="text-sm text-gray-400">Your name carries powerful vibrations that shape your destiny</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your first name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your last name"
                  required
                />
              </div>

              <button
                onClick={handleNextStep}
                disabled={!isStep1Valid}
                className={`w-full py-3 px-6 rounded-xl font-semibold transition-all transform ${
                  isStep1Valid
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 hover:scale-105 shadow-lg'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">Contact Information</h3>
                <p className="text-sm text-gray-400">We'll use this to send you personalized insights</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone Number *
                </label>
                <div className="flex space-x-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="px-3 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="+1"> +1</option>
                    <option value="+44"> +44</option>
                    <option value="+33"> +33</option>
                    <option value="+49"> +49</option>
                    <option value="+91"> +91</option>
                    <option value="+86"> +86</option>
                    <option value="+81"> +81</option>
                    <option value="+61"> +61</option>
                    <option value="+7"> +7</option>
                    <option value="+55"> +55</option>
                  </select>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    placeholder="123 456 7890"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-3 px-6 rounded-xl font-medium transition-all"
                >
                  Back
                </button>
                <button
                  onClick={handleNextStep}
                  disabled={!isStep2Valid}
                  className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all transform ${
                    isStep2Valid
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 hover:scale-105 shadow-lg'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handlePhoneSignIn} className="space-y-6">
                <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">Final Step Before OTP</h3>
                    <p className="text-sm text-gray-400">Your birth date reveals your life path number</p>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                    Date of Birth *
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                      required
                    />
                </div>
                 <div className="flex space-x-3">
                    <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-3 px-6 rounded-xl font-medium transition-all"
                    >
                        Back
                    </button>
                    <button
                        type="submit"
                        disabled={!isStep3Valid || loading}
                         className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all transform ${
                            (isStep3Valid && !loading)
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 hover:scale-105 shadow-lg'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                    >
                        Send OTP
                    </button>
                </div>
            </form>
          )}

          {step === 4 && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">Verify Your Phone</h3>
                <p className="text-sm text-gray-400">Enter the 6-digit code we sent to your number.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Verification Code *
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white text-center tracking-[0.5em] focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="------"
                  maxLength={6}
                  required
                />
                <p className="text-xs text-gray-500 mt-2">
                  <i className="ri-shield-check-line mr-1"></i>
                  Your information is secure and private
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-3 px-6 rounded-xl font-medium transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={otp.length !== 6 || loading}
                  className={`flex-1 bg-gradient-to-r from-green-500 to-teal-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-green-600 hover:to-teal-600 transition-all transform hover:scale-105 shadow-lg ${ (otp.length !== 6 || loading) && 'cursor-not-allowed bg-gray-600'}`}
                >
                  <i className="ri-magic-line mr-2"></i>
                  Verify & Continue
                </button>
              </div>
            </form>
          )}

           {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
        </div>

        <div className="text-center text-xs text-gray-500">
          <i className="ri-lock-line mr-1"></i>
          Based on ancient Chaldean Numerology principles
        </div>
      </div>
    </div>
  );
}

    