'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserData, UserProfile, onNotificationsUpdate, markAllNotificationsAsRead as markAllNotificationsReadFirestore, Notification as DBNotification } from '@/services/user';
import { calculateLifePathNumber, calculatePsychicNumber } from '@/lib/numerology';
import { format } from 'date-fns';

type LocalNotification = {
  id: string;
  type: DBNotification['type'] | 'daily' | 'insight' | 'derived';
  title: string;
  message: string;
  time: string;
  date: string;
  read?: boolean;
  icon?: string;
  color?: string;
  link?: string;
};

export default function NotificationsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [serverNotifications, setServerNotifications] = useState<DBNotification[]>([]);
  const [localNotifications, setLocalNotifications] = useState<LocalNotification[]>([]);
  const [selectedFilter, setSelectedFilter] = useState('all');

  // compute unread count combining both lists
  const unreadCount = useMemo(() => {
    return [
      ...serverNotifications.map(n => ({ ...n, read: !!n.read })),
      ...localNotifications
    ].filter(n => !n.read).length;
  }, [serverNotifications, localNotifications]);

  useEffect(() => {
    // Listen for auth changes and load user profile if available
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const profile = await getUserData(currentUser.uid);
        if (profile) {
          setUserData(profile);
        } else {
          // If profile missing, we still proceed but without userData
          setUserData(null);
        }
      } else {
        // No signed-in user; try to load guest profile saved in localStorage (if any)
        const guest = localStorage.getItem('guestProfile');
        if (guest) {
          try {
            setUserData(JSON.parse(guest));
          } catch {
            setUserData(null);
          }
        } else {
          setUserData(null);
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    // Subscribe to Firestore notifications for logged-in user
    if (!user) {
      setServerNotifications([]);
      return;
    }

    const unsubscribe = onNotificationsUpdate(
      user.uid,
      (notifications) => {
        setServerNotifications(notifications);
      },
      (err) => {
        console.warn('Notifications listener error:', err);
        setServerNotifications([]);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const buildDerivedNotifications = (prediction: any | null, analysis: { lifePathNumber: number; psychicNumber: number } | null) => {
    const now = new Date();
    const time = format(now, 'h:mm a');
    const date = format(now, 'yyyy-MM-dd');

    const derived: LocalNotification[] = [];

    if (prediction) {
      derived.push({
        id: `derived-daily-${date}`,
        type: 'daily',
        title: 'Today\'s Numerology Reading',
        message: prediction.predictionText || 'Your daily prediction is ready. Tap to view full reading.',
        time,
        date: 'Today',
        read: false,
        icon: 'ri-calendar-line',
        color: 'bg-indigo-500',
        link: '/PredictionResult'
      });
    }

    if (analysis) {
      derived.push({
        id: `derived-insight-${date}`,
        type: 'insight',
        title: 'Detailed Analysis Ready',
        message: `Life Path ${analysis.lifePathNumber} • Psychic ${analysis.psychicNumber}. View your full detailed analysis.`,
        time,
        date: 'Today',
        read: false,
        icon: 'ri-lightbulb-line',
        color: 'bg-blue-500',
        link: '/DetailedAnalysis'
      });
    }

    return derived;
  };

  useEffect(() => {
    // Load prediction from localStorage (same key pattern used in PredictionResult/DetailedAnalysis)
    const loadPredictionAndBuild = () => {
      const uidKey = user ? user.uid : 'guest';
      const storageKey = `dailyPrediction_${uidKey}`;
      const lastDateKey = `lastPredictionDate_${uidKey}`;
      const lastPredictionDate = localStorage.getItem(lastDateKey);
      const stored = localStorage.getItem(storageKey);
      let prediction = null;
      if (stored && lastPredictionDate === new Date().toDateString()) {
        try {
          prediction = JSON.parse(stored);
        } catch {
          prediction = null;
        }
      } else if (stored) {
        try {
          prediction = JSON.parse(stored);
        } catch {
          prediction = null;
        }
      }

      // Build analysis from userData (if present) to show in derived notification
      let analysis = null;
      if (userData) {
        try {
          const lifePathNumber = calculateLifePathNumber(userData.dateOfBirth);
          const psychicNumber = calculatePsychicNumber(userData.dateOfBirth);
          analysis = { lifePathNumber, psychicNumber };
        } catch {
          analysis = null;
        }
      }

      const derived = buildDerivedNotifications(prediction, analysis);
      setLocalNotifications(derived);
    };

    loadPredictionAndBuild();

    // Also rebuild whenever user or userData changes
  }, [user, userData]);

  const filteredNotifications = useMemo(() => {
    const combined: LocalNotification[] = [
      ...serverNotifications.map(n => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        time: n.createdAt && n.createdAt.toDate ? format(n.createdAt.toDate(), 'h:mm a') : '',
        date: n.createdAt && n.createdAt.toDate ? format(n.createdAt.toDate(), 'yyyy-MM-dd') : '',
        read: !!n.read,
        icon: n.icon || 'ri-notification-line',
        color: n.color || 'bg-gray-500',
        link: n.link
      })),
      ...localNotifications
    ];

    if (selectedFilter === 'unread') return combined.filter(n => !n.read);
    if (selectedFilter === 'daily') return combined.filter(n => n.type === 'daily');
    if (selectedFilter === 'insights') return combined.filter(n => n.type === 'insight' || n.type === 'tip' || n.type === 'derived');
    return combined;
  }, [serverNotifications, localNotifications, selectedFilter]);

  const markAllAsRead = async () => {
    if (user) {
      try {
        await markAllNotificationsReadFirestore(user.uid);
      } catch (err) {
        console.warn('Failed to mark notifications as read in Firestore:', err);
      }
    }
    // mark local derived notifications as read locally
    setLocalNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50">
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/" className="w-10 h-10 flex items-center justify-center bg-gray-800 rounded-full">
            <i className="ri-arrow-left-line text-white text-lg"></i>
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-bold text-white">Notifications</h1>
            {unreadCount > 0 && (
              <div className="text-xs text-gray-400">{unreadCount} unread</div>
            )}
          </div>
          <button
            onClick={markAllAsRead}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
          >
            Mark all read
          </button>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Filter Tabs */}
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-2xl p-2 mb-4 border border-gray-700/50">
          <div className="grid grid-cols-4 gap-1">
            {[
              { key: 'all', label: 'All', count: serverNotifications.length + localNotifications.length },
              { key: 'unread', label: 'Unread', count: unreadCount },
              { key: 'daily', label: 'Daily', count: (serverNotifications.filter(n => n.type === 'daily').length + localNotifications.filter(n => n.type === 'daily').length) },
              { key: 'insights', label: 'Insights', count: (serverNotifications.filter(n => n.type === 'insight' || n.type === 'tip').length + localNotifications.filter(n => n.type === 'insight' || n.type === 'tip' || n.type === 'derived').length) }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setSelectedFilter(filter.key)}
                className={`px-2 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedFilter === filter.key
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <div>{filter.label}</div>
                <div className="text-xs opacity-75">{filter.count}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50 transition-all hover:bg-gray-700/50 ${
                  !notification.read ? 'border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-10 h-10 ${notification.color || 'bg-gray-600'} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <i className={`${notification.icon || 'ri-notification-line'} text-white text-lg`}></i>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className={`text-sm font-semibold ${notification.read ? 'text-gray-300' : 'text-white'}`}>
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 ml-2 mt-1"></div>
                      )}
                    </div>

                    <p className={`text-sm ${notification.read ? 'text-gray-400' : 'text-gray-300'} leading-relaxed mb-2`}>
                      {notification.message}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        {notification.date} • {notification.time}
                      </div>

                      {notification.link ? (
                        <Link href={notification.link} className="text-blue-400 hover:text-blue-300 text-xs font-medium">
                          Open
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-notification-off-line text-gray-500 text-2xl"></i>
              </div>
              <h3 className="text-white font-medium mb-2">No notifications</h3>
              <p className="text-gray-400 text-sm">You're all caught up! Check back later for updates.</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        {filteredNotifications.length > 0 && (
          <div className="mt-6 bg-gray-800/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-700/50">
            <h3 className="text-white font-semibold mb-3 text-sm">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/profile"
                className="flex items-center justify-center bg-gray-700/50 hover:bg-gray-700 rounded-lg p-3 text-sm text-white transition-colors"
              >
                <i className="ri-settings-line mr-2"></i>
                Settings
              </Link>
              <button
                onClick={markAllAsRead}
                className="flex items-center justify-center bg-gray-700/50 hover:bg-gray-700 rounded-lg p-3 text-sm text-white transition-colors"
              >
                <i className="ri-delete-bin-line mr-2"></i>
                Mark all read
              </button>
            </div>
          </div>
        )}

        {/* Notification Settings Tip */}
        <div className="mt-4 bg-blue-500/10 backdrop-blur-sm rounded-2xl p-4 border border-blue-500/30">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-information-line text-white text-sm"></i>
            </div>
            <div>
              <h4 className="text-blue-300 font-medium text-sm mb-1">Customize Your Notifications</h4>
              <p className="text-blue-200/80 text-xs leading-relaxed mb-2">
                Control what notifications you receive and when you get them in your profile settings.
              </p>
              <Link
                href="/profile"
                className="text-blue-400 hover:text-blue-300 text-xs font-medium"
              >
                Manage Settings →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
