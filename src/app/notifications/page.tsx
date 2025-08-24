
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { Notification, onNotificationsUpdate, markAllNotificationsAsRead, markNotificationAsRead } from '@/services/user';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

const NOTIFICATION_META = {
    daily: { icon: 'ri-magic-line', color: 'bg-purple-500' },
    insight: { icon: 'ri-lightbulb-line', color: 'bg-blue-500' },
    reminder: { icon: 'ri-hashtag', color: 'bg-green-500' },
    achievement: { icon: 'ri-trophy-line', color: 'bg-yellow-500' },
    tip: { icon: 'ri-information-line', color: 'bg-indigo-500' },
    update: { icon: 'ri-download-line', color: 'bg-teal-500' },
    general: { icon: 'ri-notification-3-line', color: 'bg-gray-500' },
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    if (user) {
      setLoading(true);
      const unsubscribe = onNotificationsUpdate(user.uid, (newNotifications) => {
        setNotifications(newNotifications);
        setLoading(false);
      });

      return () => unsubscribe();
    } else if (!loading) {
      // If auth finished loading and there's no user, redirect
      router.push('/');
    }
  }, [user, loading, router]);
  
  const filteredNotifications = notifications.filter(notification => {
    if (selectedFilter === 'unread') return !notification.read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const allCount = notifications.length;

  const handleMarkAllAsRead = async () => {
    if (user) {
      await markAllNotificationsAsRead(user.uid);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read && user) {
        await markNotificationAsRead(user.uid, notification.id);
    }
    if (notification.link) {
        router.push(notification.link);
    }
  };
  
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    try {
      const date = timestamp.toDate();
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (error) {
      return 'Recently';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
            <h1 className="text-lg font-bold text-foreground">Notifications</h1>
            {unreadCount > 0 && (
              <div className="text-xs text-muted-foreground">{unreadCount} unread</div>
            )}
          </div>
          <button 
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
            className="text-primary hover:opacity-80 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Mark all read
          </button>
        </div>
      </div>

      <div className="px-4 pb-6">
        {/* Filter Tabs */}
        <div className="bg-card backdrop-blur-sm rounded-2xl p-2 my-4 border border-border">
          <div className="grid grid-cols-2 gap-1">
            {[
              { key: 'all', label: 'All', count: allCount },
              { key: 'unread', label: 'Unread', count: unreadCount },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setSelectedFilter(filter.key)}
                className={`px-2 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedFilter === filter.key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <div>{filter.label} ({filter.count})</div>
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => {
              const meta = NOTIFICATION_META[notification.type] || NOTIFICATION_META.general;
              return (
              <div 
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={cn(
                    'bg-card backdrop-blur-sm rounded-2xl p-3 border border-border transition-all hover:bg-muted/50 cursor-pointer',
                    !notification.read && 'border-l-4 border-l-primary'
                )}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${meta.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <i className={`${meta.icon} text-white text-base`}></i>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h3 className={cn('text-sm font-semibold', notification.read ? 'text-muted-foreground' : 'text-foreground')}>
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 ml-2 mt-1"></div>
                      )}
                    </div>
                    
                    <p className={cn('text-sm leading-snug mb-2', notification.read ? 'text-muted-foreground/80' : 'text-foreground/80')}>
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-muted-foreground/80">
                        {formatTimestamp(notification.createdAt)}
                      </div>
                      
                      {notification.link && (
                        <span className="text-primary hover:text-primary/80 text-xs font-medium">
                          View Details →
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )})
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-notification-off-line text-muted-foreground text-2xl"></i>
              </div>
              <h3 className="text-foreground font-medium mb-2">No notifications</h3>
              <p className="text-muted-foreground text-sm">You're all caught up! Check back later for updates.</p>
            </div>
          )}
        </div>

        {/* Notification Settings Tip */}
        <div className="mt-6 bg-blue-500/10 backdrop-blur-sm rounded-2xl p-4 border border-blue-500/30">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-information-line text-white text-sm"></i>
            </div>
            <div>
              <h4 className="text-blue-300 font-medium text-sm mb-1">Customize Your Notifications</h4>
              <p className="text-blue-200/80 text-xs leading-relaxed mb-2">
                Control what notifications you receive and when you get them in your profile settings.
              </p>
              <button 
                onClick={() => router.push('/profile')}
                className="text-blue-400 hover:text-blue-300 text-xs font-medium"
              >
                Manage Settings →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
