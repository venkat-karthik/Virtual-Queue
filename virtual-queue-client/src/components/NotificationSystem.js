import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, AlertCircle, Megaphone } from 'lucide-react';
import { useSocket } from '../contexts/SocketContext';

const NotificationSystem = () => {
  const [activeAlerts, setActiveAlerts] = useState([]);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleBroadcast = (data) => {
      const alertId = Date.now();
      const newAlert = {
        id: alertId,
        title: data.title || 'System Alert',
        message: data.message,
        type: data.type || 'info'
      };

      setActiveAlerts(prev => [...prev, newAlert]);

      // Auto dismiss after 8 seconds
      setTimeout(() => {
        setActiveAlerts(prev => prev.filter(a => a.id !== alertId));
      }, 8000);
    };

    socket.on('admin-announcement', handleBroadcast);

    return () => {
      socket.off('admin-announcement', handleBroadcast);
    };
  }, [socket]);

  const removeAlert = (id) => {
    setActiveAlerts(prev => prev.filter(a => a.id !== id));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <Check size={20} />;
      case 'error': return <AlertCircle size={20} />;
      case 'warning': return <AlertCircle size={20} />;
      default: return <Megaphone size={20} />;
    }
  };

  return (
    <div className="floating-alert-container">
      <AnimatePresence>
        {activeAlerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={`floating-alert ${alert.type}`}
          >
            <div className="alert-icon">
              {getIcon(alert.type)}
            </div>
            <div className="alert-content">
              <h4>{alert.title}</h4>
              <p>{alert.message}</p>
            </div>
            <button
              className="alert-close"
              onClick={() => removeAlert(alert.id)}
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      <style jsx>{`
        .floating-alert-container {
          position: fixed;
          top: 94px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 1100;
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 90%;
          max-width: 520px;
          pointer-events: none;
        }

        .floating-alert {
          pointer-events: auto;
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 16px 20px;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(20px);
          border-radius: 18px;
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.18);
          border: 1px solid rgba(99, 102, 241, 0.25);
          border-left: 5px solid #6366f1;
        }

        .floating-alert.success { border-left-color: #10b981; }
        .floating-alert.error { border-left-color: #ef4444; }
        .floating-alert.warning { border-left-color: #f59e0b; }

        .alert-icon {
          color: #6366f1;
          padding: 8px;
          background: rgba(99, 102, 241, 0.1);
          border-radius: 12px;
        }

        .floating-alert.success .alert-icon { color: #10b981; background: rgba(16, 185, 129, 0.1); }
        .floating-alert.error .alert-icon { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
        .floating-alert.warning .alert-icon { color: #f59e0b; background: rgba(245, 158, 11, 0.1); }

        .alert-content {
          flex: 1;
        }

        .alert-content h4 {
          margin: 0 0 4px 0;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
        }

        .alert-content p {
          margin: 0;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.4;
        }

        .alert-close {
          background: rgba(148, 163, 184, 0.1);
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 6px;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .alert-close:hover {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }
      `}</style>
    </div>
  );
};

export default NotificationSystem;