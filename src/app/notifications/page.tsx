
'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function NotificationsPage() {
  const [notifications] = useState([
    {
      id: 1,
      type: 'daily',
      title: 'Daily Numerology Update',
      message: 'Your daily prediction is ready! Today is a great day for creativity.',
      time: '9:00 AM',
      date: 'Today',
      read: false,
      icon: 'ri-magic-line',
      color: 'bg-purple-500'
    },
    {
      id: 2,
      type: 'insight',
      title: 'Weekly Insight Available',
      message: 'Discover what the numbers reveal about your upcoming week.',
      time: '8:00 AM',
      date: 'Today',
      read: false,
      icon: 'ri-lightbulb-line',
      color: 'bg-blue-500'
    },
    {
      id: 3,
      type: 'reminder',
      title: 'Lucky Numbers Reminder',
      message: 'Don\'t forget to use your lucky numbers: 3, 7, 9 today!',
      time: '6:30 PM',
      date: 'Yesterday',
      read: true,
      icon: 'ri-hashtag',
      color: 'bg-green-500'
    },
    {
      id: 4,
      type: 'achievement',
      title: 'Reading Milestone',
      message: 'Congratulations! You\'ve completed 7 days of numerology readings.',
      time: '2:15 PM',
      date: 'Yesterday',
      read: true,
      icon: 'ri-trophy-line',
      color: 'bg-yellow-500'
    },
    {
      id: 5,
      type: 'tip',
      title: 'Numerology Tip',
      message: 'Life Path 3: Express your creativity today through art or communication.',
      time: '10:00 AM',
      date: '2 days ago',
      read: true,
      icon: 'ri-information-line',
      color: 'bg-indigo-500'
    },
    {
      id: 6,
      type: 'update',
      title: 'App Update Available',
      message: 'New features added: Compatibility calculator and monthly forecasts.',
      time: '5:45 PM',
      date: '3 days ago',
      read: true,
      icon: 'ri-download-line',
      color: 'bg-teal-500'
    }
  ]);

  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredNotifications = notifications.filter(notification => {
    if (selectedFilter === 'unread') return !notification.read;
    if (selectedFilter === 'daily') return notification.type === 'daily';
    if (selectedFilter === 'insights') return notification.type === 'insight' || notification.type === 'tip';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    // In a real app, this would update the backend
    console.log('Marking all notifications as read');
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
              { key: 'all', label: 'All', count: notifications.length },
              { key: 'unread', label: 'Unread', count: unreadCount },
              { key: 'daily', label: 'Daily', count: notifications.filter(n => n.type === 'daily').length },
              { key: 'insights', label: 'Insights', count: notifications.filter(n => n.type === 'insight' || n.type === 'tip').length }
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
                  <div className={`w-10 h-10 ${notification.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <i className={`${notification.icon} text-white text-lg`}></i>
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
                      
                      {notification.type === 'daily' && (
                        <button className="text-purple-400 hover:text-purple-300 text-xs font-medium">
                          View Reading
                        </button>
                      )}
                      
                      {notification.type === 'insight' && (
                        <button className="text-blue-400 hover:text-blue-300 text-xs font-medium">
                          Read More
                        </button>
                      )}
                      
                      {notification.type === 'update' && (
                        <button className="text-teal-400 hover:text-teal-300 text-xs font-medium">
                          Update Now
                        </button>
                      )}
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
              <button className="flex items-center justify-center bg-gray-700/50 hover:bg-gray-700 rounded-lg p-3 text-sm text-white transition-colors">
                <i className="ri-delete-bin-line mr-2"></i>
                Clear All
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
