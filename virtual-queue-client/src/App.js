import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { motion } from "framer-motion";
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from "./contexts/ThemeContext";
import { SocketProvider } from "./contexts/SocketContext";
import Navbar from "./components/Navbar";
import MapView from "./pages/MapView";
import CheckIn from "./pages/CheckIn";
import QueueStatus from "./pages/QueueStatus";
import LocationDetails from "./pages/LocationDetails";
import AdminDashboard from "./pages/AdminDashboard";
import NotificationSystem from "./components/NotificationSystem";
import "./App.css";

function App() {
  return (
    <ThemeProvider>
      <SocketProvider>
        <Router>
          <div className="App">
            <Navbar />
            <motion.main
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="main-content"
            >
              <Routes>
                <Route path="/" element={<MapView />} />
                <Route path="/map" element={<MapView />} />
                <Route path="/checkin/:locationId?" element={<CheckIn />} />
                <Route path="/status" element={<QueueStatus />} />
                <Route path="/location/:id" element={<LocationDetails />} />
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </motion.main>
            
            {/* Global Components */}
            <NotificationSystem />
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                },
              }}
            />
          </div>
        </Router>
      </SocketProvider>
    </ThemeProvider>
  );
}

export default App;
