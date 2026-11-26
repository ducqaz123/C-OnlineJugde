import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';

export interface Notification {
  id: string;
  userId: string;
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markAsRead: (notificationId: string) => void;
  getUserNotifications: (userId: string) => Notification[];
  getUnreadCount: (userId: string) => number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  }, []);

  const getUserNotifications = useCallback((userId: string) => {
    return notifications.filter(notif => notif.userId === userId);
  }, [notifications]);

  const getUnreadCount = useCallback((userId: string) => {
    return notifications.filter(notif => notif.userId === userId && !notif.read).length;
  }, [notifications]);

  const value = useMemo(() => ({
    notifications,
    addNotification,
    markAsRead,
    getUserNotifications,
    getUnreadCount,
  }), [notifications, addNotification, markAsRead, getUserNotifications, getUnreadCount]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
}
