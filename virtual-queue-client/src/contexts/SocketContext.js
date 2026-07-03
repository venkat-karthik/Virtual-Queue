import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [queueUpdates, setQueueUpdates] = useState({});
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Welcome to QueueMap',
      message: 'Real-time virtual queue monitoring is active across all locations.',
      type: 'info',
      time: new Date(Date.now() - 3600000),
      read: false
    }
  ]);
  const [unreadCount, setUnreadCount] = useState(1);

  const addNotification = (notif) => {
    const newNotif = {
      id: Date.now(),
      title: notif.title || 'Notification',
      message: notif.message || '',
      type: notif.type || 'info',
      time: new Date(),
      read: false
    };

    setNotifications(prev => [newNotif, ...prev.slice(0, 19)]); // Keep last 20
    setUnreadCount(prev => prev + 1);

    // Show toast
    if (notif.type === 'success') {
      toast.success(newNotif.message);
    } else if (notif.type === 'error') {
      toast.error(newNotif.message);
    } else {
      toast(newNotif.message, {
        icon: '🔔',
        style: {
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          color: '#1e293b',
          fontWeight: '500'
        }
      });
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('🔌 Connected to server');
      setIsConnected(true);
      toast.success('Connected to real-time updates!', {
        duration: 2000,
        position: 'top-right'
      });
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Disconnected from server');
      setIsConnected(false);
      toast.error('Lost connection to server', {
        duration: 3000,
        position: 'top-right'
      });
    });

    // Listen for queue updates
    newSocket.on('queue-updated', (data) => {
      console.log('📊 Queue updated:', data);
      setQueueUpdates(prev => ({
        ...prev,
        [data.locationId]: {
          queue: data.queue,
          timestamp: data.timestamp
        }
      }));
    });

    // Listen for admin broadcasts
    newSocket.on('admin-announcement', (data) => {
      addNotification({
        title: data.title || '📢 System Broadcast',
        message: data.message,
        type: data.type || 'info'
      });
    });

    // Listen for personal queue notifications
    newSocket.on('queue-joined', (data) => {
      console.log('🎫 Joined queue:', data);
      addNotification({
        title: 'Joined Queue',
        message: data.message,
        type: 'success'
      });
    });

    newSocket.on('status-updated', (data) => {
      console.log('📢 Status updated:', data);
      addNotification({
        title: `Ticket #${data.queueNumber} Update`,
        message: data.message,
        type: data.status === 'completed' ? 'success' : 'info'
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const joinLocation = (locationId) => {
    if (socket) {
      socket.emit('join-location', locationId);
    }
  };

  const joinQueue = (queueNumber) => {
    if (socket) {
      socket.emit('join-queue', queueNumber);
    }
  };

  const value = {
    socket,
    isConnected,
    queueUpdates,
    notifications,
    unreadCount,
    markAllAsRead,
    clearNotifications,
    addNotification,
    joinLocation,
    joinQueue
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};