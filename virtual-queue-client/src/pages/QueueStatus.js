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
  Filter,
  Ticket,
  AlertCircle
} from "lucide-react";
import axios from "axios";
import { useSocket } from "../contexts/SocketContext";

const sampleQueueData = [
  { id: 1, queueNumber: "Q12345", name: "John Doe", phone: "555-***-0123", location: "Downtown Medical Center", position: 3, estimatedWait: "15-20 min", status: "waiting", joinTime: new Date(Date.now() - 900000), trend: "down" },
  { id: 2, queueNumber: "Q12346", name: "Jane Smith", phone: "555-***-0124", location: "City Hall Services", position: 8, estimatedWait: "35-45 min", status: "waiting", joinTime: new Date(Date.now() - 1800000), trend: "up" },
  { id: 3, queueNumber: "Q12347", name: "Mike Johnson", phone: "555-***-0125", location: "Tech Support Center", position: 1, estimatedWait: "5-10 min", status: "next", joinTime: new Date(Date.now() - 2700000), trend: "down" },
  { id: 4, queueNumber: "Q12348", name: "Sarah Wilson", phone: "555-***-0126", location: "Bank Branch - Main St", position: 12, estimatedWait: "50-60 min", status: "waiting", joinTime: new Date(Date.now() - 600000), trend: "stable" }
];

const QueueStatus = () => {
  const [activeTab, setActiveTab] = useState("all"); // "all" or "lookup"
  const [queueData, setQueueData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const { queueUpdates } = useSocket();

  const fetchQueueData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("http://localhost:5000/api/queue");
      const transformedData = response.data.map((item, index) => ({
        id: item._id || index,
        queueNumber: item.queueNumber,
        name: item.name,
        phone: item.phone ? `${item.phone.slice(0, 3)}-***-${item.phone.slice(-4)}` : "555-***-0000",
        location: item.locationName || "General Queue",
        position: item.position || index + 1,
        estimatedWait: item.estimatedWait || `${(index + 1) * 5} min`,
        status: item.status || (index === 0 ? "next" : "waiting"),
        joinTime: new Date(item.time || Date.now()),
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
    const interval = setInterval(fetchQueueData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchQueueData();
  }, [queueUpdates]);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupQuery) return;
    setIsSearching(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/lookup?query=${encodeURIComponent(lookupQuery)}`);
      setLookupResults(res.data);
    } catch (err) {
      // Fallback local lookup
      const matches = queueData.filter(q => 
        q.queueNumber.toLowerCase().includes(lookupQuery.toLowerCase()) ||
        q.phone.includes(lookupQuery) ||
        q.name.toLowerCase().includes(lookupQuery.toLowerCase())
      );
      setLookupResults(matches);
    } finally {
      setIsSearching(false);
    }
  };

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

  const formatTime = (date) => date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const getWaitTime = (joinTime) => {
    const now = new Date();
    const diff = Math.floor((now - joinTime) / 60000);
    return `${Math.max(0, diff)} min ago`;
  };

  return (
    <div className="queue-status-container">
      <div className="status-content">
        {/* Top Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="status-header"
        >
          <div className="header-content">
            <h1>Live Queue & Tracker</h1>
            <p>Monitor real-time wait times across facilities or look up your ticket</p>
          </div>

          <div className="tab-buttons">
            <button
              className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              <Users size={18} /> All Active Queues
            </button>
            <button
              className={`tab-btn ${activeTab === "lookup" ? "active" : ""}`}
              onClick={() => setActiveTab("lookup")}
            >
              <Ticket size={18} /> Find My Ticket
            </button>
          </div>
        </motion.div>

        {activeTab === "lookup" ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="lookup-section"
          >
            <div className="lookup-card">
              <h2>Look Up Your Turn</h2>
              <p>Enter your phone number or Queue Number (e.g., Q12345) to see your live position.</p>

              <form onSubmit={handleLookup} className="lookup-form">
                <div className="input-wrapper">
                  <Search size={20} className="icon" />
                  <input
                    type="text"
                    placeholder="Enter Queue # (Q12345) or Phone Number..."
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                  />
                </div>
                <button type="submit" className="search-btn" disabled={isSearching}>
                  {isSearching ? "Searching..." : "Track Live Status"}
                </button>
              </form>
            </div>

            {lookupResults && (
              <div className="lookup-results">
                {lookupResults.length === 0 ? (
                  <div className="no-match">
                    <AlertCircle size={40} color="#f59e0b" />
                    <h3>No active ticket found</h3>
                    <p>Double-check your Queue Number or check in at one of our locations.</p>
                  </div>
                ) : (
                  lookupResults.map((t, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="tracker-gauge-card"
                    >
                      <div className="gauge-header">
                        <span className="fac-name">{t.locationName || t.location || "Facility"}</span>
                        <span className={`status-pill ${t.status}`}>{getStatusLabel(t.status)}</span>
                      </div>

                      <div className="gauge-body">
                        <div className="circle-gauge">
                          <span className="g-pos">#{t.position || 1}</span>
                          <span className="g-lbl">IN LINE</span>
                        </div>

                        <div className="gauge-info">
                          <div className="info-row">
                            <span>TICKET NUMBER:</span>
                            <strong>{t.queueNumber}</strong>
                          </div>
                          <div className="info-row">
                            <span>ESTIMATED WAIT:</span>
                            <strong className="hl">{t.estimatedWait}</strong>
                          </div>
                          <div className="info-row">
                            <span>SERVICE TYPE:</span>
                            <strong>{t.serviceType || "General Consultation"}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="live-pulse-bar">
                        <div className="pulse-indicator" />
                        <span>Real-time position tracker is active</span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <>
            {/* Controls Panel */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="controls-panel"
            >
              <div className="search-container">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Filter by queue #, name, or facility..."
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

              <button
                onClick={fetchQueueData}
                disabled={isLoading}
                className="refresh-button"
              >
                <RefreshCw size={16} className={isLoading ? "spinning" : ""} />
                Refresh ({formatTime(lastUpdated)})
              </button>
            </motion.div>

            {/* Queue Cards Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="queue-grid"
            >
              <AnimatePresence>
                {isLoading ? (
                  <div className="loading-container">
                    <div className="spinner large" />
                    <p>Loading real-time queue data...</p>
                  </div>
                ) : filteredData.length === 0 ? (
                  <div className="empty-state">
                    <Users size={48} />
                    <h3>No queue entries found</h3>
                    <p>Try adjusting your search or filter criteria</p>
                  </div>
                ) : (
                  filteredData.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className={`queue-card ${item.status}`}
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
                        <div className="next-indicator">
                          <div className="pulse-ring" />
                          <span>Up Next!</span>
                        </div>
                      )}
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </motion.div>

            {filteredData.length > 0 && (
              <div className="summary-stats">
                <div className="stat-card">
                  <Users size={24} />
                  <div className="stat-content">
                    <div className="stat-number">{filteredData.length}</div>
                    <div className="stat-label">Total in Line</div>
                  </div>
                </div>
                <div className="stat-card">
                  <Clock size={24} />
                  <div className="stat-content">
                    <div className="stat-number">~18m</div>
                    <div className="stat-label">Avg Processing Wait</div>
                  </div>
                </div>
                <div className="stat-card">
                  <TrendingUp size={24} />
                  <div className="stat-content">
                    <div className="stat-number">
                      {filteredData.filter(i => i.status === "next").length}
                    </div>
                    <div className="stat-label">Ready to Serve</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .queue-status-container {
          padding: 100px 24px 40px;
          min-height: 100vh;
          max-width: 1300px;
          margin: 0 auto;
        }

        .status-header {
          background: var(--glass-bg);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 28px 32px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border: 1px solid var(--glass-border);
          box-shadow: 0 10px 30px rgba(0,0,0,0.06);
          flex-wrap: wrap;
          gap: 20px;
        }

        .header-content h1 {
          font-size: 28px;
          font-weight: 800;
          margin: 0 0 6px 0;
        }

        .header-content p {
          color: var(--gray-600);
          margin: 0;
          font-size: 15px;
        }

        .tab-buttons {
          display: flex;
          gap: 12px;
        }

        .tab-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 16px;
          border: 1px solid var(--gray-300);
          background: var(--white);
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .tab-btn.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
          box-shadow: 0 6px 18px rgba(99, 102, 241, 0.35);
        }

        .lookup-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
          align-items: center;
        }

        .lookup-card {
          background: var(--glass-bg);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 36px;
          border: 1px solid var(--glass-border);
          width: 100%;
          max-width: 600px;
          text-align: center;
          box-shadow: 0 16px 40px rgba(0,0,0,0.08);
        }

        .lookup-card h2 { margin: 0 0 8px; font-size: 24px; }
        .lookup-card p { color: var(--gray-600); margin: 0 0 24px; font-size: 14.5px; }

        .lookup-form {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .input-wrapper {
          flex: 1;
          min-width: 240px;
          position: relative;
        }

        .input-wrapper .icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
        }

        .input-wrapper input {
          width: 100%;
          padding: 14px 16px 14px 46px;
          border-radius: 16px;
          border: 1.5px solid var(--gray-300);
          font-size: 15px;
          outline: none;
        }

        .search-btn {
          background: var(--primary);
          color: white;
          border: none;
          padding: 14px 24px;
          border-radius: 16px;
          font-weight: 700;
          cursor: pointer;
        }

        .lookup-results {
          width: 100%;
          max-width: 600px;
        }

        .no-match {
          background: var(--white);
          padding: 40px;
          border-radius: 24px;
          text-align: center;
          border: 1px solid var(--gray-200);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .tracker-gauge-card {
          background: var(--white);
          border-radius: 26px;
          padding: 28px;
          box-shadow: 0 18px 48px rgba(0,0,0,0.12);
          border: 1px solid var(--gray-200);
          margin-bottom: 16px;
        }

        .gauge-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--gray-100);
          padding-bottom: 16px;
          margin-bottom: 24px;
        }

        .fac-name { font-size: 18px; font-weight: 700; }
        .status-pill { font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 20px; }
        .status-pill.waiting { background: #fef3c7; color: #d97706; }
        .status-pill.next { background: #d1fae5; color: #059669; }

        .gauge-body {
          display: flex;
          align-items: center;
          gap: 32px;
          flex-wrap: wrap;
        }

        .circle-gauge {
          width: 130px;
          height: 130px;
          border-radius: 50%;
          border: 8px solid var(--primary);
          background: rgba(99, 102, 241, 0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .g-pos { font-size: 34px; font-weight: 900; color: var(--primary); }
        .g-lbl { font-size: 10px; font-weight: 800; color: var(--gray-500); }

        .gauge-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }

        .info-row span { color: var(--gray-500); }
        .hl { color: #10b981; font-size: 16px; }

        .live-pulse-bar {
          margin-top: 24px;
          padding: 10px 16px;
          background: #f0fdf4;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: #166534;
          font-weight: 600;
        }

        .pulse-indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #22c55e;
          animation: pulse 1.5s infinite;
        }

        .controls-panel {
          background: var(--glass-bg);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 20px 24px;
          margin-bottom: 24px;
          display: flex;
          gap: 16px;
          align-items: center;
          flex-wrap: wrap;
          border: 1px solid var(--glass-border);
        }

        .search-container { flex: 1; min-width: 240px; position: relative; }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #64748b; }
        .search-input { width: 100%; padding: 12px 14px 12px 42px; border-radius: 14px; border: 1px solid var(--gray-300); }

        .filter-container { display: flex; align-items: center; gap: 8px; }
        .filter-select { padding: 12px; border-radius: 14px; border: 1px solid var(--gray-300); }

        .refresh-button {
          background: var(--gray-100);
          border: 1px solid var(--gray-300);
          padding: 12px 18px;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .spinning { animation: spin 1s linear infinite; }

        .queue-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 20px;
          margin-bottom: 32px;
        }

        .queue-card {
          background: var(--white);
          border-radius: 22px;
          padding: 24px;
          border: 1px solid var(--gray-200);
          box-shadow: 0 8px 24px rgba(0,0,0,0.06);
          position: relative;
          overflow: hidden;
        }

        .queue-card.next {
          border: 2px solid #10b981;
          background: rgba(16, 185, 129, 0.03);
        }

        .card-header { display: flex; justify-content: space-between; margin-bottom: 16px; }
        .queue-number { font-size: 22px; font-weight: 800; color: var(--primary); }
        .position-badge { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: var(--gray-600); }

        .status-badge { padding: 4px 12px; border-radius: 16px; color: white; font-size: 11px; font-weight: 700; text-transform: uppercase; }

        .card-content { display: flex; flex-direction: column; gap: 12px; }
        .info-item { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--gray-700); }

        .timing-info { border-top: 1px solid var(--gray-100); padding-top: 12px; margin-top: 4px; }
        .time-item { display: flex; align-items: center; gap: 10px; }
        .wait-time { font-weight: 700; color: #1e293b; display: block; }
        .join-time { font-size: 12px; color: var(--gray-400); }

        .next-indicator {
          position: absolute;
          top: 12px;
          right: 12px;
          background: #10b981;
          color: white;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .summary-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }

        .stat-card {
          background: var(--white);
          border-radius: 18px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1px solid var(--gray-200);
        }

        .stat-number { font-size: 24px; font-weight: 800; }
        .stat-label { font-size: 13px; color: var(--gray-500); }
      `}</style>
    </div>
  );
};

export default QueueStatus;