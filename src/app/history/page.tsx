'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';

export default function ReadingHistoryPage() {
  const [readingHistory] = useState([
    {
      id: 1,
      date: '2024-01-20',
      time: '9:15 AM',
      lifePathNumber: 7,
      nameNumber: 3,
      predictions: {
        health: 78,
        energy: 65,
        money: 82,
        love: 71,
        emotions: 59,
        intuition: 88,
        mind: 75,
        job: 69,
        creativity: 84
      },
      summary: 'A day of spiritual growth and creative expression. Your intuitive abilities were particularly strong.',
      favorite: true
    },
    {
      id: 2,
      date: '2024-01-19',
      time: '8:30 AM',
      lifePathNumber: 7,
      nameNumber: 3,
      predictions: {
        health: 72,
        energy: 58,
        money: 76,
        love: 65,
        emotions: 82,
        intuition: 91,
        mind: 69,
        job: 73,
        creativity: 79
      },
      summary: 'Emotions ran high but intuition provided clear guidance. Perfect day for meditation.',
      favorite: false
    },
    {
      id: 3,
      date: '2024-01-18',
      time: '10:45 AM',
      lifePathNumber: 7,
      nameNumber: 3,
      predictions: {
        health: 85,
        energy: 71,
        money: 68,
        love: 77,
        emotions: 64,
        intuition: 83,
        mind: 89,
        job: 76,
        creativity: 72
      },
      summary: 'Mental clarity was exceptional. Great day for analysis and deep thinking.',
      favorite: true
    },
    {
      id: 4,
      date: '2024-01-17',
      time: '7:00 AM',
      lifePathNumber: 7,
      nameNumber: 3,
      predictions: {
        health: 69,
        energy: 74,
        money: 81,
        love: 58,
        emotions: 71,
        intuition: 76,
        mind: 67,
        job: 85,
        creativity: 69
      },
      summary: 'Career focus dominated the day. Financial opportunities presented themselves.',
      favorite: false
    },
    {
      id: 5,
      date: '2024-01-16',
      time: '9:20 AM',
      lifePathNumber: 7,
      nameNumber: 3,
      predictions: {
        health: 77,
        energy: 83,
        money: 72,
        love: 88,
        emotions: 79,
        intuition: 71,
        mind: 74,
        job: 68,
        creativity: 86
      },
      summary: 'Love and creativity flourished. A beautiful day for artistic expression and relationships.',
      favorite: true
    },
    {
      id: 6,
      date: '2024-01-15',
      time: '8:15 AM',
      lifePathNumber: 7,
      nameNumber: 3,
      predictions: {
        health: 64,
        energy: 69,
        money: 75,
        love: 62,
        emotions: 58,
        intuition: 79,
        mind: 82,
        job: 71,
        creativity: 67
      },
      summary: 'Steady progress in all areas. Intuition and mind worked in perfect harmony.',
      favorite: false
    }
  ]);

  type Reading = typeof readingHistory[0];

  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedReading, setSelectedReading] = useState<Reading | null>(null);
  const { theme } = useTheme();

  const filteredHistory = readingHistory.filter(reading => {
    if (selectedFilter === 'favorites') return reading.favorite;
    if (selectedFilter === 'recent') return readingHistory.indexOf(reading) < 3;
    return true;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getAverageScore = (predictions: Reading['predictions']) => {
    const scores = Object.values(predictions);
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  };

  const getTopCategory = (predictions: Reading['predictions']) => {
    const categories = Object.entries(predictions);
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

    if (category === 'creativity') {
        const creativeColor = currentTheme === 'dark' ? colorInfo.dark : colorInfo.light;
        if (typeof creativeColor === 'object') {
            return { background: creativeColor.background, boxShadow: creativeColor.shadow };
        }
        return { background: creativeColor };
    }
    
    const color = currentTheme === 'dark' ? colorInfo.dark : colorInfo.light;
    return { backgroundColor: color as string, boxShadow: `0 0 8px ${color}80` };
};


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
              <i className={`${selectedReading.favorite ? 'ri-heart-fill text-red-400' : 'ri-heart-line text-muted-foreground'} text-lg`}></i>
            </button>
          </div>
        </div>

        <div className="px-4 pb-6">
          {/* Reading Summary */}
          <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-foreground font-bold text-lg">{formatDate(selectedReading.date)}</div>
                <div className="text-muted-foreground text-sm">{selectedReading.time}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-foreground">{getAverageScore(selectedReading.predictions)}%</div>
                <div className="text-muted-foreground text-xs">Overall Score</div>
              </div>
            </div>
            
            <div className="bg-muted/50 rounded-lg p-3 mb-4">
              <p className="text-muted-foreground text-sm leading-relaxed">{selectedReading.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary/10 rounded-lg p-2 text-center">
                <div className="text-xs text-primary mb-1">Life Path</div>
                <div className="text-lg font-bold text-foreground">{selectedReading.lifePathNumber}</div>
              </div>
              <div className="bg-accent/10 rounded-lg p-2 text-center">
                <div className="text-xs text-accent mb-1">Destiny</div>
                <div className="text-lg font-bold text-foreground">{selectedReading.nameNumber}</div>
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
                <div className="text-foreground">3, 7, 9</div>
              </div>

              <div className="bg-purple-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-palette-line text-purple-400 mr-2"></i>
                  <span className="text-purple-300 font-medium text-sm">Lucky Colors</span>
                </div>
                <div className="text-foreground">Purple, Violet</div>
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
          <Link href="/PredictionResult" className="w-10 h-10 flex items-center justify-center bg-card rounded-full">
            <i className="ri-arrow-left-line text-foreground text-lg"></i>
          </Link>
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
              <div className="text-2xl font-bold text-accent">{readingHistory.filter(r => r.favorite).length}</div>
              <div className="text-xs text-muted-foreground">Favorites</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">7</div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-2 mb-4 border border-border">
          <div className="grid grid-cols-3 gap-1">
            {[
              { key: 'all', label: 'All', count: readingHistory.length },
              { key: 'favorites', label: 'Favorites', count: readingHistory.filter(r => r.favorite).length },
              { key: 'recent', label: 'Recent', count: 3 }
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
                className="bg-card backdrop-blur-sm rounded-2xl p-2.5 border border-border transition-all hover:bg-muted/50 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-foreground font-semibold text-sm">{formatDate(reading.date)}</div>
                    <div className="text-muted-foreground text-xs">{reading.time}</div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-base font-bold text-foreground">{averageScore}%</div>
                      <div className="text-xs text-muted-foreground">Overall</div>
                    </div>
                    {reading.favorite && (
                      <i className="ri-heart-fill text-red-400 text-lg"></i>
                    )}
                  </div>
                </div>

                <div className="bg-muted/30 rounded-lg p-2 mb-2">
                  <p className="text-muted-foreground text-xs line-clamp-2">{reading.summary}</p>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                        <div className="text-center">
                            <div className="w-7 h-7 bg-primary/20 rounded-full flex items-center justify-center">
                                <span className="text-primary font-bold text-xs">{reading.lifePathNumber}</span>
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="w-7 h-7 bg-accent/20 rounded-full flex items-center justify-center">
                                <span className="text-accent font-bold text-xs">{reading.nameNumber}</span>
                            </div>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="text-muted-foreground capitalize">Top: {topCategory.category}</div>
                        <div className="flex items-center">
                            <div className="w-32 bg-muted/40 rounded-full h-1 mr-2">
                                <div
                                className="h-1 rounded-full"
                                style={{
                                    width: `${topCategory.score}%`,
                                    ...topCategoryStyle
                                }}
                                ></div>
                            </div>
                            <span className="text-foreground font-medium">{topCategory.score}%</span>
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
            <p className="text-muted-foreground text-sm">Try adjusting your filters or create a new reading.</p>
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
