
'use client';

import { useMemo, useState, useEffect } from 'react';
import PredictionChart from '../PredictionChart/page';
import { calculateExpressionNumber, calculateLifePathNumber } from '@/lib/numerology';
import { useRouter } from 'next/navigation';
import { getDailyPrediction, DailyPredictionOutput } from '@/ai/flows/get-daily-prediction';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { getUserData, UserProfile } from '@/services/user';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function PredictionResult() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [prediction, setPrediction] = useState<DailyPredictionOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const profile = await getUserData(currentUser.uid);
        if (profile) {
            setUserData(profile);
        } else {
            router.push('/');
        }
      } else {
        router.push('/');
      }
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    const fetchPrediction = async () => {
      if (!userData) return;

      const today = new Date().toDateString();
      const lastPredictionDate = localStorage.getItem(`lastPredictionDate_${user?.uid}`);
      const storedPrediction = localStorage.getItem(`dailyPrediction_${user?.uid}`);

      if (lastPredictionDate === today && storedPrediction) {
        setPrediction(JSON.parse(storedPrediction));
        setLoading(false);
      } else {
        try {
          setLoading(true);
          const result = await getDailyPrediction({
            firstName: userData.firstName,
            dateOfBirth: userData.dateOfBirth,
          });
          setPrediction(result);
          if (user) {
            localStorage.setItem(`dailyPrediction_${user.uid}`, JSON.stringify(result));
            localStorage.setItem(`lastPredictionDate_${user.uid}`, today);
          }
        } catch (error) {
          console.error("Failed to fetch daily prediction:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    if (userData && user) {
      fetchPrediction();
    }
  }, [userData, user]);
  
  const numerologyNumbers = useMemo(() => {
    if (!userData) return null;
    const { firstName, dateOfBirth } = userData;
    const lifePathNumber = calculateLifePathNumber(new Date(dateOfBirth));
    const nameNumber = calculateExpressionNumber(firstName);
    return { lifePathNumber, nameNumber };
  }, [userData]);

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
    auth.signOut();
    router.push('/');
  };

  const onBack = () => {
    router.back();
  }

  const handleDetailedAnalysisClick = () => {
     if (!userData) return;
    const { firstName, lastName, dateOfBirth } = userData;
    router.push(`/DetailedAnalysis?firstName=${firstName}&lastName=${lastName}&dateOfBirth=${dateOfBirth}`);
  };

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const handleNotificationsClick = () => {
    router.push('/notifications');
  };

  const handleHistoryClick = () => {
    router.push('/history');
  };

  if (loading || !userData || !prediction || !numerologyNumbers) {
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
      {/* Top Banner Image */}
      <div className="relative h-48">
        <Image 
          src="https://firebasestorage.googleapis.com/v0/b/numero-9f5fa.appspot.com/o/bg%2Fbg.jpg?alt=media"
          alt="Numerology Banner"
          width={600}
          height={400}
          data-ai-hint="mystical abstract"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-background"></div>
        
        {/* Header overlay on banner */}
        <div className="absolute top-4 left-0 right-0 flex items-center justify-between px-4 z-[10000]">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-full"
          >
            <i className="ri-arrow-left-line text-white text-lg"></i>
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-10 h-10 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-full"
            >
              <i className="ri-user-line text-white text-lg"></i>
            </button>
            
            {/* Profile Menu Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 top-12 w-48 bg-card/95 backdrop-blur-sm rounded-xl border border-border shadow-lg z-[9999]">
                <div className="p-3 border-b border-border">
                  <div className="text-foreground font-medium text-sm capitalize">{userData.firstName} {userData.lastName}</div>
                  <div className="text-muted-foreground text-xs">{formatDate(userData.dateOfBirth)}</div>
                </div>
                <div className="p-2">
                  <button onClick={handleProfileClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg text-sm transition-colors">
                    <i className="ri-user-settings-line mr-3 text-base"></i>
                    Profile Settings
                  </button>
                  <button onClick={handleNotificationsClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg text-sm transition-colors">
                    <i className="ri-notification-line mr-3 text-base"></i>
                    Notifications
                  </button>
                  <button onClick={handleHistoryClick} className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg text-sm transition-colors">
                    <i className="ri-history-line mr-3 text-base"></i>
                    Reading History
                  </button>
                  <button className="w-full flex items-center px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg text-sm transition-colors">
                    <i className="ri-help-line mr-3 text-base"></i>
                    Help & Support
                  </button>
                  <div className="border-t border-border mt-2 pt-2">
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center px-3 py-2 text-destructive hover:text-destructive-foreground hover:bg-destructive/90 rounded-lg text-sm transition-colors"
                    >
                      <i className="ri-logout-box-r-line mr-3 text-base"></i>
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Title at bottom left */}
        <div className="absolute bottom-4 left-4 z-10">
          <h1 className="text-lg font-bold text-white">Daily Numerology</h1>
        </div>
      </div>

      {/* Click outside to close menu */}
      {showProfileMenu && (
        <div 
          className="fixed inset-0 z-[9998]" 
          onClick={() => setShowProfileMenu(false)}
        ></div>
      )}

      <div className="px-4 pb-6 bg-background pt-2">
        {/* User info section - positioned under banner */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-2 mb-4 border border-border -mt-16 relative z-10">
          <div className="flex items-center justify-between p-2">
            {/* Left side - Name and Date */}
            <div className="text-left">
              <h2 className="text-xl font-bold text-foreground capitalize mb-0.5">{userData.firstName} {userData.lastName}</h2>
              <p className="text-muted-foreground text-xs mb-0">{formatDate(new Date())}</p>
            </div>
            
            {/* Right side - Life Path and Destiny Numbers */}
            <div className="flex space-x-4">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Life Path</div>
                <div className="w-10 h-10 bg-teal-500/30 text-teal-300 rounded-full flex items-center justify-center mx-auto border border-teal-500/50">
                  <span className="font-bold text-base">{numerologyNumbers.lifePathNumber}</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Destiny</div>
                <div className="w-10 h-10 bg-teal-500/30 text-teal-300 rounded-full flex items-center justify-center mx-auto border border-teal-500/50">
                  <span className="font-bold text-base">{numerologyNumbers.nameNumber}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Prediction Chart */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-6 mb-4 border border-border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-foreground">Today's mood prediction as per Numerology</h3>
            <button className="text-muted-foreground hover:text-foreground">
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>
          <PredictionChart predictions={prediction.predictions} />
        </div>

        {/* Lucky Numbers */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-hashtag text-green-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Lucky Numbers</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Today's lucky numbers are {prediction.luckyNumbers.join(', ')}. Use these numbers for important decisions or activities.
          </p>
        </div>

        {/* Lucky Colors */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
             <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-palette-line text-purple-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Lucky Colors</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Wear or surround yourself with {prediction.luckyColors.map(c => c.name).join(' and ')} today for enhanced positive energy and success.
          </p>
        </div>

        {/* Favorable Activities */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-calendar-check-line text-blue-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Favorable Activities</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {prediction.predictionText}
          </p>
        </div>

        {/* Auspicious Timing */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-6 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-time-line text-orange-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Auspicious Timing</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Most favorable hours: 10 AM - 12 PM and 3 PM - 5 PM. Plan important tasks during these times.
          </p>
        </div>

        {/* Get Detailed Analysis Button */}
        <button 
          onClick={handleDetailedAnalysisClick}
          className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground py-4 px-6 rounded-xl font-bold text-base hover:opacity-90 transition-all shadow-lg"
        >
          Get Detailed Analysis
        </button>
      </div>
    </div>
  );
}

    
