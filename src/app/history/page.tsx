'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getReadingHistory, ReadingHistoryItem } from '@/services/user';

export default function ReadingHistoryPage() {
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedReading, setSelectedReading] = useState<ReadingHistoryItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub = () => {};
    const attach = onAuthStateChanged(auth, async (user: User | null) => {
      setLoading(true);
      try {
        if (user) {
          // Logged in user: fetch from Firestore via service
          try {
            const history = await getReadingHistory(user.uid);
            setReadingHistory(history || []);
          } catch (err) {
            console.error('Failed to fetch reading history from server:', err);
            setReadingHistory([]);
          }
        } else {
          // Guest user: use localStorage fallback
          try {
            const guestKey = 'guestReadingHistory';
            const raw = localStorage.getItem(guestKey) || '[]';
            const parsed = JSON.parse(raw) as ReadingHistoryItem[];
            setReadingHistory(parsed || []);
          } catch (err) {
            console.error('Failed to read guest reading history from localStorage:', err);
            setReadingHistory([]);
          }
        }
      } finally {
        setLoading(false);
      }
    });

    // onAuthStateChanged returns unsubscribe function in firebase v9-wrapped usage
    unsub = () => attach();

    return () => {
      try { unsub(); } catch (_) {}
    };
  }, []);

  const filteredHistory = readingHistory.filter(reading => {
    if (selectedFilter === 'favorites') return (reading as any).favorite;
    if (selectedFilter === 'recent') return readingHistory.indexOf(reading) < 3;
    return true;
  });

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    // Accept either ISO date (YYYY-MM-DD) or full date-time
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

  const getAverageScore = (predictions: Record<string, number> | any) => {
    if (!predictions) return 0;
    const scores = Object.values(predictions).filter(v => typeof v === 'number') as number[];
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  };

  const getTopCategory = (predictions: Record<string, number> | any) => {
    if (!predictions) return { category: '-', score: 0 };
    const categories = Object.entries(predictions).filter(([, v]) => typeof v === 'number') as [string, number][];
    if (categories.length === 0) return { category: '-', score: 0 };
    const highest = categories.reduce((max, current) => (current[1] > max[1] ? current : max));
    return { category: highest[0], score: highest[1] };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-gray-300">Loading reading history...</div>
      </div>
    );
  }

  if (selectedReading) {
    const topCategory = getTopCategory(selectedReading.predictions);
    
    return (
      <div className="min-h-screen bg-gray-900">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50">
          <div className="flex items-center justify-between px-4 py-4">
            <button 
              onClick={() => setSelectedReading(null)}
              className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full"
            >
              <i className="ri-arrow-left-line text-white text-lg"></i>
            </button>
            <div className="text-center">
              <h1 className="text-lg font-bold text-white">Reading Details</h1>
              <div className="text-xs text-gray-400">{formatDate(selectedReading.date)}</div>
            </div>
            <button className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full">
              <i className={`${(selectedReading as any).favorite ? 'ri-heart-fill text-red-400' : 'ri-heart-line text-gray-400'} text-lg`}></i>
            </button>
          </div>
        </div>

        <div className="px-4 pb-6">
          {/* Reading Summary */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-white font-bold text-lg">{formatDate(selectedReading.date)}</div>
                <div className="text-gray-400 text-sm">{(selectedReading as any).time || ''}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{getAverageScore(selectedReading.predictions)}%</div>
                <div className="text-gray-400 text-xs">Overall Score</div>
              </div>
            </div>
            
            <div className="bg-gray-700/50 rounded-lg p-3 mb-4">
              <p className="text-gray-300 text-sm leading-relaxed">{(selectedReading as any).summary || ''}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-purple-500/20 rounded-lg p-2 text-center">
                <div className="text-xs text-purple-300 mb-1">Life Path</div>
                <div className="text-lg font-bold text-white">{(selectedReading as any).lifePathNumber ?? '-'}</div>
              </div>
              <div className="bg-teal-500/20 rounded-lg p-2 text-center">
                <div className="text-xs text-teal-300 mb-1">Destiny</div>
                <div className="text-lg font-bold text-white">{(selectedReading as any).nameNumber ?? '-'}</div>
              </div>
            </div>
          </div>

          {/* Prediction Details */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-gray-700/50">
            <h3 className="text-white font-semibold mb-4">Detailed Predictions</h3>
            
            <div className="space-y-3">
              {Object.entries(selectedReading.predictions || {}).map(([category, score]) => (
                <div key={category} className="flex items-center">
                  <div className="w-20 text-sm text-white capitalize font-medium text-left">{category}:</div>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-gray-600/40 rounded-full h-4">
                      <div
                        className="h-4 rounded-full transition-all"
                        style={{ 
                          width: `${(score as number)}%`,
                          backgroundColor: (score as number) >= 80 ? '#10B981' : (score as number) >= 60 ? '#F59E0B' : '#EF4444'
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="w-10 text-sm font-semibold text-white text-right">{score}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Highlights */}
          <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-gray-700/50">
            <h3 className="text-white font-semibold mb-3">Day Highlights</h3>
            
            <div className="space-y-3">
              <div className="bg-green-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-trophy-line text-green-400 mr-2"></i>
                  <span className="text-green-300 font-medium text-sm">Strongest Area</span>
                </div>
                <div className="text-white capitalize">{topCategory.category} - {topCategory.score}%</div>
              </div>

              <div className="bg-blue-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-star-line text-blue-400 mr-2"></i>
                  <span className="text-blue-300 font-medium text-sm">Lucky Numbers</span>
                </div>
                <div className="text-white">{(selectedReading as any).luckyNumbers ? (selectedReading as any).luckyNumbers.join(', ') : '3, 7, 9'}</div>
              </div>

              <div className="bg-purple-500/20 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-palette-line text-purple-400 mr-2"></i>
                  <span className="text-purple-300 font-medium text-sm">Lucky Colors</span>
                </div>
                <div className="text-white">{(selectedReading as any).luckyColors ? (selectedReading as any).luckyColors.map((c:any)=>c.name).join(', ') : 'Purple, Violet'}</div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setSelectedReading(null)}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-xl font-bold text-base hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
          >
            Back to History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/" className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full">
            <i className="ri-arrow-left-line text-white text-lg"></i>
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-bold text-white">Reading History</h1>
            <div className="text-xs text-gray-400">{readingHistory.length} total readings</div>
          </div>
          <button className="text-gray-400 hover:text-white">
            <i className="ri-search-line text-lg"></i>
          </button>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Stats Overview */}
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-gray-700/50">
          <h3 className="text-white font-semibold mb-3">Your Journey Stats</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">{readingHistory.length}</div>
              <div className="text-xs text-gray-400">Total Readings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{readingHistory.filter(r => (r as any).favorite).length}</div>
              <div className="text-xs text-gray-400">Favorites</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">7</div>
              <div className="text-xs text-gray-400">Day Streak</div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-2 mb-4 border border-gray-700/50">
          <div className="grid grid-cols-3 gap-1">
            {[
              { key: 'all', label: 'All', count: readingHistory.length },
              { key: 'favorites', label: 'Favorites', count: readingHistory.filter(r => (r as any).favorite).length },
              { key: 'recent', label: 'Recent', count: 3 }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setSelectedFilter(filter.key)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedFilter === filter.key
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <div>{filter.label}</div>
                <div className="text-xs opacity-75">{filter.count}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Reading History List */}
        <div className="space-y-3">
          {filteredHistory.map((reading) => {
            const averageScore = getAverageScore(reading.predictions);
            const topCategory = getTopCategory(reading.predictions);
            
            return (
              <div 
                key={reading.id}
                onClick={() => setSelectedReading(reading)}
                className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50 transition-all hover:bg-gray-700/50 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-white font-semibold">{formatDate(reading.date)}</div>
                    <div className="text-gray-400 text-xs">{(reading as any).time || ''}</div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">{averageScore}%</div>
                      <div className="text-xs text-gray-400">Overall</div>
                    </div>
                    {(reading as any).favorite && (
                      <i className="ri-heart-fill text-red-400 text-lg"></i>
                    )}
                  </div>
                </div>

                <div className="bg-gray-700/30 rounded-lg p-3 mb-3">
                  <p className="text-gray-300 text-sm line-clamp-2">{(reading as any).summary || ''}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="w-8 h-8 bg-purple-500/30 rounded-full flex items-center justify-center">
                        <span className="text-purple-300 font-bold text-xs">{(reading as any).lifePathNumber ?? '-'}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Life</div>
                    </div>
                    <div className="text-center">
                      <div className="w-8 h-8 bg-teal-500/30 rounded-full flex items-center justify-center">
                        <span className="text-teal-300 font-bold text-xs">{(reading as any).nameNumber ?? '-'}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Destiny</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-gray-400 mb-1">Top: {topCategory.category}</div>
                    <div className="flex items-center">
                      <div className="w-12 bg-gray-600/40 rounded-full h-1 mr-2">
                        <div
                          className="h-1 rounded-full bg-green-500"
                          style={{ width: `${topCategory.score}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-white font-medium">{topCategory.score}%</span>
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
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-history-line text-gray-500 text-2xl"></i>
            </div>
            <h3 className="text-white font-medium mb-2">No readings found</h3>
            <p className="text-gray-400 text-sm">Try adjusting your filters or create a new reading.</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-6 bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50">
          <h3 className="text-white font-semibold mb-3 text-sm">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link 
              href="/"
              className="flex items-center justify-center bg-purple-500 hover:bg-purple-600 rounded-lg p-3 text-sm text-white font-medium transition-colors"
            >
              <i className="ri-add-line mr-2"></i>
              New Reading
            </Link>
            <button className="flex items-center justify-center bg-gray-700/50 hover:bg-gray-700 rounded-lg p-3 text-sm text-white font-medium transition-colors">
              <i className="ri-download-line mr-2"></i>
              Export Data
            </button>
          </div>
        </div>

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
