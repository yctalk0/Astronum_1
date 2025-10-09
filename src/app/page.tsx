
'use client';

import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, ConfirmationResult } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { saveUserData, getUserData } from '@/services/user';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import AdMobBanner from '@/components/admob-banner';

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
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [otp, setOtp] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();

  const recaptchaContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAuthLoading(true);
        try {
          const profile = await getUserData(user.uid);
          if (profile) {
            router.push('/PredictionResult');
          } else {
            setStep(1); 
            setAuthLoading(false);
          }
        } catch (error: any) {
          console.error('Error fetching user data:', error);
          setError(error.message);
          setAuthLoading(false);
        }
      } else {
        setStep(1);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (typeof window === 'undefined' || authLoading) return;
  
    const setupRecaptcha = () => {
      if (!recaptchaContainerRef.current) {
        // If the container is not ready, wait a bit and retry.
        setTimeout(setupRecaptcha, 100);
        return;
      }
      
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
          'size': 'invisible',
          'callback': (response: any) => {
            console.log('reCAPTCHA solved.');
          },
          'expired-callback': () => {
            setError('reCAPTCHA expired. Please try sending the OTP again.');
          }
        });
        window.recaptchaVerifier.render().catch((err) => {
          console.error("reCAPTCHA render error:", err);
          setError("Failed to initialize reCAPTCHA. Please refresh and try again.");
        });
      }
    }
  
    if (step === 1) {
      setupRecaptcha();
    }
  }, [auth, authLoading, step]);

  const handleNextStep = () => {
    if (step === 1 && isStep1Valid) {
      handlePhoneSignIn();
    }
  };

  const isStep1Valid = firstName.trim() !== '' && lastName.trim() !== '' && countryCode.trim() !== '' && phoneNumber.trim() !== '' && dateOfBirth.trim() !== '' && email.trim() !== '' && acceptedTerms;
  const isStep2Valid = otp.trim() !== '';

  const handlePhoneSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const appVerifier = window.recaptchaVerifier;
      if (!appVerifier) {
          throw new Error("reCAPTCHA verifier not initialized.");
      }
      
      const phoneNumberWithCode = `${countryCode}${phoneNumber}`;
      console.log("Sending OTP to:", phoneNumberWithCode);
      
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
      if (recaptchaContainerRef.current) {
        recaptchaContainerRef.current.innerHTML = '';
      }
      
      // Wait for reCAPTCHA to be ready
      await new Promise(resolve => setTimeout(resolve, 100));

      const appVerifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current!, {
          'size': 'invisible',
          'callback': () => {},
      });
       if (!appVerifier) {
          throw new Error("reCAPTCHA verifier not initialized.");
      }
      
      const phoneNumberWithCode = `${countryCode}${phoneNumber}`;
      console.log("Resending OTP to:", phoneNumberWithCode);
      
      window.confirmationResult = await signInWithPhoneNumber(auth, phoneNumberWithCode, appVerifier);
      console.log("New OTP sent successfully.");
    } catch (error: any)
      {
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

        await saveUserData({
          uid: user.uid,
          firstName,
          lastName,
          email,
          countryCode,
          phoneNumber,
          dateOfBirth,
        });

        router.push('/PredictionResult');
      } catch (error: any) {
        console.error("OTP verification error:", error);
        if (error.code === 'auth/code-expired') {
          setError('The verification code has expired. Please request a new one.');
        } else if (error.code === 'auth/invalid-verification-code') {
          setError('The verification code is invalid. Please try again.');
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

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    let formattedValue = '';
    
    if (rawValue.length > 0) {
      formattedValue = rawValue.slice(0, 2);
    }
    if (rawValue.length > 2) {
      formattedValue += '-' + rawValue.slice(2, 4);
    }
    if (rawValue.length > 4) {
      formattedValue += '-' + rawValue.slice(4, 8);
    }

    setDateOfBirth(formattedValue);
  };


  if (authLoading) {
    return (
        <div className="flex justify-center items-center min-h-screen bg-background">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground mt-4">Loading...</p>
          </div>
        </div>
    );
  }

  return (
    <div
      className="flex justify-center items-center min-h-screen bg-background p-4"
    >
      <Card className="w-full max-w-md bg-card">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2">
                <Image src="/assets/images/logo.png" alt="Astronum Logo" width={32} height={32} />
                <CardTitle className="text-2xl font-headline">Astronum</CardTitle>
            </div>
            <CardDescription className="font-body">please provide the correct details for Numerology results</CardDescription>
        </CardHeader>
        <CardContent>
            <div ref={recaptchaContainerRef}></div>

            {error && (
                <div className="p-3 mb-4 text-sm text-destructive-foreground bg-destructive/90 rounded-md" role="alert">
                    {error}
                </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="firstName" className="font-headline">First Name</Label>
                  <Input
                    type="text"
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName" className="font-headline">Last Name</Label>
                  <Input
                    type="text"
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
                 <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1">
                        <Label htmlFor="countryCode" className="font-headline">Code</Label>
                        <Input
                            type="text"
                            id="countryCode"
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            required
                        />
                    </div>
                    <div className="col-span-2">
                        <Label htmlFor="phoneNumber" className="font-headline">Phone Number</Label>
                        <Input
                            type="text"
                            id="phoneNumber"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            required
                        />
                    </div>
                </div>
                <div>
                  <Label htmlFor="email" className="font-headline">Email Id</Label>
                  <Input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                    <Label htmlFor="dateOfBirth" className="font-headline">Date of Birth</Label>
                    <Input
                        type="text"
                        id="dateOfBirth"
                        value={dateOfBirth}
                        onChange={handleDateChange}
                        placeholder="DD-MM-YYYY"
                        required
                        className="appearance-none"
                        maxLength={10}
                    />
                    <p className="text-xs text-muted-foreground mt-1">Please use DD-MM-YYYY format.</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="terms" 
                    checked={acceptedTerms}
                    onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                  />
                  <label
                    htmlFor="terms"
                    className="text-sm text-muted-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    I accept the{' '}
                    <Link href="/terms-of-service" className="text-cyan-400 hover:underline">
                      Terms and Conditions
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy-policy" className="text-cyan-400 hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>
                <Button
                  onClick={handleNextStep}
                  disabled={!isStep1Valid || loading}
                  className="w-full"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loading ? 'Sending OTP...' : 'Get OTP'}
                </Button>
                <div className="mt-6">
                  <AdMobBanner adId="ca-app-pub-5614674834657815/8791059196" />
                </div>
              </div>
            )}

            {step === 2 && (
                <div className="space-y-4">
                    <p className="text-center text-sm text-muted-foreground">
                        Enter the OTP sent to {countryCode}{phoneNumber}
                    </p>
                    <div>
                        <Label htmlFor="otp" className="font-headline">Verification Code</Label>
                        <Input
                            type="text"
                            id="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            required
                            placeholder="Enter 6-digit code"
                        />
                    </div>
                    <Button
                        onClick={handleOtpSubmit}
                        disabled={!isStep2Valid || loading}
                        className="w-full"
                    >
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {loading ? 'Verifying...' : 'Verify & Continue'}
                    </Button>
                    <div className="flex justify-between items-center text-sm">
                        <Button
                            variant="link"
                            onClick={handleBackStep}
                            disabled={loading}
                            className="p-0"
                        >
                            Back
                        </Button>
                        <Button
                            variant="link"
                            onClick={handleResendCode}
                            disabled={loading}
                            className="p-0"
                        >
                            Resend Code
                        </Button>
                    </div>
                    <div className="mt-6">
                        <AdMobBanner adId="ca-app-pub-5614674834657815/8791059196" />
                    </div>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
