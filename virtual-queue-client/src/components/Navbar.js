import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Users, Settings, Menu, X, Moon, Sun, Bell, CheckCircle2, Trash2 } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useSocket } from "../contexts/SocketContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const { toggleTheme, isDark } = useTheme();
  const { isConnected, notifications = [], unreadCount = 0, markAllAsRead, clearNotifications } = useSocket();

  const navItems = [
    { path: "/", label: "Map View", icon: MapPin },
    { path: "/status", label: "Live Tracker", icon: Users },
    { path: "/admin", label: "Admin Simulator", icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  const formatTimeAgo = (time) => {
    if (!time) return "Just now";
    const diff = Math.floor((new Date() - new Date(time)) / 60000);
    if (diff < 1) return "Just now";
    if (diff < 60) return `${diff}m ago`;
    return `${Math.floor(diff / 60)}h ago`;
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="navbar"
      >
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="brand-content"
            >
              <div className="brand-icon-wrapper">
                <MapPin className="brand-icon" />
              </div>
              <span className="brand-text">QueueMap</span>
              <AnimatePresence>
                {isConnected && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="connection-indicator"
                  >
                    <div className="pulse-dot" />
                    <span>Live Sync</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <div className="navbar-menu desktop-menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link ${isActive(item.path) ? "active" : ""}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="nav-item"
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {isActive(item.path) && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="active-indicator"
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}

            {/* Notification Bell */}
            <div className="notification-wrapper">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="action-icon-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications && unreadCount > 0) {
                    markAllAsRead();
                  }
                }}
                title="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="notification-badge">{unreadCount}</span>
                )}
              </motion.button>

              {/* Notification Tray Popup */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="notification-dropdown"
                  >
                    <div className="notif-header">
                      <h3>Notifications</h3>
                      <div className="notif-actions">
                        {notifications.length > 0 && (
                          <button onClick={clearNotifications} title="Clear all" className="clear-btn">
                            <Trash2 size={14} /> Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="notif-list">
                      {notifications.length === 0 ? (
                        <div className="empty-notif">
                          <CheckCircle2 size={32} color="#94a3b8" />
                          <p>You're all caught up!</p>
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className={`notif-item ${n.read ? 'read' : 'unread'}`}>
                            <div className="notif-title">
                              <strong>{n.title}</strong>
                              <span>{formatTimeAgo(n.time)}</span>
                            </div>
                            <p className="notif-msg">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Enhanced Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="theme-toggle"
              onClick={toggleTheme}
              title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isDark ? 180 : 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="theme-icon"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </motion.div>
              <span className="theme-label">
                {isDark ? 'Light' : 'Dark'}
              </span>
            </motion.button>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="mobile-menu-btn"
            onClick={() => setIsOpen(!isOpen)}
          >
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.div>
          </motion.button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="mobile-menu"
            >
              <div className="mobile-menu-content">
                {navItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.path}
                      initial={{ x: -50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        to={item.path}
                        className={`mobile-nav-link ${isActive(item.path) ? "active" : ""}`}
                        onClick={() => setIsOpen(false)}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                        {isActive(item.path) && <div className="mobile-active-dot" />}
                      </Link>
                    </motion.div>
                  );
                })}

                <button
                  className="mobile-theme-toggle"
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setIsOpen(false);
                  }}
                >
                  <Bell size={18} />
                  <span>Notifications ({unreadCount})</span>
                </button>
                
                <motion.button
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: navItems.length * 0.1 }}
                  className="mobile-theme-toggle"
                  onClick={() => {
                    toggleTheme();
                    setIsOpen(false);
                  }}
                >
                  <motion.div
                    animate={{ rotate: isDark ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                  </motion.div>
                  <span>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <style jsx>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: var(--glass-bg);
          backdrop-filter: blur(30px);
          -webkit-backdrop-filter: blur(30px);
          border-bottom: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
          transition: all var(--transition-normal);
        }

        .navbar-container {
          max-width: 1300px;
          margin: 0 auto;
          padding: 0 24px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .navbar-brand {
          text-decoration: none;
          color: inherit;
        }

        .brand-content {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .brand-icon-wrapper {
          width: 42px;
          height: 42px;
          background: var(--gradient-secondary);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-md);
        }

        .brand-icon {
          color: white;
        }

        .brand-text {
          font-size: 26px;
          font-weight: 800;
          background: var(--gradient-secondary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.5px;
        }

        .connection-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--gradient-accent);
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          box-shadow: var(--shadow-sm);
        }

        .pulse-dot {
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .desktop-menu {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .nav-link {
          text-decoration: none;
          color: var(--gray-600);
          transition: all var(--transition-normal);
          border-radius: 16px;
          position: relative;
        }

        .nav-link.active {
          color: var(--primary);
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 16px;
          transition: all var(--transition-normal);
          position: relative;
          font-weight: 500;
        }

        .nav-link:hover .nav-item {
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
          transform: translateY(-1px);
        }

        .nav-link.active .nav-item {
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary);
          font-weight: 600;
        }

        .active-indicator {
          position: absolute;
          bottom: -2px;
          left: 50%;
          transform: translateX(-50%);
          width: 24px;
          height: 3px;
          background: var(--primary);
          border-radius: 2px;
        }

        .notification-wrapper {
          position: relative;
        }

        .action-icon-btn {
          background: rgba(99, 102, 241, 0.1);
          border: none;
          border-radius: 16px;
          padding: 12px;
          color: var(--primary);
          cursor: pointer;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .action-icon-btn:hover {
          background: rgba(99, 102, 241, 0.2);
          transform: translateY(-1px);
        }

        .notification-badge {
          position: absolute;
          top: 4px;
          right: 4px;
          background: #ef4444;
          color: white;
          font-size: 10px;
          font-weight: bold;
          border-radius: 10px;
          padding: 2px 6px;
          min-width: 18px;
          text-align: center;
        }

        .notification-dropdown {
          position: absolute;
          top: 52px;
          right: 0;
          width: 340px;
          background: var(--white);
          border-radius: 18px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.15);
          border: 1px solid var(--gray-200);
          overflow: hidden;
          z-index: 1050;
        }

        .notif-header {
          padding: 14px 18px;
          background: var(--gray-50);
          border-bottom: 1px solid var(--gray-200);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .notif-header h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: var(--gray-800);
        }

        .clear-btn {
          background: none;
          border: none;
          color: #ef4444;
          font-size: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .notif-list {
          max-height: 320px;
          overflow-y: auto;
        }

        .empty-notif {
          padding: 36px 20px;
          text-align: center;
          color: var(--gray-500);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .empty-notif p {
          margin: 0;
          font-size: 14px;
        }

        .notif-item {
          padding: 14px 18px;
          border-bottom: 1px solid var(--gray-100);
          transition: background 0.2s;
        }

        .notif-item:last-child {
          border-bottom: none;
        }

        .notif-item.unread {
          background: rgba(99, 102, 241, 0.05);
        }

        .notif-title {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          color: var(--gray-800);
          margin-bottom: 4px;
        }

        .notif-title span {
          font-size: 11px;
          color: var(--gray-400);
          font-weight: normal;
        }

        .notif-msg {
          margin: 0;
          font-size: 12px;
          color: var(--gray-600);
          line-height: 1.4;
        }

        .theme-toggle {
          background: rgba(99, 102, 241, 0.1);
          border: none;
          border-radius: 16px;
          padding: 10px 16px;
          color: var(--primary);
          cursor: pointer;
          transition: all var(--transition-normal);
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
          font-size: 14px;
        }

        .theme-toggle:hover {
          background: rgba(99, 102, 241, 0.2);
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .theme-icon {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .theme-label {
          font-size: 13px;
        }

        .mobile-menu-btn {
          display: none;
          background: rgba(99, 102, 241, 0.1);
          border: none;
          color: var(--primary);
          cursor: pointer;
          padding: 12px;
          border-radius: 12px;
          transition: all var(--transition-normal);
        }

        .mobile-menu-btn:hover {
          background: rgba(99, 102, 241, 0.2);
          transform: scale(1.05);
        }

        .mobile-menu {
          overflow: hidden;
          background: var(--glass-bg);
          backdrop-filter: blur(30px);
          -webkit-backdrop-filter: blur(30px);
          border-top: 1px solid var(--glass-border);
        }

        .mobile-menu-content {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .mobile-nav-link,
        .mobile-theme-toggle {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          border-radius: 16px;
          text-decoration: none;
          color: var(--gray-600);
          transition: all var(--transition-normal);
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          font-weight: 500;
          position: relative;
        }

        .mobile-nav-link:hover,
        .mobile-nav-link.active,
        .mobile-theme-toggle:hover {
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
          transform: translateX(4px);
        }

        .mobile-nav-link.active {
          font-weight: 600;
        }

        .mobile-active-dot {
          position: absolute;
          right: 20px;
          width: 8px;
          height: 8px;
          background: var(--primary);
          border-radius: 50%;
        }

        @media (max-width: 768px) {
          .desktop-menu {
            display: none;
          }

          .mobile-menu-btn {
            display: block;
          }

          .navbar-container {
            height: 70px;
            padding: 0 20px;
          }

          .brand-text {
            font-size: 22px;
          }

          .connection-indicator {
            display: none;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;