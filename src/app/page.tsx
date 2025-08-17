
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface UserData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}

export default function UserForm() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [loginPhoneNumber, setLoginPhoneNumber] = useState('');
  const [showPhoneLogin, setShowPhoneLogin] = useState(false);
  const [step, setStep] = useState(1);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (firstName.trim() && lastName.trim() && dateOfBirth) {
      const userData: UserData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth,
      };
      // Store data in localStorage to be accessed by the prediction page
      localStorage.setItem('userData', JSON.stringify(userData));
      router.push(`/PredictionResult?firstName=${userData.firstName}&lastName=${userData.lastName}&dateOfBirth=${userData.dateOfBirth}`);
    }
  };

  const handlePhoneLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPhoneNumber.trim()) {
      console.log('Login with phone:', loginPhoneNumber);
    }
  };

  const handleNextStep = () => {
    if (step === 1 && firstName.trim() && lastName.trim()) {
      setStep(2);
    } else if (step === 2 && phoneNumber.trim()) {
      setStep(3);
    }
  };

  const isStep1Valid = firstName.trim() && lastName.trim();
  const isStep2Valid = phoneNumber.trim();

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
          <div className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 1 ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
              1
            </div>
            <div className={`w-8 h-1 ${step >= 2 ? 'bg-purple-500' : 'bg-gray-700'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 2 ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
              2
            </div>
            <div className={`w-8 h-1 ${step >= 3 ? 'bg-purple-500' : 'bg-gray-700'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 3 ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
              3
            </div>
          </div>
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
            <form onSubmit={handleSubmit} className="space-y-6">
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
                  onClick={() => setStep(2)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-300 py-2 px-6 rounded-xl font-medium transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg"
                >
                  <i className="ri-magic-line mr-2"></i>
                  Get My Prediction
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="mt-6 pt-6 border-t border-gray-700">
              {!showPhoneLogin ? (
                <button
                  onClick={() => setShowPhoneLogin(true)}
                  className="w-full flex items-center justify-center bg-gray-700/50 hover:bg-gray-700 text-gray-300 py-2 px-6 rounded-xl font-medium transition-all"
                >
                  <i className="ri-phone-line text-lg mr-2"></i>
                  Already have an account? Login
                </button>
              ) : (
                <form onSubmit={handlePhoneLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={loginPhoneNumber}
                      onChange={(e) => setLoginPhoneNumber(e.target.value)}
                      className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                      placeholder="+1 (555) 123-4567"
                      required
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-xl font-medium transition-all"
                    >
                      Send Code
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPhoneLogin(false)}
                      className="flex-1 bg-gray-600 hover:bg-gray-500 text-gray-300 py-2 px-4 rounded-xl font-medium transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="text-center text-xs text-gray-500">
          <i className="ri-lock-line mr-1"></i>
          Based on ancient Chaldean Numerology principles
        </div>
      </div>
    </div>
  );
}

    