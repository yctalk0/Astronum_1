
'use client';

import { useMemo, useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { calculateExpressionNumber, calculateLifePathNumber, calculatePsychicNumber } from '@/lib/numerology';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserData, UserProfile } from '@/services/user';
import AuspiciousTimings from '@/components/auspicious-timings';
import { getDailyPredictionFlow } from '@/ai/flows/get-daily-prediction';
import { DailyPredictionOutput } from '@/ai/flows/schemas';

function DetailedAnalysisContent() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [prediction, setPrediction] = useState<DailyPredictionOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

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
        // Handle guest user
        const firstName = searchParams.get('firstName');
        const lastName = searchParams.get('lastName');
        const dateOfBirth = searchParams.get('dateOfBirth');
        if (firstName && lastName && dateOfBirth) {
             setUserData({ 
                uid: 'guest', 
                firstName, 
                lastName, 
                dateOfBirth,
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
  }, [router, searchParams]);

  useEffect(() => {
    const fetchPrediction = async () => {
      if (!userData) return;

      const today = new Date().toDateString();
      // Guest users won't have stored predictions with a UID
      const storageKey = user ? `dailyPrediction_${user.uid}` : 'dailyPrediction_guest';
      const lastDateKey = user ? `lastPredictionDate_${user.uid}` : 'lastPredictionDate_guest';

      const lastPredictionDate = localStorage.getItem(lastDateKey);
      const storedPrediction = localStorage.getItem(storageKey);

      if (lastPredictionDate === today && storedPrediction) {
        setPrediction(JSON.parse(storedPrediction));
        setLoading(false);
      } else {
        try {
          setLoading(true);
          const result = await getDailyPredictionFlow({
            dateOfBirth: userData.dateOfBirth,
            firstName: userData.firstName,
          });
          setPrediction(result);
          localStorage.setItem(storageKey, JSON.stringify(result));
          localStorage.setItem(lastDateKey, today);
        } catch (error) {
          console.error("Failed to fetch daily prediction for detailed analysis:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    if (userData) {
      fetchPrediction();
    }
  }, [userData, user]);


  const analysis = useMemo(() => {
    if (!userData) return null;
    const { firstName, dateOfBirth } = userData;
    const lifePathNumber = calculateLifePathNumber(dateOfBirth);
    const expressionNumber = calculateExpressionNumber(firstName);
    const psychicNumber = calculatePsychicNumber(dateOfBirth);
    return { lifePathNumber, expressionNumber, psychicNumber };
  }, [userData]);

  const getLifePathMeaning = (number: number) => {
    const meanings: { [key: number]: { title: string; description: string; traits: string[] } } = {
      1: {
        title: "The Leader",
        description: "You are a natural-born leader with strong independence and pioneering spirit. Your path involves creating new opportunities and inspiring others to follow your vision.",
        traits: ["Independent", "Ambitious", "Innovative", "Confident", "Determined"]
      },
      2: {
        title: "The Peacemaker",
        description: "You excel in cooperation and partnerships. Your sensitivity and diplomatic nature make you an excellent mediator and team player.",
        traits: ["Cooperative", "Sensitive", "Diplomatic", "Patient", "Supportive"]
      },
      3: {
        title: "The Creative Communicator",
        description: "Your life path is filled with creativity, self-expression, and joy. You have a natural talent for inspiring others through art, words, or performance.",
        traits: ["Creative", "Expressive", "Optimistic", "Charismatic", "Artistic"]
      },
      4: {
        title: "The Builder",
        description: "You are practical, reliable, and methodical. Your mission is to build solid foundations and create lasting structures in all areas of life.",
        traits: ["Practical", "Reliable", "Hardworking", "Organized", "Loyal"]
      },
      5: {
        title: "The Free Spirit",
        description: "Adventure, freedom, and variety drive your life path. You're meant to experience diverse cultures, ideas, and ways of life.",
        traits: ["Adventurous", "Versatile", "Curious", "Progressive", "Dynamic"]
      },
      6: {
        title: "The Nurturer",
        description: "Your path involves caring for others and creating harmony. Family, home, and community are central to your life's purpose.",
        traits: ["Caring", "Responsible", "Protective", "Healing", "Compassionate"]
      },
      7: {
        title: "The Seeker",
        description: "You are on a spiritual quest for truth and wisdom. Your analytical mind and intuitive abilities lead to deep understanding.",
        traits: ["Analytical", "Spiritual", "Intuitive", "Mysterious", "Wise"]
      },
      8: {
        title: "The Achiever",
        description: "Material mastery and business acumen define your path. You're meant to achieve success in the material world while maintaining integrity.",
        traits: ["Ambitious", "Practical", "Authoritative", "Efficient", "Results-oriented"]
      },
      9: {
        title: "The Humanitarian",
        description: "Your purpose involves serving humanity and completing cycles. You're meant to be a beacon of wisdom and compassion for others.",
        traits: ["Compassionate", "Generous", "Wise", "Universal", "Charitable"]
      }
    };
    return meanings[number] || meanings[1];
  };

  const getNameNumberMeaning = (number: number) => {
    const meanings: { [key: number]: { focus: string; strengths: string[] } } = {
      1: { focus: "Leadership and Independence", strengths: ["Natural leadership", "Innovation", "Self-reliance"] },
      2: { focus: "Cooperation and Harmony", strengths: ["Team work", "Diplomacy", "Emotional intelligence"] },
      3: { focus: "Creative Expression", strengths: ["Artistic abilities", "Communication", "Inspiration"] },
      4: { focus: "Structure and Stability", strengths: ["Organization", "Reliability", "Persistence"] },
      5: { focus: "Freedom and Adventure", strengths: ["Adaptability", "Curiosity", "Progressive thinking"] },
      6: { focus: "Service and Care", strengths: ["Nurturing", "Healing", "Responsibility"] },
      7: { focus: "Wisdom and Analysis", strengths: ["Research", "Intuition", "Spiritual insight"] },
      8: { focus: "Material Success", strengths: ["Business acumen", "Authority", "Achievement"] },
      9: { focus: "Universal Service", strengths: ["Compassion", "Wisdom", "Global thinking"] }
    };
    return meanings[number] || meanings[1];
  };
  
  const getNumberFeature = (number: number) => {
    const features: { [key: number]: string } = {
      1: "The Leader",
      2: "The Peacemaker",
      3: "The Creative Soul",
      4: "The Builder",
      5: "The Adventurer",
      6: "The Nurturer",
      7: "The Inquisitive Mind",
      8: "The Achiever",
      9: "The Humanitarian"
    };
    return features[number] || "The Leader";
  };


  const onBack = () => {
    router.back();
  }

  if (loading || !analysis || !userData || !prediction) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-foreground">Loading your detailed analysis...</p>
      </div>
    );
  }
  
  const lifePathMeaning = getLifePathMeaning(analysis.lifePathNumber);
  const nameMeaning = getNameNumberMeaning(analysis.expressionNumber);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center bg-card rounded-full"
          >
            <i className="ri-arrow-left-line text-foreground text-lg"></i>
          </button>
          <h1 className="text-lg font-bold text-foreground">Detailed Analysis</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Ad Banner Placeholder Top */}
        <div className="my-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>

        {/* Personal Numbers Overview */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <h2 className="text-lg font-bold text-foreground mb-4 text-center">Your Numerology Profile</h2>
          <div className="text-center mb-4">
            <h3 className="text-xl font-bold text-foreground capitalize">{userData.firstName} {userData.lastName}</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-muted rounded-xl p-3 text-center">
              <div className="text-xs text-muted-foreground mb-1">Birth Number</div>
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-primary-foreground font-bold text-lg">{analysis.psychicNumber}</span>
              </div>
              <div className="text-xs text-foreground font-medium">{getNumberFeature(analysis.psychicNumber)}</div>
            </div>
            <div className="bg-muted rounded-xl p-3 text-center">
              <div className="text-xs text-muted-foreground mb-1">Destiny Number</div>
              <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-primary-foreground font-bold text-lg">{analysis.lifePathNumber}</span>
              </div>
              <div className="text-xs text-foreground font-medium">{getNumberFeature(analysis.lifePathNumber)}</div>
            </div>
            <div className="bg-muted rounded-xl p-3 text-center">
              <div className="text-xs text-muted-foreground mb-1">Name Number</div>
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-primary-foreground font-bold text-lg">{analysis.expressionNumber}</span>
              </div>
              <div className="text-xs text-foreground font-medium">{getNumberFeature(analysis.expressionNumber)}</div>
            </div>
          </div>
        </div>

        {/* Life Path Analysis */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-road-map-line text-purple-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Life Path Analysis</h3>
          </div>
          <div className="mb-3">
            <h4 className="text-purple-400 font-medium text-sm mb-2">{lifePathMeaning.title}</h4>
            <p className="text-muted-foreground text-sm leading-relaxed mb-3">{lifePathMeaning.description}</p>
          </div>
          <div>
            <h5 className="text-foreground text-sm font-medium mb-2">Core Traits:</h5>
            <div className="flex flex-wrap gap-2">
              {lifePathMeaning.traits.map((trait, index) => (
                <span key={index} className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded-lg text-xs">
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>
        
        {/* Ad Banner Placeholder Middle */}
        <div className="my-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>

        {/* Auspicious Timings */}
        <AuspiciousTimings
            lifePathNumber={analysis.lifePathNumber}
            expressionNumber={analysis.expressionNumber}
        />

        {/* Ad Banner Placeholder */}
        <div className="my-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>

        {/* Destiny Number Analysis */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-teal-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-star-line text-teal-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Destiny Number Analysis</h3>
          </div>
          <div className="mb-3">
            <h4 className="text-teal-400 font-medium text-sm mb-2">{nameMeaning.focus}</h4>
            <p className="text-muted-foreground text-sm leading-relaxed mb-3">
              Your name vibrates with the energy of number {analysis.expressionNumber}, which influences how you express yourself and interact with the world.
            </p>
          </div>
          <div>
            <h5 className="text-foreground text-sm font-medium mb-2">Key Strengths:</h5>
            <div className="space-y-1">
              {nameMeaning.strengths.map((strength, index) => (
                <div key={index} className="flex items-center text-sm text-muted-foreground">
                  <i className="ri-checkbox-circle-line text-teal-400 text-base mr-2"></i>
                  {strength}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lucky Elements Expanded */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-gift-line text-yellow-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Your Daily Lucky Elements</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="text-yellow-400 text-sm font-medium mb-2">Lucky Numbers Today</h4>
              <div className="flex gap-2">
                {prediction.luckyNumbers.map((number, index) => (
                  <div key={index} className="w-8 h-8 bg-yellow-400/30 text-yellow-300 rounded-full flex items-center justify-center border border-yellow-500/50">
                    <span className="font-bold text-sm">{number}</span>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground text-xs mt-2">Use these for important decisions, lottery tickets, or dates</p>
            </div>

            <div>
              <h4 className="text-yellow-400 text-sm font-medium mb-2">Lucky Colors Today</h4>
              <div className="flex flex-wrap gap-4 mb-2">
                {prediction.luckyColors.map((color, index) => (
                  <div key={index} className="flex items-center">
                    <div 
                      className="w-6 h-6 rounded-full mr-2"
                      style={{ 
                        backgroundColor: color.hex,
                        border: color.hex.toLowerCase() === '#000000' || color.hex.toLowerCase() === '#ffffff' ? '1px solid #4A5568' : 'none'
                      }}
                    ></div>
                    <span className="text-muted-foreground text-sm">{color.name}</span>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground text-xs">Wear or surround yourself with these colors for enhanced energy</p>
            </div>
          </div>
        </div>

        {/* Compatibility Insights */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-pink-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-heart-line text-pink-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Relationship Compatibility</h3>
          </div>
          <div className="space-y-3">
            <div>
              <h4 className="text-pink-400 text-sm font-medium mb-2">Most Compatible Numbers</h4>
              <div className="flex gap-2 mb-2">
                {[1, 5, 7].filter(n => n !== analysis.lifePathNumber).slice(0, 2).map((num, index) => (
                  <div key={index} className="bg-pink-500/20 text-pink-400 px-2 py-1 rounded-lg text-sm">
                    {num}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-pink-400 text-sm font-medium mb-2">Challenging Numbers</h4>
              <div className="flex gap-2">
                {[4, 8].filter(n => n !== analysis.lifePathNumber).slice(0, 2).map((num, index) => (
                  <div key={index} className="bg-red-500/20 text-red-400 px-2 py-1 rounded-lg text-sm">
                    {num}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ad Banner Placeholder */}
        <div className="my-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>

        {/* Career Guidance */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <div className="flex items-center mb-3">
             <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center mr-3">
              <i className="ri-briefcase-line text-blue-400 text-lg"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground">Career &amp; Life Purpose</h3>
          </div>
          <div className="space-y-3">
            <div>
              <h4 className="text-blue-400 text-sm font-medium mb-2">Ideal Career Paths</h4>
              <div className="text-muted-foreground text-sm space-y-1">
                {analysis.lifePathNumber === 1 && (
                  <>
                    <div>• Leadership roles, Entrepreneurship</div>
                    <div>• Management, Innovation fields</div>
                  </>
                )}
                {analysis.lifePathNumber === 2 && (
                  <>
                    <div>• Counseling, Mediation, HR</div>
                    <div>• Healthcare, Social work</div>
                  </>
                )}
                {analysis.lifePathNumber === 3 && (
                  <>
                    <div>• Arts, Entertainment, Writing</div>
                    <div>• Marketing, Public speaking</div>
                  </>
                )}
                {analysis.lifePathNumber === 4 && (
                  <>
                    <div>• Engineering, Construction</div>
                    <div>• Accounting, Project management</div>
                  </>
                )}
                {analysis.lifePathNumber === 5 && (
                  <>
                    <div>• Travel, Sales, Media</div>
                    <div>• Adventure sports, Tourism</div>
                  </>
                )}
                {analysis.lifePathNumber === 6 && (
                  <>
                    <div>• Healthcare, Teaching</div>
                    <div>• Childcare, Interior design</div>
                  </>
                )}
                {analysis.lifePathNumber === 7 && (
                  <>
                    <div>• Research, Science, Spirituality</div>
                    <div>• Psychology, Investigation</div>
                  </>
                )}
                {analysis.lifePathNumber === 8 && (
                  <>
                    <div>• Business, Finance, Real estate</div>
                    <div>• Corporate leadership, Banking</div>
                  </>
                )}
                {analysis.lifePathNumber === 9 && (
                  <>
                    <div>• Humanitarian work, Teaching</div>
                    <div>• Healing arts, Global causes</div>
                  </>
                )}
              </div>
            </div>
          </div>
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
              <h4 className="text-indigo-400 text-sm font-medium mb-2">Key Themes for Today</h4>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {prediction.predictionText}
              </p>
            </div>
            <div>
              <h4 className="text-indigo-400 text-sm font-medium mb-2">Action Steps</h4>
              <div className="text-muted-foreground text-sm leading-relaxed">
                {prediction.favorableActivities}
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={onBack}
          className="w-full bg-primary text-primary-foreground py-4 px-6 rounded-xl font-bold text-base hover:bg-primary/90 transition-all shadow-lg mb-4"
        >
          Back to Daily Prediction
        </button>

        {/* Ad Banner Placeholder Bottom */}
        <div className="my-4">
            <div className="w-full h-14 bg-card rounded-lg flex items-center justify-center border border-border">
                <p className="text-muted-foreground text-sm">Ad banner placeholder</p>
            </div>
        </div>
      </div>
    </div>
  );
}


export default function DetailedAnalysis() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><p className="text-foreground">Loading...</p></div>}>
            <DetailedAnalysisContent />
        </Suspense>
    )
}

    

    