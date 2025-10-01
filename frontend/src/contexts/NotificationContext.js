import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Bell, Vote, TrendingUp, Users, Clock } from 'lucide-react';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Notification types with icons and colors
  const notificationTypes = {
    vote: { icon: Vote, color: 'text-blue-500', bgColor: 'bg-blue-50' },
    poll_created: { icon: TrendingUp, color: 'text-green-500', bgColor: 'bg-green-50' },
    poll_ended: { icon: Clock, color: 'text-red-500', bgColor: 'bg-red-50' },
    milestone: { icon: Users, color: 'text-purple-500', bgColor: 'bg-purple-50' },
    system: { icon: Bell, color: 'text-gray-500', bgColor: 'bg-gray-50' }
  };

  // Add notification
  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      read: false,
      ...notification
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, 49)]); // Keep last 50
    setUnreadCount(prev => prev + 1);

    // Show toast notification
    const typeConfig = notificationTypes[notification.type] || notificationTypes.system;
    const Icon = typeConfig.icon;

    toast(
      <div className="flex items-center space-x-3">
        <Icon className={`w-5 h-5 ${typeConfig.color}`} />
        <div>
          <div className="font-medium text-gray-900">{notification.title}</div>
          <div className="text-sm text-gray-600">{notification.message}</div>
        </div>
      </div>,
      {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      }
    );
  };

  // Mark notification as read
  const markAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
    setUnreadCount(0);
  };

  // Clear all notifications
  const clearAll = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  // Predefined notification templates
  const notifyVoteCast = (pollTitle, optionIndex) => {
    addNotification({
      type: 'vote',
      title: 'Vote Cast Successfully!',
      message: `Your vote has been recorded for "${pollTitle}"`,
      data: { pollTitle, optionIndex }
    });
  };

  const notifyPollCreated = (pollTitle) => {
    addNotification({
      type: 'poll_created',
      title: 'Poll Created!',
      message: `"${pollTitle}" is now live and accepting votes`,
      data: { pollTitle }
    });
  };

  const notifyPollEnded = (pollTitle) => {
    addNotification({
      type: 'poll_ended',
      title: 'Poll Ended',
      message: `Voting has closed for "${pollTitle}"`,
      data: { pollTitle }
    });
  };

  const notifyMilestone = (pollTitle, voteCount) => {
    addNotification({
      type: 'milestone',
      title: 'Milestone Reached!',
      message: `"${pollTitle}" has reached ${voteCount} votes`,
      data: { pollTitle, voteCount }
    });
  };

  const notifyNewVoteOnPoll = (pollTitle, voterAddress) => {
    addNotification({
      type: 'vote',
      title: 'New Vote Received',
      message: `Someone voted on your poll "${pollTitle}"`,
      data: { pollTitle, voterAddress }
    });
  };

  // Simulate real-time updates (in a real app, this would come from WebSocket or polling)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate random notifications for demo purposes
      const demoNotifications = [
        () => notifyNewVoteOnPoll("Climate Change Action", "0x1234...5678"),
        () => notifyMilestone("Best Programming Language", 50),
        () => notifyPollEnded("Favorite Food Choice"),
      ];

      // Randomly trigger a demo notification (very low probability)
      if (Math.random() < 0.02) { // 2% chance every 10 seconds
        const randomNotification = demoNotifications[Math.floor(Math.random() * demoNotifications.length)];
        randomNotification();
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  const value = {
    notifications,
    unreadCount,
    notificationTypes,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    // Convenience methods
    notifyVoteCast,
    notifyPollCreated,
    notifyPollEnded,
    notifyMilestone,
    notifyNewVoteOnPoll
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};