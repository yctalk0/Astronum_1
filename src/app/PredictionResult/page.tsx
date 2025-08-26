
'use client';

import { useMemo, useState, useEffect, Suspense } from 'react';
import PredictionChart from '../PredictionChart/page';
import { calculatePsychicNumber, calculateLifePathNumber } from '@/lib/numerology';
import { getDailyPredictionFlow } from '@/ai/flows/get-daily-prediction';
import { DailyPredictionOutput } from '@/ai/flows/schemas';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth, app } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { getUserData, UserProfile, updateUserProfile, saveReadingToHistory } from '@/services/user';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { getMessaging, getToken } from "firebase/messaging";
import { Button } from '@/components/ui/button';

function PredictionResultContent() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [numerologyReport, setNumerologyReport] = useState<{ psychicNumber: number; lifePathNumber: number; } | null>(null);
  const [prediction, setPrediction] = useState<DailyPredictionOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Extract params outside of useEffect
  const guestFirstName = searchParams.get('firstName');
  const guestLastName = searchParams.get('lastName');
  const guestDateOfBirth = searchParams.get('dateOfBirth');


  useEffect(() => {
    const requestPermission = async (user: User) => {
      console.log('Requesting messaging permission...');
      const messaging = getMessaging(app);
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          console.log('Notification permission granted.');
          const currentToken = await getToken(messaging, { vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY });
          if (currentToken) {
            console.log('FCM Token:', currentToken);
            await updateUserProfile(user.uid, { fcmToken: currentToken });
          } else {
            console.log('No registration token available. Request permission to generate one.');
          }
        } else {
          console.log('Unable to get permission to notify.');
        }
      } catch (err) {
        console.log('An error occurred while retrieving token. ', err);
      }
    };
    
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const profile = await getUserData(currentUser.uid);
        if (profile) {
            setUserData(profile);
            if (!profile.fcmToken) {
              requestPermission(currentUser);
            }
        } else {
            router.push('/');
        }
      } else {
        // Handle guest user
        if (guestFirstName && guestLastName && guestDateOfBirth) {
            setUserData({ 
                uid: 'guest', 
                firstName: guestFirstName, 
                lastName: guestLastName, 
                dateOfBirth: guestDateOfBirth,
                email: '',
                countryCode: '',
                phoneNumber: '',
                createdAt: new Date(),
            });
        } else {
            router.push('/');
        }
      }
    });

    return () => unsubscribe();
  }, [router, guestFirstName, guestLastName, guestDateOfBirth]);

  useEffect(() => {
    const fetchPrediction = async () => {
        if (!userData) return;
  
        const today = new Date().toDateString();
        const storageKey = `dailyPrediction_${user?.uid || 'guest'}`;
        const lastDateKey = `lastPredictionDate_${user?.uid || 'guest'}`;
  
        const lastPredictionDate = localStorage.getItem(lastDateKey);
        const storedPrediction = localStorage.getItem(storageKey);
  
        if (lastPredictionDate === today && storedPrediction) {
          setPrediction(JSON.parse(storedPrediction));
          setLoading(false);
        } else {
          try {
            setLoading(true);
            const psychicNumber = calculatePsychicNumber(userData.dateOfBirth);
            const lifePathNumber = calculateLifePathNumber(userData.dateOfBirth);
            setNumerologyReport({ psychicNumber, lifePathNumber });
    
            const result = await getDailyPredictionFlow({
              dateOfBirth: userData.dateOfBirth,
              firstName: userData.firstName,
            });
            setPrediction(result);
            
            localStorage.setItem(storageKey, JSON.stringify(result));
            localStorage.setItem(lastDateKey, today);

            // Save to history (server-side)
            if (user) { // Logged-in user
                try {
                  const token = await user.getIdToken();
                  await fetch('/api/save-reading', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, prediction: result })
                  });
                } catch (err) {
                  console.error('Failed to save reading to server endpoint:', err);
                }
            } else { // Guest user
                const guestHistoryKey = 'guestReadingHistory';
                const history = JSON.parse(localStorage.getItem(guestHistoryKey) || '[]');
                const todayStr = new Date().toISOString().split('T')[0];
                if (!history.some((item: any) => item.date === todayStr)) {
                    const newEntry = { ...result, id: new Date().getTime().toString(), date: todayStr };
                    history.unshift(newEntry);
                    localStorage.setItem(guestHistoryKey, JSON.stringify(history.slice(0, 30)));
                }
            }

          } catch (error) {
            console.error("Failed to fetch daily prediction:", error);
          } finally {
            setLoading(false);
          }
        }
      };
  
      if (userData) {
          const psychicNumber = calculatePsychicNumber(userData.dateOfBirth);
          const lifePathNumber = calculateLifePathNumber(userData.dateOfBirth);
          setNumerologyReport({ psychicNumber, lifePathNumber });
          fetchPrediction();
      }
  }, [userData, user]);

  const formatDate = (dateString?: string | Date) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    auth.signOut().then(() => {
        router.push('/');
    });
  };

  const onBack = () => {
    router.back();
  }

  const handleDetailedAnalysisClick = () => {
     if (!userData) return;
     if (user) {
        router.push(`/DetailedAnalysis`);
     } else {
        const params = new URLSearchParams({
            firstName: userData.firstName,
            lastName: userData.lastName,
            dateOfBirth: userData.dateOfBirth,
        });
        router.push(`/DetailedAnalysis?${params.toString()}`);
     }
  };

  const handleProfileClick = () => {
    setShowProfileMenu(false);
    router.push('/profile');
  };

  const handleNotificationsClick = () => {
    setShowProfileMenu(false);
    router.push('/notifications');
  };

  const handleHistoryClick = () => {
    setShowProfileMenu(false);
    router.push('/history');
  };

  const handleHelpClick = () => {
    setShowProfileMenu(false);
    router.push('/help');
  };

  if (loading || !userData || !numerologyReport || !prediction) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground mt-4">Calculating your daily prediction...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="sticky top-0 left-0 right-0 flex items-center justify-between px-4 py-4 z-20 bg-background/80 backdrop-blur-sm border-b border-border">
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center bg-card rounded-full"
        >
          <i className="ri-arrow-left-line text-foreground text-lg"></i>
        </button>
        
        <div className="flex items-center gap-2">
            <Image src="/assets/images/logo.png" alt="Astronum Logo" width={32} height={32} />
            <h1 className="text-xl font-bold text-foreground">Astronum</h1>
        </div>

        {user ? (
          <div className="relative">
              <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-10 h-10 flex items-center justify-center bg-card rounded-full"
              >
              <i className="ri-user-line text-foreground text-lg"></i>
              </button>
          </div>
        ) : (
          <div className="w-10 h-10"></div>
        )}
      </div>

      {/* Profile Menu Dropdown */}
      {showProfileMenu && user && (
        <div className="fixed top-16 right-4 w-56 bg-card/95 backdrop-blur-sm rounded-xl border border-border shadow-lg z-[9999]">
          <div className="p-3 border-b border-border">
            <div className="text-foreground font-medium text-sm capitalize">{userData.firstName} {userData.lastName}</div>
            <div className="text-muted-foreground text-xs">{formatDate(userData.dateOfBirth)}</div>
          </div>
          <div className="p-2">
            <button onClick={handleProfileClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg text-sm transition-colors">
              <i className="ri-user-settings-line mr-3 text-base"></i>
              Profile Settings
            </button>
            <button onClick={handleNotificationsClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg text-sm transition-colors">
              <i className="ri-notification-line mr-3 text-base"></i>
              Notifications
            </button>
            <button onClick={handleHistoryClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg text-sm transition-colors">
              <i className="ri-history-line mr-3 text-base"></i>
              Reading History
            </button>
            <button onClick={handleHelpClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg text-sm transition-colors">
              <i className="ri-help-line mr-3 text-base"></i>
              Help & Support
            </button>
            <div className="border-t border-border mt-2 pt-2">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg text-sm transition-colors"
              >
                <i className="ri-logout-box-r-line mr-3 text-base"></i>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close menu */}
      {showProfileMenu && (
        <div 
          className="fixed inset-0 z-[9998]" 
          onClick={() => setShowProfileMenu(false)}
        ></div>
      )}
      
      {/* Top Banner Image */}
      <div className="relative h-48 w-full mt-4">
        <Image 
          src="/assets/images/image.jpg"
          alt="Numerology Banner"
          fill
          style={{objectFit: 'cover'}}
          className="object-cover w-full h-full"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
      </div>

      <div className="px-4 pb-6 bg-background pt-2">
        {/* User info section - positioned under banner */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-2 mb-4 border border-border -mt-16 relative z-10">
          <div className="flex items-center justify-between">
            {/* Left side - Name and Date */}
            <div className="text-left">
              <h2 className="text-lg font-bold text-foreground capitalize mb-0.5">{userData.firstName} {userData.lastName}</h2>
              <p className="text-muted-foreground text-xs mb-0">{formatDate(new Date())}</p>
            </div>
            
            {/* Right side - Life Path and Destiny Numbers */}
            <div className="flex space-x-3">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Psychic</div>
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto border border-primary/50">
                  <span className="font-bold text-base">{numerologyReport.psychicNumber}</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Life Path</div>
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto border border-primary/50">
                  <span className="font-bold text-base">{numerologyReport.lifePathNumber}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Prediction Chart */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-6 mb-4 border border-border">
          <h3 className="text-base font-semibold text-foreground mb-6">Today's mood prediction as per Numerology</h3>
          <PredictionChart predictions={prediction.predictions} />
        </div>

        {/* Ad Banner Placeholder */}
        <div className="mb-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>
        
        {/* Favorable Activities */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-3 mb-3 border border-border">
          <div className="flex items-center mb-2">
            <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-calendar-check-line text-blue-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Favorable Activities</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed ml-11 -mt-2">
            {prediction.favorableActivities}
          </p>
        </div>


        {/* Lucky Numbers */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-3 mb-3 border border-border">
          <div className="flex items-center mb-2">
            <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-hashtag text-green-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Lucky Numbers</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed ml-11 -mt-2">
            Today's lucky numbers are {prediction.luckyNumbers.join(', ')}. Use these numbers for important decisions or activities.
          </p>
        </div>

        {/* Lucky Colors */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-3 mb-3 border border-border">
          <div className="flex items-center mb-2">
             <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-palette-line text-purple-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Lucky Colors</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed ml-11 -mt-2">
            Wear or surround yourself with {prediction.luckyColors.map(c => c.name).join(' and ')} today for enhanced positive energy and success.
          </p>
        </div>

        {/* Auspicious Timing */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-3 mb-4 border border-border">
          <div className="flex items-center mb-2">
            <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-time-line text-orange-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Auspicious Timing</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed ml-11 -mt-2">
            Most favorable hours: {prediction.auspiciousTiming}. Plan important tasks during these times.
          </p>
        </div>

        {/* Daily Prediction Text */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-6 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-indigo-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-calendar-line text-indigo-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Today's Focus</h3>
          </div>
          <div className="space-y-3">
            <div className="bg-indigo-500/10 rounded-lg p-3">
              <p className="text-muted-foreground text-sm leading-relaxed">
                {prediction.predictionText}
              </p>
            </div>
          </div>
        </div>

        {/* Ad Banner Placeholder */}
        <div className="mb-6">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>

        {/* Get Detailed Analysis Button */}
        <Button 
          onClick={handleDetailedAnalysisClick}
          className="w-full bg-primary text-primary-foreground py-4 px-6 rounded-xl font-bold text-base hover:bg-primary/90 transition-all shadow-lg"
        >
          Get Detailed Analysis
        </Button>
      </div>
    </div>
  );
}


export default function PredictionResult() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><p className="text-foreground">Loading...</p></div>}>
            <PredictionResultContent />
        </Suspense>
    )
}
