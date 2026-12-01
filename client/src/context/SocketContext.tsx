import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { tokenStore } from '../lib/api';
import type { NotificationItem } from '../lib/types';

type SocketContextValue = {
  unread: number;
  setUnread: (value: number) => void;
  liveNotification: NotificationItem | null;
};

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [unread, setUnread] = useState(0);
  const [liveNotification, setLiveNotification] = useState<NotificationItem | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user || !tokenStore.get()) return;
    const url = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const socket = io(url, {
      auth: { token: tokenStore.get() },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('notification:count', (count: number) => setUnread(count));
    socket.on('notification', (notification: NotificationItem) => {
      setLiveNotification(notification);
      setUnread((count) => count + 1);
      const name = notification.actor?.fullName || 'Someone';
      const messages: Record<string, string> = {
        follow: `${name} started following you`,
        like: `${name} liked your post`,
        comment: `${name} commented on your post`,
        reply: `${name} replied to your comment`,
        mention: `${name} mentioned you`,
      };
      toast(messages[notification.type] || 'You have a new notification', 'info');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, toast]);

  const value = useMemo(() => ({ unread, setUnread, liveNotification }), [unread, liveNotification]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used inside SocketProvider');
  return context;
}
