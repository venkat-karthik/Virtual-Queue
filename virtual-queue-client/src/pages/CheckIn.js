import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, 
  Phone, 
  MapPin, 
  Clock, 
  Users, 
  QrCode, 
  CheckCircle,
  ArrowLeft,
  Zap
} from "lucide-react";
import { QRCodeCanvas } from 'qrcode.react';
import axios from 'axios';

// Sample location data (in real app, this would come from API)
const locationData = {
  1: { name: "Downtown Medical Center", type: "Hospital" },
  2: { name: "City Hall Services", type: "Government" },
  3: { name: "Tech Support Center", type: "Service" },
  4: { name: "Bank Branch - Main St", type: "Financial" },
  5: { name: "DMV Office", type: "Government" },
  6: { name: "Urgent Care Clinic", type: "Healthcare" }
};

export default function CheckIn() {
  const { locationId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", phone: "" });
  const [queueNumber, setQueueNumber] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    if (locationId && locationData[locationId]) {
      setCurrentLocation(locationData[locationId]);
    }
  }, [locationId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.phone.trim()) {
      setError("Please fill in all fields");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Try to call backend API
      const response = await axios.post('http://localhost:5000/api/join', {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        locationId: locationId || 'general'
      });
      
      setQueueNumber(response.data.queueNumber);
    } catch (apiError) {
      console.log("Backend unavailable, generating local queue number");
      // Fallback to local generation if backend is unavailable
      const qNum = "Q" + Date.now().toString().slice(-5) + Math.floor(Math.random() * 90 + 10);
      setQueueNumber(qNum);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setQueueNumber(null);
    setFormData({ name: "", phone: "" });
    setError("");
  };

  return (
    <div className="checkin-container">
      <div className="checkin-content">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="checkin-card"
        >
          {/* Header */}
          <div className="checkin-header">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="back-button"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={20} />
            </motion.button>
            
            <div className="header-content">
              <h1>Join Queue</h1>
              {currentLocation && (
                <div className="location-info">
                  <MapPin size={16} />
                  <span>{currentLocation.name}</span>
                  <span className="location-type">• {currentLocation.type}</span>
                </div>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!queueNumber ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4 }}
                className="form-container"
              >
                <div className="form-intro">
                  <div className="intro-icon">
                    <Users size={32} />
                  </div>
                  <h2>Quick Check-in</h2>
                  <p>Enter your details to join the queue and get your position</p>
                </div>

                <form onSubmit={handleSubmit} className="checkin-form">
                  <div className="input-group">
                    <label htmlFor="name">Full Name</label>
                    <div className="input-container">
                      <User className="input-icon" size={20} />
                      <input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="input-field"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="phone">Phone Number</label>
                    <div className="input-container">
                      <Phone className="input-icon" size={20} />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="(555) 123-4567"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="input-field"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="error-message"
                    >
                      {error}
                    </motion.div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="submit-button"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="loading-content">
                        <div className="spinner" />
                        <span>Joining Queue...</span>
                      </div>
                    ) : (
                      <div className="button-content">
                        <Zap size={20} />
                        <span>Get Queue Number</span>
                      </div>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="success-container"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="success-icon"
                >
                  <CheckCircle size={48} />
                </motion.div>

                <h2>You're in the Queue!</h2>
                <p>Your queue number has been generated</p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="queue-number-display"
                >
                  <div className="queue-number">
                    {queueNumber}
                  </div>
                  <div className="queue-details">
                    <div className="detail-item">
                      <User size={16} />
                      <span>{formData.name}</span>
                    </div>
                    <div className="detail-item">
                      <Phone size={16} />
                      <span>{formData.phone}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={16} />
                      <span>Estimated wait: 15-20 min</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="qr-code-container"
                >
                  <div className="qr-code-header">
                    <QrCode size={20} />
                    <span>Scan to save your queue number</span>
                  </div>
                  <div className="qr-code-wrapper">
                    <QRCodeCanvas 
                      value={`Queue: ${queueNumber} | Name: ${formData.name} | Phone: ${formData.phone}`}
                      size={180}
                      level="M"
                      includeMargin={true}
                    />
                  </div>
                </motion.div>

                <div className="action-buttons">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-secondary"
                    onClick={handleReset}
                  >
                    Join Another Queue
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary"
                    onClick={() => navigate('/status')}
                  >
                    View Queue Status
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <style jsx>{`
        .checkin-container {
          min-height: calc(100vh - 80px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: linear-gradient(135deg, #8b5a3c 0%, #059669 50%, #0ea5e9 100%);
        }

        .checkin-content {
          width: 100%;
          max-width: 500px;
        }

        .checkin-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .checkin-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 32px;
        }

        .back-button {
          background: rgba(59, 130, 246, 0.1);
          border: none;
          border-radius: 12px;
          padding: 12px;
          color: #3b82f6;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .back-button:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .header-content h1 {
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .location-info {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #64748b;
          font-size: 14px;
        }

        .location-type {
          color: #94a3b8;
        }

        .form-intro {
          text-align: center;
          margin-bottom: 32px;
        }

        .intro-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #0ea5e9 0%, #1e40af 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          color: white;
        }

        .form-intro h2 {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .form-intro p {
          color: #64748b;
          font-size: 16px;
          margin: 0;
        }

        .checkin-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .input-group label {
          font-weight: 600;
          color: #374151;
          font-size: 14px;
        }

        .input-container {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
        }

        .input-field {
          width: 100%;
          padding: 16px 16px 16px 48px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 16px;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.9);
        }

        .input-field:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .input-field:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .error-message {
          background: rgba(239, 68, 68, 0.1);
          color: #dc2626;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .submit-button {
          background: linear-gradient(135deg, #0ea5e9 0%, #1e40af 100%);
          border: none;
          border-radius: 12px;
          padding: 16px 24px;
          color: white;
          font-weight: 600;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
        }

        .submit-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .loading-content,
        .button-content {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .success-container {
          text-align: center;
        }

        .success-icon {
          width: 96px;
          height: 96px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          color: white;
        }

        .success-container h2 {
          font-size: 24px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .success-container p {
          color: #64748b;
          font-size: 16px;
          margin: 0 0 32px 0;
        }

        .queue-number-display {
          background: rgba(59, 130, 246, 0.05);
          border: 2px solid rgba(59, 130, 246, 0.1);
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 32px;
        }

        .queue-number {
          font-size: 48px;
          font-weight: 700;
          color: #1e40af;
          margin-bottom: 16px;
          text-align: center;
        }

        .queue-details {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #374151;
          font-size: 14px;
        }

        .qr-code-container {
          background: rgba(255, 255, 255, 0.8);
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 32px;
        }

        .qr-code-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 16px;
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }

        .qr-code-wrapper {
          display: flex;
          justify-content: center;
        }

        .action-buttons {
          display: flex;
          gap: 16px;
        }

        .action-buttons button {
          flex: 1;
        }

        @media (max-width: 768px) {
          .checkin-container {
            padding: 16px;
          }

          .checkin-card {
            padding: 24px;
          }

          .checkin-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .action-buttons {
            flex-direction: column;
          }

          .queue-number {
            font-size: 36px;
          }
        }
      `}</style>
    </div>
  );
}
