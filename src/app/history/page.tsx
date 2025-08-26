
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useAuth } from '@/components/auth-provider';
import { getReadingHistory, ReadingHistoryItem } from '@/services/user';
import { calculateExpressionNumber, calculateLifePathNumber, calculatePsychicNumber } from '@/lib/numerology';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';


export default function ReadingHistoryPage() {
  const { user, initialized } = useAuth();
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  const [nameNumbers, setNameNumbers] = useState<{ [id: string]: number }>({});
  const [lifePathNumbers, setLifePathNumbers] = useState<{ [id: string]: number }>({});
  
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedReading, setSelectedReading] = useState<ReadingHistoryItem | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    // Wait for auth initialization before attempting to load user data.
    if (!initialized) return;

    const fetchHistory = async () => {
      setLoading(true);
      if (user) {
        const history = await getReadingHistory(user.uid);
        setReadingHistory(history);
      } else {
        // Guest user logic
        const guestHistory = JSON.parse(localStorage.getItem('guestReadingHistory') || '[]');
        setReadingHistory(guestHistory);
      }
      setLoading(false);
    };
    fetchHistory();
  }, [user, initialized]);

  useEffect(() => {
    // Pre-calculate expensive numbers
    if (readingHistory.length > 0) {
        const nameNumMap: { [id: string]: number } = {};
        const lifePathNumMap: { [id: string]: number } = {};
        readingHistory.forEach(reading => {
            // These calculations assume we have access to user's first name and DOB
            // which are not part of the ReadingHistoryItem. This is a simplification.
            // For a real app, this data would need to be fetched or stored with the history.
            nameNumMap[reading.id] = calculateExpressionNumber("User"); // Placeholder
            lifePathNumMap[reading.id] = calculateLifePathNumber(new Date(reading.date));
        });
        setNameNumbers(nameNumMap);
        setLifePathNumbers(lifePathNumMap);
    }
  }, [readingHistory]);


  // Favorites are not implemented in the backend, so this is a placeholder
  const favorites = readingHistory.slice(0, 2);
  const filteredHistory = selectedFilter === 'favorites' ? favorites : readingHistory;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    // Adjust for timezone differences by comparing dates only
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return new Date(dateString).toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getAverageScore = (predictions: ReadingHistoryItem['predictions']) => {
    const scores = Object.values(predictions);
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  };

  const getTopCategory = (predictions: ReadingHistoryItem['predictions']) => {
    const categories = Object.entries(predictions);
    if (categories.length === 0) return { category: 'N/A', score: 0 };
    const highest = categories.reduce((max, current) => 
      current[1] > max[1] ? current : max
    );
    return { category: highest[0], score: highest[1] };
  };

  const categoryColors: { [key: string]: {light: string, dark: string | {background: string, shadow: string}} } = {
    health: { light: '#10B981', dark: '#10B981' }, // Green
    energy: { light: '#EF4444', dark: '#EF4444' }, // Red
    money: { light: '#F59E0B', dark: '#F59E0B' }, // Amber
    love: { light: '#EC4899', dark: '#EC4899' }, // Pink
    emotions: { light: '#3B82F6', dark: '#3B82F6' }, // Blue
    intuition: { light: '#8B5CF6', dark: '#8B5CF6' }, // Purple
    mind: { light: '#4F46E5', dark: '#FFFFFF' }, // Indigo in light, White in dark
    job: { light: '#808080', dark: '#808080' }, // Grey
    creativity: { light: 'linear-gradient(to right, #8B5CF6, #EC4899, #F59E0B)', dark: {background: 'linear-gradient(to right, #8B5CF6, #EC4899, #F59E0B)', shadow: '0 0 8px #EC489980'} } // Multicolor
  };

  const getCategoryStyle = (category: string) => {
    const colorInfo = categoryColors[category];
    const currentTheme = theme || 'dark';

    if (!colorInfo) return { backgroundColor: '#808080' }; // Default grey

    if (category === 'creativity') {
        const creativeColor = currentTheme === 'dark' ? colorInfo.dark : colorInfo.light;
        if (typeof creativeColor === 'object') {
            return { background: creativeColor.background, boxShadow: creativeColor.shadow };
        }
        return { background: creativeColor };
    }
    
    const color = currentTheme === 'dark' ? (colorInfo.dark as string) : colorInfo.light;
    return { backgroundColor: color, boxShadow: `0 0 8px ${color}80` };
};

  if (loading) {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
  }


  if (selectedReading) {
    const topCategory = getTopCategory(selectedReading.predictions);
    
    return (
      <div className="min-h-screen bg-background text-foreground">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-4 py-4">
            <button 
              onClick={() => setSelectedReading(null)}
              className="w-10 h-10 flex items-center justify-center bg-card rounded-full"
            >
              <i className="ri-arrow-left-line text-foreground text-lg"></i>
            </button>
            <div className="text-center">
              <h1 className="text-lg font-bold text-foreground">Reading Details</h1>
              <div className="text-xs text-muted-foreground">{formatDate(selectedReading.date)}</div>
            </div>
            <button className="w-10 h-10 flex items-center justify-center bg-card rounded-full">
               {/* Favorite functionality is a placeholder */}
              <i className={'ri-heart-line text-muted-foreground text-lg'}></i>
            </button>
          </div>
        </div>

        <div className="px-4 pb-6">
          {/* Reading Summary */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-foreground font-bold text-lg">{formatDate(selectedReading.date)}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-foreground">{getAverageScore(selectedReading.predictions)}%</div>
                <div className="text-muted-foreground text-xs">Overall Score</div>
              </div>
            </div>
            
            <div className="bg-muted/50 rounded-lg p-3 mb-4">
              <p className="text-muted-foreground text-sm leading-relaxed">{selectedReading.predictionText}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary/10 rounded-lg p-2 text-center">
                <div className="text-xs text-primary mb-1">Life Path</div>
                <div className="text-lg font-bold text-foreground">{lifePathNumbers[selectedReading.id]}</div>
              </div>
              <div className="bg-accent/10 rounded-lg p-2 text-center">
                <div className="text-xs text-accent mb-1">Name</div>
                <div className="text-lg font-bold text-foreground">{nameNumbers[selectedReading.id]}</div>
              </div>
            </div>
          </div>

          {/* Prediction Details */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
            <h3 className="text-foreground font-semibold mb-4">Detailed Predictions</h3>
            
            <div className="space-y-3">
              {Object.entries(selectedReading.predictions).map(([category, score]) => (
                <div key={category} className="flex items-center">
                  <div className="w-20 text-sm text-foreground capitalize font-medium text-left">{category}</div>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-muted/40 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{ 
                          width: `${score}%`,
                          ...getCategoryStyle(category)
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="w-10 text-sm font-semibold text-foreground text-right">{score}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Highlights */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
            <h3 className="text-foreground font-semibold mb-3">Day Highlights</h3>
            
            <div className="space-y-3">
              <div className="bg-green-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-trophy-line text-green-400 mr-2"></i>
                  <span className="text-green-300 font-medium text-sm">Strongest Area</span>
                </div>
                <div className="text-foreground capitalize">{topCategory.category} - {topCategory.score}%</div>
              </div>

              <div className="bg-blue-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-star-line text-blue-400 mr-2"></i>
                  <span className="text-blue-300 font-medium text-sm">Lucky Numbers</span>
                </div>
                <div className="text-foreground">{selectedReading.luckyNumbers.join(', ')}</div>
              </div>

              <div className="bg-purple-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-palette-line text-purple-400 mr-2"></i>
                  <span className="text-purple-300 font-medium text-sm">Lucky Colors</span>
                </div>
                <div className="text-foreground">{selectedReading.luckyColors.map(c => c.name).join(', ')}</div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setSelectedReading(null)}
            className="w-full bg-primary text-primary-foreground py-3 px-6 rounded-xl font-bold text-base hover:bg-primary/90 transition-all shadow-lg"
          >
            Back to History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 py-4">
          <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center bg-card rounded-full">
            <i className="ri-arrow-left-line text-foreground text-lg"></i>
          </button>
          <div className="text-center">
            <h1 className="text-lg font-bold text-foreground">Reading History</h1>
            <div className="text-xs text-muted-foreground">{readingHistory.length} total readings</div>
          </div>
          <button className="text-muted-foreground hover:text-foreground w-10 h-10 flex items-center justify-center">
            <i className="ri-search-line text-lg"></i>
          </button>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Stats Overview */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
          <h3 className="text-foreground font-semibold mb-3">Your Journey Stats</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{readingHistory.length}</div>
              <div className="text-xs text-muted-foreground">Total Readings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">{favorites.length}</div>
              <div className="text-xs text-muted-foreground">Favorites</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">0</div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-2 mb-4 border border-border">
          <div className="grid grid-cols-3 gap-1">
            {[
              { key: 'all', label: 'All', count: readingHistory.length },
              { key: 'favorites', label: 'Favorites', count: favorites.length },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setSelectedFilter(filter.key)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedFilter === filter.key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <div>{filter.label}</div>
                <div className="text-xs opacity-75">{filter.count}</div>
              </button>
            ))}
             <button
                onClick={() => {}}
                disabled
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all text-muted-foreground/50`}
              >
                <div>Recent</div>
                <div className="text-xs opacity-75">3</div>
              </button>
          </div>
        </div>

        {/* Reading History List */}
        <div className="space-y-2">
          {filteredHistory.map((reading) => {
            const averageScore = getAverageScore(reading.predictions);
            const topCategory = getTopCategory(reading.predictions);
            const topCategoryStyle = getCategoryStyle(topCategory.category);
            
            return (
              <div 
                key={reading.id}
                onClick={() => setSelectedReading(reading)}
                className="bg-card backdrop-blur-sm rounded-2xl p-2 border border-border transition-all hover:bg-muted/50 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-foreground font-semibold text-sm">{formatDate(reading.date)}</div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-base font-bold text-foreground">{averageScore}%</div>
                      <div className="text-xs text-muted-foreground">Overall</div>
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-lg p-2 mb-2">
                  <p className="text-muted-foreground text-xs line-clamp-2">{reading.predictionText}</p>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                        <div className="text-center">
                            <div className="w-7 h-7 bg-primary/20 rounded-full flex items-center justify-center">
                                <span className="text-primary font-bold text-xs">{lifePathNumbers[reading.id]}</span>
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="w-7 h-7 bg-accent/20 rounded-full flex items-center justify-center">
                                <span className="text-accent font-bold text-xs">{nameNumbers[reading.id]}</span>
                            </div>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="text-muted-foreground capitalize">Top: {topCategory.category}</div>
                        <div className="flex items-center justify-end">
                            <div className="w-32 bg-muted/40 rounded-full h-1 mr-2">
                                <div
                                className="h-1 rounded-full"
                                style={{
                                    width: `${topCategory.score}%`,
                                    ...getCategoryStyle(topCategory.category)
                                }}
                                ></div>
                            </div>
                            <span className="text-foreground font-medium w-8 text-right">{topCategory.score}%</span>
                        </div>
                    </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredHistory.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-history-line text-muted-foreground text-2xl"></i>
            </div>
            <h3 className="text-foreground font-medium mb-2">No readings found</h3>
            <p className="text-muted-foreground text-sm">Your daily readings will appear here once you generate them.</p>
          </div>
        )}

        {/* Insights Tip */}
        <div className="mt-4 bg-blue-500/10 backdrop-blur-sm rounded-2xl p-4 border border-blue-500/30">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-lightbulb-line text-white text-sm"></i>
            </div>
            <div>
              <h4 className="text-blue-300 font-medium text-sm mb-1">Track Your Progress</h4>
              <p className="text-blue-200/80 text-xs leading-relaxed">
                Review your reading history to identify patterns and track your spiritual growth over time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
