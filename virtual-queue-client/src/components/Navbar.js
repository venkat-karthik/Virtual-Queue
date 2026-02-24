import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Users, Search, Menu, X, Moon, Sun, Settings } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useSocket } from "../contexts/SocketContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme, isDark } = useTheme();
  const { isConnected } = useSocket();

  const navItems = [
    { path: "/", label: "Map", icon: MapPin },
    { path: "/status", label: "Queue Status", icon: Users },
    { path: "/admin", label: "Admin", icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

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
                    <span>Live</span>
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
          max-width: 1200px;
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
          width: 40px;
          height: 40px;
          background: var(--gradient-secondary);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-md);
        }

        .brand-icon {
          color: white;
        }

        .brand-text {
          font-size: 28px;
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
          gap: 8px;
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
          padding: 12px 20px;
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
          width: 20px;
          height: 3px;
          background: var(--primary);
          border-radius: 2px;
        }

        .theme-toggle {
          background: rgba(99, 102, 241, 0.1);
          border: none;
          border-radius: 16px;
          padding: 12px 16px;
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
            font-size: 24px;
          }

          .brand-icon-wrapper {
            width: 36px;
            height: 36px;
          }

          .connection-indicator {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .navbar-container {
            padding: 0 16px;
          }

          .brand-text {
            font-size: 20px;
          }

          .brand-icon-wrapper {
            width: 32px;
            height: 32px;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;