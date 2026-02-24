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
      
      toast.success(`Queue updated for ${data.locationId}`, {
        duration: 2000,
        position: 'top-right'
      });
    });

    // Listen for personal queue notifications
    newSocket.on('queue-joined', (data) => {
      console.log('🎫 Joined queue:', data);
      toast.success(data.message, {
        duration: 4000,
        position: 'top-center',
        style: {
          background: '#10b981',
          color: 'white',
          fontWeight: '600'
        }
      });
    });

    newSocket.on('status-updated', (data) => {
      console.log('📢 Status updated:', data);
      
      let toastStyle = {};
      if (data.status === 'next') {
        toastStyle = { background: '#f59e0b', color: 'white' };
      } else if (data.status === 'called') {
        toastStyle = { background: '#ef4444', color: 'white' };
      }

      toast.success(data.message, {
        duration: 6000,
        position: 'top-center',
        style: {
          fontWeight: '600',
          fontSize: '16px',
          ...toastStyle
        }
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
      console.log(`📍 Joined location room: ${locationId}`);
    }
  };

  const joinQueue = (queueNumber) => {
    if (socket) {
      socket.emit('join-queue', queueNumber);
      console.log(`🎫 Joined queue room: ${queueNumber}`);
    }
  };

  const value = {
    socket,
    isConnected,
    queueUpdates,
    joinLocation,
    joinQueue
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};