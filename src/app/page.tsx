
'use client';

import * as React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, PhoneAuthProvider, signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { saveUserData } from '@/services/user';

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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [showPhoneLogin, setShowPhoneLogin] = useState(false);
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleNextStep = () => {
    if (step === 1 && firstName.trim() && lastName.trim()) {
      setStep(2);
    } else if (step === 2 && phoneNumber.trim()) {
      setStep(3)
    } else if (step === 3 && email.trim() && password.trim()) {
      setStep(4)
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isStep4Valid) return;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await saveUserData({
        uid: user.uid,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: `${countryCode}${phoneNumber.trim()}`,
        dateOfBirth,
        email: user.email || '',
      });
      
      router.push(`/PredictionResult`);

    } catch (error: any) {
      setError(error.message);
      console.error("Error signing up:", error);
    }
  };
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      router.push('/PredictionResult');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
       await saveUserData({
        uid: user.uid,
        firstName: user.displayName?.split(' ')[0] || '',
        lastName: user.displayName?.split(' ')[1] || '',
        phoneNumber: user.phoneNumber || '',
        dateOfBirth: '', // Google Auth doesn't provide DOB
        email: user.email || '',
      });
      router.push('/PredictionResult');
    } catch (error: any) {
       setError(error.message);
    }
  };


  const isStep1Valid = firstName.trim() && lastName.trim();
  const isStep2Valid = phoneNumber.trim();
  const isStep3Valid = email.trim() && password.trim();
  const isStep4Valid = dateOfBirth.trim();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 px-6 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-3xl font-[ 'Pacifico' ] text-purple-400 mb-2">Numerology</div>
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
                  className={`flex-2 py-3 px-6 rounded-xl font-semibold transition-all transform ${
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
            <div className="space-y-6">
                <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-white mb-2">Create Your Account</h3>
                    <p className="text-sm text-gray-400">Secure your profile with an email and password</p>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email *
                    </label>
                    <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    placeholder="you@example.com"
                    required
                    />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                    Password *
                    </label>
                    <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    placeholder="••••••••"
                    required
                    />
                </div>

                 <div className="flex space-x-3">
                    <button
                        onClick={() => setStep(2)}
                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-3 px-6 rounded-xl font-medium transition-all"
                    >
                        Back
                    </button>
                    <button
                        onClick={handleNextStep}
                        disabled={!isStep3Valid}
                         className={`flex-2 py-3 px-6 rounded-xl font-semibold transition-all transform ${
                            isStep3Valid
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 hover:scale-105 shadow-lg'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                    >
                        Continue
                    </button>
                </div>
            </div>
          )}

          {step === 4 && (
            <form onSubmit={handleSignUp} className="space-y-6">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">Final Step</h3>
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
                <p className="text-xs text-gray-500 mt-2">
                  <i className="ri-shield-check-line mr-1"></i>
                  Your information is secure and private
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2 px-6 rounded-xl font-medium transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!isStep4Valid}
                  className={`flex-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg ${!isStep4Valid && 'cursor-not-allowed bg-gray-600'}`}
                >
                  <i className="ri-magic-line mr-2"></i>
                  Get My Prediction
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-700 text-center">
             <p className="text-sm text-gray-400 mb-3">Already have an account?</p>
             <div className="space-y-3">
                 <form onSubmit={handleLogin} className="space-y-3">
                     <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                        placeholder="Email"
                        required
                        />
                    <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                        placeholder="Password"
                        required
                        />
                    <button
                        type="submit"
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl font-semibold transition-all"
                    >
                        Login
                    </button>
                 </form>
                 <button
                    onClick={handleGoogleSignIn}
                    className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-xl font-semibold transition-all"
                >
                    <i className="ri-google-fill mr-2"></i>
                    Sign in with Google
                </button>
                <div id="recaptcha-container"></div>
             </div>
          </div>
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
