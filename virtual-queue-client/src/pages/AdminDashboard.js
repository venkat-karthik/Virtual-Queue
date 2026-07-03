import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Clock, 
  TrendingUp, 
  CheckCircle, 
  Play, 
  FastForward, 
  Megaphone, 
  RefreshCw, 
  UserCheck, 
  Building2
} from "lucide-react";
import { 
  AreaChart, Area, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";
import axios from "axios";
import toast from "react-hot-toast";
import { useSocket } from "../contexts/SocketContext";

const sampleAnalytics = {
  totalQueues: 48,
  activeQueues: 18,
  completedToday: 30,
  avgWaitTime: 16,
  peakHour: 14
};

const sampleChartData = [
  { time: "09:00", wait: 10, count: 12 },
  { time: "10:00", wait: 15, count: 18 },
  { time: "11:00", wait: 25, count: 28 },
  { time: "12:00", wait: 35, count: 35 },
  { time: "13:00", wait: 30, count: 30 },
  { time: "14:00", wait: 40, count: 42 },
  { time: "15:00", wait: 20, count: 24 },
  { time: "16:00", wait: 12, count: 15 },
];

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444"];

const AdminDashboard = () => {
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [analytics, setAnalytics] = useState(sampleAnalytics);
  const [activeQueues, setActiveQueues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);

  // Broadcast modal state
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    title: "📢 High Traffic Alert",
    message: "We are currently experiencing peak volume. Thank you for your patience!",
    type: "warning"
  });

  const { queueUpdates } = useSocket();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [analyticsRes, queueRes] = await Promise.all([
        axios.get("http://localhost:5000/api/analytics").catch(() => null),
        axios.get("http://localhost:5000/api/queue").catch(() => null)
      ]);

      if (analyticsRes && analyticsRes.data) {
        setAnalytics(analyticsRes.data);
      }
      if (queueRes && queueRes.data) {
        setActiveQueues(queueRes.data);
      }
    } catch (error) {
      console.log("Using sample admin data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync real-time updates
  useEffect(() => {
    fetchData();
  }, [queueUpdates]);

  const handleSimulateJoin = async () => {
    setIsSimulating(true);
    try {
      const res = await axios.post("http://localhost:5000/api/simulate/join", {
        locationId: selectedFacility === "all" ? undefined : selectedFacility
      });
      toast.success(`Simulated customer arrival: ${res.data.entry.name}`, { icon: "⚡" });
      fetchData();
    } catch (err) {
      toast.error("Simulation failed. Make sure backend is running.");
    } finally {
      setIsSimulating(false);
    }
  };

  const handleSimulateAdvance = async () => {
    setIsSimulating(true);
    try {
      const res = await axios.post("http://localhost:5000/api/simulate/advance", {
        locationId: selectedFacility === "all" ? undefined : selectedFacility
      });
      toast.success(`Advanced queue entry: ${res.data.entry.queueNumber}`, { icon: "⏩" });
      fetchData();
    } catch (err) {
      toast.error("No active queue entries to advance!");
    } finally {
      setIsSimulating(false);
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/broadcast", broadcastForm);
      toast.success("Broadcast sent to all connected users!");
      setShowBroadcastModal(false);
    } catch (err) {
      toast.error("Failed to broadcast.");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/queue/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchData();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const filteredQueues = activeQueues.filter(q => {
    if (selectedFacility === "all") return true;
    return q.locationId?.toString() === selectedFacility.toString() || 
           q.location?.includes(selectedFacility);
  });

  return (
    <div className="admin-container">
      {/* Top Banner & Live Simulator Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="simulator-banner"
      >
        <div className="sim-info">
          <span className="live-pill"><span className="dot" /> LIVE SIMULATOR & CONTROL CENTER</span>
          <h1>Admin Dashboard</h1>
          <p>Monitor city-wide queues, run live customer simulations, and send system alerts.</p>
        </div>

        <div className="sim-buttons">
          <button 
            onClick={handleSimulateJoin} 
            disabled={isSimulating}
            className="sim-btn arrival"
          >
            <Play size={16} /> Simulate Customer Check-In
          </button>

          <button 
            onClick={handleSimulateAdvance} 
            disabled={isSimulating}
            className="sim-btn advance"
          >
            <FastForward size={16} /> Call Next Customer
          </button>

          <button 
            onClick={() => setShowBroadcastModal(true)} 
            className="sim-btn broadcast"
          >
            <Megaphone size={16} /> Broadcast Alert
          </button>
        </div>
      </motion.div>

      {/* Facility Filter Bar */}
      <div className="filter-bar">
        <div className="facility-selector">
          <Building2 size={18} className="fac-icon" />
          <select 
            value={selectedFacility} 
            onChange={(e) => setSelectedFacility(e.target.value)}
          >
            <option value="all">All Facilities Overview</option>
            <option value="1">Downtown Medical Center</option>
            <option value="2">City Hall Services</option>
            <option value="3">Tech Support Center</option>
            <option value="4">Bank Branch - Main St</option>
            <option value="5">DMV Office</option>
          </select>
        </div>

        <button onClick={fetchData} className="refresh-btn">
          <RefreshCw size={16} className={isLoading ? "spin" : ""} /> Refresh Data
        </button>
      </div>

      {/* Analytics KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="icon-wrapper primary"><Users size={24} /></div>
          <div>
            <span className="kpi-label">Active Waiting</span>
            <h2>{analytics.activeQueues || filteredQueues.length}</h2>
          </div>
        </div>

        <div className="kpi-card">
          <div className="icon-wrapper green"><CheckCircle size={24} /></div>
          <div>
            <span className="kpi-label">Served Today</span>
            <h2>{analytics.completedToday || 32}</h2>
          </div>
        </div>

        <div className="kpi-card">
          <div className="icon-wrapper amber"><Clock size={24} /></div>
          <div>
            <span className="kpi-label">Avg Processing Time</span>
            <h2>{analytics.avgWaitTime || 15}m</h2>
          </div>
        </div>

        <div className="kpi-card">
          <div className="icon-wrapper purple"><TrendingUp size={24} /></div>
          <div>
            <span className="kpi-label">Peak Traffic Hour</span>
            <h2>{analytics.peakHour || 14}:00</h2>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-row">
        <div className="chart-card">
          <h3>Hourly Queue Volume & Avg Wait</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={sampleChartData}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#6366f1" fillOpacity={1} fill="url(#colorCount)" name="Customer Count" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={[
                  { name: "Waiting", value: filteredQueues.filter(q => q.status === "waiting").length || 12 },
                  { name: "Up Next", value: filteredQueues.filter(q => q.status === "next").length || 4 },
                  { name: "Completed", value: analytics.completedToday || 24 }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {COLORS.map((color, index) => (
                  <Cell key={`cell-${index}`} fill={color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active Queues Table */}
      <div className="table-card">
        <h3>Live Management Table ({filteredQueues.length})</h3>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Queue #</th>
                <th>Customer</th>
                <th>Facility</th>
                <th>Service</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQueues.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-cell">No active queue entries for this view. Click 'Simulate Check-In' above!</td>
                </tr>
              ) : (
                filteredQueues.map((item) => (
                  <tr key={item.id || item._id}>
                    <td><strong className="q-tag">{item.queueNumber}</strong></td>
                    <td>{item.name}</td>
                    <td>{item.locationName || item.location}</td>
                    <td><span className="srv-pill">{item.serviceType || "General"}</span></td>
                    <td>
                      <span className={`status-pill ${item.status}`}>
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        {item.status === "waiting" && (
                          <button 
                            onClick={() => handleStatusChange(item._id || item.id, "next")}
                            className="tbl-btn next"
                            title="Call Next"
                          >
                            <UserCheck size={14} /> Call Next
                          </button>
                        )}
                        {item.status === "next" && (
                          <button 
                            onClick={() => handleStatusChange(item._id || item.id, "completed")}
                            className="tbl-btn complete"
                            title="Complete Service"
                          >
                            <CheckCircle size={14} /> Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Broadcast Modal */}
      <AnimatePresence>
        {showBroadcastModal && (
          <div className="modal-backdrop" onClick={() => setShowBroadcastModal(false)}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              <h2><Megaphone size={22} color="#6366f1" /> Broadcast Announcement</h2>
              <p>Send an instant notification toast to all connected users and kiosks across the network.</p>

              <form onSubmit={handleSendBroadcast} className="broadcast-form">
                <div className="form-group">
                  <label>Preset Alert Type</label>
                  <select
                    value={broadcastForm.type}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, type: e.target.value })}
                  >
                    <option value="info">Info (Blue)</option>
                    <option value="warning">Warning / Peak Volume (Yellow)</option>
                    <option value="success">Flow Restored / Fast Track (Green)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Message</label>
                  <textarea
                    rows="3"
                    value={broadcastForm.message}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                    required
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => setShowBroadcastModal(false)} className="btn-cancel">Cancel</button>
                  <button type="submit" className="btn-send"><Megaphone size={14} /> Send Broadcast</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .admin-container {
          padding: 100px 24px 60px;
          max-width: 1350px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .simulator-banner {
          background: linear-gradient(135deg, #1e293b, #0f172a);
          border-radius: 28px;
          padding: 32px;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 24px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.2);
        }

        .live-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(16, 185, 129, 0.2);
          color: #34d399;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          margin-bottom: 12px;
        }

        .live-pill .dot { width: 8px; height: 8px; border-radius: 50%; background: #34d399; animation: pulse 1.5s infinite; }

        .sim-info h1 { margin: 0 0 8px; font-size: 28px; font-weight: 800; }
        .sim-info p { margin: 0; color: #94a3b8; font-size: 14.5px; }

        .sim-buttons { display: flex; gap: 12px; flex-wrap: wrap; }

        .sim-btn {
          padding: 12px 18px;
          border-radius: 14px;
          font-weight: 700;
          font-size: 13.5px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          border: none;
          transition: all 0.2s;
        }

        .sim-btn.arrival { background: #6366f1; color: white; }
        .sim-btn.advance { background: #10b981; color: white; }
        .sim-btn.broadcast { background: rgba(255,255,255,0.15); color: white; }
        .sim-btn:hover:not(:disabled) { transform: translateY(-2px); }

        .filter-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--glass-bg);
          backdrop-filter: blur(18px);
          padding: 16px 24px;
          border-radius: 20px;
          border: 1px solid var(--glass-border);
        }

        .facility-selector { display: flex; align-items: center; gap: 12px; }
        .fac-icon { color: #6366f1; }
        .facility-selector select { padding: 10px 14px; border-radius: 12px; border: 1px solid var(--gray-300); font-weight: 600; font-size: 14px; }

        .refresh-btn {
          background: var(--white);
          border: 1px solid var(--gray-300);
          padding: 10px 16px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .spin { animation: spin 1s linear infinite; }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 20px;
        }

        .kpi-card {
          background: var(--white);
          border-radius: 22px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 18px;
          border: 1px solid var(--gray-200);
          box-shadow: 0 6px 20px rgba(0,0,0,0.04);
        }

        .icon-wrapper { width: 52px; height: 52px; border-radius: 16px; display: flex; align-items: center; justify-content: center; }
        .icon-wrapper.primary { background: rgba(99, 102, 241, 0.1); color: #6366f1; }
        .icon-wrapper.green { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .icon-wrapper.amber { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
        .icon-wrapper.purple { background: rgba(168, 85, 247, 0.1); color: #a855f7; }

        .kpi-label { font-size: 13px; color: var(--gray-500); font-weight: 600; }
        .kpi-card h2 { margin: 4px 0 0; font-size: 28px; font-weight: 800; }

        .charts-row {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        .chart-card {
          background: var(--white);
          border-radius: 24px;
          padding: 24px;
          border: 1px solid var(--gray-200);
          box-shadow: 0 6px 20px rgba(0,0,0,0.04);
        }

        .chart-card h3 { margin: 0 0 20px; font-size: 16px; font-weight: 700; }

        .table-card {
          background: var(--white);
          border-radius: 24px;
          padding: 24px;
          border: 1px solid var(--gray-200);
          box-shadow: 0 6px 20px rgba(0,0,0,0.04);
        }

        .table-card h3 { margin: 0 0 16px; font-size: 16px; font-weight: 700; }

        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; padding: 14px; font-size: 12px; color: var(--gray-500); border-bottom: 1px solid var(--gray-200); }
        td { padding: 16px 14px; border-bottom: 1px solid var(--gray-100); font-size: 14px; }

        .q-tag { color: var(--primary); font-size: 15px; }
        .srv-pill { background: var(--gray-100); padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }

        .status-pill { padding: 4px 12px; border-radius: 16px; font-size: 11px; font-weight: 800; }
        .status-pill.waiting { background: #fef3c7; color: #b45309; }
        .status-pill.next { background: #d1fae5; color: #065f46; }

        .action-btns { display: flex; gap: 8px; }
        .tbl-btn { padding: 6px 12px; border-radius: 10px; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 4px; border: none; }
        .tbl-btn.next { background: #6366f1; color: white; }
        .tbl-btn.complete { background: #10b981; color: white; }

        .empty-cell { text-align: center; padding: 36px; color: var(--gray-500); font-style: italic; }

        .modal-backdrop { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(6px); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: var(--white); border-radius: 24px; padding: 32px; width: 100%; max-width: 460px; box-shadow: 0 24px 64px rgba(0,0,0,0.25); }
        .modal-box h2 { margin: 0 0 8px; display: flex; align-items: center; gap: 10px; font-size: 20px; }
        .modal-box p { color: var(--gray-600); font-size: 13.5px; margin: 0 0 20px; }

        .broadcast-form { display: flex; flex-direction: column; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 13px; font-weight: 600; }
        .form-group input, .form-group select, .form-group textarea { padding: 12px; border-radius: 12px; border: 1px solid var(--gray-300); font-size: 14px; }

        .modal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
        .btn-cancel { background: var(--gray-100); border: none; padding: 12px 18px; border-radius: 12px; font-weight: 600; cursor: pointer; }
        .btn-send { background: #6366f1; color: white; border: none; padding: 12px 20px; border-radius: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px; }

        @media (max-width: 900px) {
          .charts-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;