import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
  Filter
} from "lucide-react";
import axios from 'axios';

const QueueStatus = () => {
  const [queueData, setQueueData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Sample queue data (fallback when backend is unavailable)
  const sampleQueueData = [
    {
      id: 1,
      queueNumber: "Q12345",
      name: "John Doe",
      phone: "555-0123",
      location: "Downtown Medical Center",
      position: 3,
      estimatedWait: "15-20 min",
      status: "waiting",
      joinTime: new Date(Date.now() - 900000), // 15 minutes ago
      trend: "down"
    },
    {
      id: 2,
      queueNumber: "Q12346",
      name: "Jane Smith",
      phone: "555-0124",
      location: "City Hall Services",
      position: 8,
      estimatedWait: "35-45 min",
      status: "waiting",
      joinTime: new Date(Date.now() - 1800000), // 30 minutes ago
      trend: "up"
    },
    {
      id: 3,
      queueNumber: "Q12347",
      name: "Mike Johnson",
      phone: "555-0125",
      location: "Tech Support Center",
      position: 1,
      estimatedWait: "5-10 min",
      status: "next",
      joinTime: new Date(Date.now() - 2700000), // 45 minutes ago
      trend: "down"
    },
    {
      id: 4,
      queueNumber: "Q12348",
      name: "Sarah Wilson",
      phone: "555-0126",
      location: "Bank Branch - Main St",
      position: 12,
      estimatedWait: "50-60 min",
      status: "waiting",
      joinTime: new Date(Date.now() - 600000), // 10 minutes ago
      trend: "stable"
    }
  ];

  const fetchQueueData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/queue');
      // Transform backend data to match our format
      const transformedData = response.data.map((item, index) => ({
        id: item._id || index,
        queueNumber: item.queueNumber,
        name: item.name,
        phone: item.phone,
        location: "General Queue", // Backend doesn't have location yet
        position: index + 1,
        estimatedWait: `${(index + 1) * 5}-${(index + 1) * 5 + 10} min`,
        status: index === 0 ? "next" : "waiting",
        joinTime: new Date(item.time),
        trend: Math.random() > 0.5 ? "down" : "up"
      }));
      setQueueData(transformedData);
    } catch (error) {
      console.log("Backend unavailable, using sample data");
      setQueueData(sampleQueueData);
    } finally {
      setIsLoading(false);
      setLastUpdated(new Date());
    }
  };

  useEffect(() => {
    fetchQueueData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchQueueData, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredData = queueData.filter(item => {
    const matchesSearch = 
      item.queueNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === "all" || item.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "next": return "#10b981";
      case "waiting": return "#f59e0b";
      case "called": return "#3b82f6";
      default: return "#6b7280";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "next": return "Up Next";
      case "waiting": return "Waiting";
      case "called": return "Called";
      default: return "Unknown";
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case "up": return <TrendingUp size={16} className="trend-up" />;
      case "down": return <TrendingDown size={16} className="trend-down" />;
      default: return <Minus size={16} className="trend-stable" />;
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getWaitTime = (joinTime) => {
    const now = new Date();
    const diff = Math.floor((now - joinTime) / 60000); // minutes
    return `${diff} min ago`;
  };

  return (
    <div className="queue-status-container">
      <div className="status-content">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="status-header"
        >
          <div className="header-content">
            <h1>Queue Status</h1>
            <p>Real-time queue information and wait times</p>
          </div>
          
          <div className="header-actions">
            <div className="last-updated">
              Last updated: {formatTime(lastUpdated)}
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="refresh-button"
              onClick={fetchQueueData}
              disabled={isLoading}
            >
              <RefreshCw size={18} className={isLoading ? "spinning" : ""} />
              Refresh
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="controls-panel"
        >
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search by queue number, name, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-container">
            <Filter size={16} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="next">Up Next</option>
              <option value="waiting">Waiting</option>
              <option value="called">Called</option>
            </select>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="queue-grid"
        >
          <AnimatePresence>
            {isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="loading-container"
              >
                <div className="spinner large" />
                <p>Loading queue data...</p>
              </motion.div>
            ) : filteredData.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="empty-state"
              >
                <Users size={48} />
                <h3>No queue entries found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </motion.div>
            ) : (
              filteredData.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`queue-card ${item.status}`}
                  whileHover={{ y: -4, boxShadow: "0 12px 24px rgba(0, 0, 0, 0.15)" }}
                >
                  <div className="card-header">
                    <div className="queue-number-section">
                      <div className="queue-number">{item.queueNumber}</div>
                      <div className="position-badge">
                        #{item.position}
                        {getTrendIcon(item.trend)}
                      </div>
                    </div>
                    <div 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(item.status) }}
                    >
                      {getStatusLabel(item.status)}
                    </div>
                  </div>

                  <div className="card-content">
                    <div className="customer-info">
                      <div className="info-item">
                        <User size={16} />
                        <span>{item.name}</span>
                      </div>
                      <div className="info-item">
                        <Phone size={16} />
                        <span>{item.phone}</span>
                      </div>
                      <div className="info-item">
                        <MapPin size={16} />
                        <span>{item.location}</span>
                      </div>
                    </div>

                    <div className="timing-info">
                      <div className="time-item">
                        <Clock size={16} />
                        <div className="time-details">
                          <span className="wait-time">{item.estimatedWait}</span>
                          <span className="join-time">Joined {getWaitTime(item.joinTime)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {item.status === "next" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="next-indicator"
                    >
                      <div className="pulse-ring" />
                      <span>Ready to be served!</span>
                    </motion.div>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </motion.div>

        {filteredData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="summary-stats"
          >
            <div className="stat-card">
              <Users size={24} />
              <div className="stat-content">
                <div className="stat-number">{filteredData.length}</div>
                <div className="stat-label">Total in Queue</div>
              </div>
            </div>
            <div className="stat-card">
              <Clock size={24} />
              <div className="stat-content">
                <div className="stat-number">
                  {Math.round(filteredData.reduce((acc, item) => 
                    acc + parseInt(item.estimatedWait.split('-')[0]), 0) / filteredData.length)}m
                </div>
                <div className="stat-label">Avg Wait Time</div>
              </div>
            </div>
            <div className="stat-card">
              <TrendingUp size={24} />
              <div className="stat-content">
                <div className="stat-number">
                  {filteredData.filter(item => item.status === "next").length}
                </div>
                <div className="stat-label">Ready to Serve</div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <style jsx>{`
        .queue-status-container {
          min-height: calc(100vh - 80px);
          background: linear-gradient(135deg, #8b5a3c 0%, #059669 50%, #0ea5e9 100%);
          padding: 40px 20px;
        }

        .status-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .status-header {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .header-content h1 {
          font-size: 32px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .header-content p {
          color: #64748b;
          font-size: 16px;
          margin: 0;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .last-updated {
          color: #64748b;
          font-size: 14px;
        }

        .refresh-button {
          background: linear-gradient(135deg, #0ea5e9 0%, #1e40af 100%);
          border: none;
          border-radius: 12px;
          padding: 12px 20px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .refresh-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
        }

        .refresh-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        .controls-panel {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 24px;
          display: flex;
          gap: 20px;
          align-items: center;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .search-container {
          flex: 1;
          position: relative;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
        }

        .search-input {
          width: 100%;
          padding: 12px 16px 12px 48px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.9);
        }

        .search-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .filter-container {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .filter-select {
          padding: 12px 16px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          background: rgba(255, 255, 255, 0.9);
          min-width: 150px;
        }

        .queue-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 24px;
          margin-bottom: 32px;
        }

        .loading-container,
        .empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          color: #64748b;
        }

        .loading-container p,
        .empty-state p {
          margin-top: 16px;
          font-size: 16px;
        }

        .empty-state h3 {
          margin: 16px 0 8px 0;
          color: #374151;
        }

        .queue-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .queue-card.next {
          border: 2px solid #10b981;
          background: rgba(16, 185, 129, 0.05);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .queue-number-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .queue-number {
          font-size: 24px;
          font-weight: 700;
          color: #1e40af;
        }

        .position-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          width: fit-content;
        }

        .trend-up { color: #ef4444; }
        .trend-down { color: #10b981; }
        .trend-stable { color: #64748b; }

        .status-badge {
          padding: 6px 16px;
          border-radius: 20px;
          color: white;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .card-content {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .customer-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #374151;
          font-size: 14px;
        }

        .timing-info {
          border-top: 1px solid #e2e8f0;
          padding-top: 16px;
        }

        .time-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .time-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .wait-time {
          font-weight: 600;
          color: #1f2937;
        }

        .join-time {
          font-size: 12px;
          color: #64748b;
        }

        .next-indicator {
          position: absolute;
          top: -10px;
          right: -10px;
          background: #10b981;
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .pulse-ring {
          width: 12px;
          height: 12px;
          border: 2px solid white;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .summary-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .stat-card svg {
          color: #3b82f6;
        }

        .stat-number {
          font-size: 24px;
          font-weight: 700;
          color: #1f2937;
        }

        .stat-label {
          font-size: 14px;
          color: #64748b;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 10px rgba(255, 255, 255, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
          }
        }

        @media (max-width: 768px) {
          .queue-status-container {
            padding: 20px 16px;
          }

          .status-header {
            flex-direction: column;
            gap: 20px;
            text-align: center;
          }

          .controls-panel {
            flex-direction: column;
            gap: 16px;
          }

          .queue-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .summary-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default QueueStatus;