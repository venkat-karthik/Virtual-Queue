import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Users, 
  Clock, 
  TrendingUp, 
  MapPin, 
  Activity,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Settings,
  Download
} from "lucide-react";
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [queueData, setQueueData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('today');
  const { isConnected } = useSocket();

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const [analyticsRes, queueRes] = await Promise.all([
        axios.get('http://localhost:5000/api/analytics'),
        axios.get('http://localhost:5000/api/queue')
      ]);
      
      setAnalytics(analyticsRes.data);
      setQueueData(queueRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Fallback data for demo
      setAnalytics({
        totalQueues: 45,
        activeQueues: 12,
        completedToday: 33,
        avgWaitTime: 18,
        peakHour: 14,
        locationStats: {
          '1': { name: 'Downtown Medical Center', total: 15, active: 4, completed: 11 },
          '2': { name: 'City Hall Services', total: 12, active: 3, completed: 9 },
          '3': { name: 'Tech Support Center', total: 8, active: 2, completed: 6 },
          '4': { name: 'Bank Branch - Main St', total: 10, active: 3, completed: 7 }
        }
      });
      setQueueData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = async (entryId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/queue/${entryId}/status`, {
        status: newStatus
      });
      fetchAnalytics(); // Refresh data
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (window.confirm('Are you sure you want to remove this entry?')) {
      try {
        await axios.delete(`http://localhost:5000/api/queue/${entryId}`);
        fetchAnalytics(); // Refresh data
      } catch (error) {
        console.error('Error deleting entry:', error);
      }
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(analytics, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `queue-analytics-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  if (isLoading) {
    return (
      <div className="admin-container">
        <div className="loading-state">
          <div className="spinner large" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const chartData = analytics?.locationStats ? 
    Object.entries(analytics.locationStats).map(([id, stats]) => ({
      name: stats.name.split(' ')[0], // Shortened name
      active: stats.active,
      completed: stats.completed,
      total: stats.total
    })) : [];

  const pieData = [
    { name: 'Active', value: analytics?.activeQueues || 0, color: '#f59e0b' },
    { name: 'Completed', value: analytics?.completedToday || 0, color: '#10b981' }
  ];

  return (
    <div className="admin-container">
      <div className="admin-content">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="admin-header"
        >
          <div className="header-content">
            <h1>Admin Dashboard</h1>
            <div className="connection-status">
              <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`} />
              <span>{isConnected ? 'Real-time Connected' : 'Offline'}</span>
            </div>
          </div>
          
          <div className="header-actions">
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="time-range-select"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-secondary"
              onClick={fetchAnalytics}
            >
              <RefreshCw size={16} />
              Refresh
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary"
              onClick={exportData}
            >
              <Download size={16} />
              Export
            </motion.button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="stats-grid"
        >
          <div className="stat-card">
            <div className="stat-icon total">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{analytics?.totalQueues || 0}</div>
              <div className="stat-label">Total Queues Today</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon active">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{analytics?.activeQueues || 0}</div>
              <div className="stat-label">Currently Active</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon completed">
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{analytics?.completedToday || 0}</div>
              <div className="stat-label">Completed Today</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon time">
              <Clock size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{analytics?.avgWaitTime || 0}m</div>
              <div className="stat-label">Avg Wait Time</div>
            </div>
          </div>
        </motion.div>

        {/* Charts Section */}
        <div className="charts-grid">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="chart-card"
          >
            <h3>Queue Activity by Location</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="active" fill="#f59e0b" name="Active" />
                <Bar dataKey="completed" fill="#10b981" name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="chart-card"
          >
            <h3>Queue Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Active Queues Management */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="queue-management"
        >
          <h3>Active Queue Management</h3>
          <div className="queue-table">
            <div className="table-header">
              <div>Queue #</div>
              <div>Customer</div>
              <div>Location</div>
              <div>Wait Time</div>
              <div>Status</div>
              <div>Actions</div>
            </div>
            
            {queueData.filter(entry => ['waiting', 'next'].includes(entry.status)).map((entry) => (
              <motion.div
                key={entry._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="table-row"
              >
                <div className="queue-number">{entry.queueNumber}</div>
                <div className="customer-info">
                  <div>{entry.name}</div>
                  <div className="phone">{entry.phone}</div>
                </div>
                <div className="location">{entry.locationName}</div>
                <div className="wait-time">{entry.estimatedWait}</div>
                <div className={`status ${entry.status}`}>
                  {entry.status === 'next' ? 'Up Next' : 'Waiting'}
                </div>
                <div className="actions">
                  {entry.status === 'waiting' && (
                    <button
                      className="action-btn next"
                      onClick={() => handleStatusUpdate(entry._id, 'next')}
                    >
                      Call Next
                    </button>
                  )}
                  {entry.status === 'next' && (
                    <button
                      className="action-btn complete"
                      onClick={() => handleStatusUpdate(entry._id, 'completed')}
                    >
                      Complete
                    </button>
                  )}
                  <button
                    className="action-btn remove"
                    onClick={() => handleDeleteEntry(entry._id)}
                  >
                    Remove
                  </button>
                </div>
              </motion.div>
            ))}
            
            {queueData.filter(entry => ['waiting', 'next'].includes(entry.status)).length === 0 && (
              <div className="empty-queue">
                <AlertCircle size={48} />
                <p>No active queues at the moment</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <style jsx>{`
        .admin-container {
          min-height: calc(100vh - 80px);
          background: linear-gradient(135deg, #8b5a3c 0%, #059669 50%, #0ea5e9 100%);
          padding: 40px 20px;
        }

        .admin-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 400px;
          color: white;
        }

        .admin-header {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 32px;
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

        .connection-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #64748b;
          font-size: 14px;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .status-indicator.connected {
          background: #10b981;
        }

        .status-indicator.disconnected {
          background: #ef4444;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .time-range-select {
          padding: 8px 12px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          background: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 24px;
          margin-bottom: 32px;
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

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .stat-icon.total { background: #3b82f6; }
        .stat-icon.active { background: #f59e0b; }
        .stat-icon.completed { background: #10b981; }
        .stat-icon.time { background: #8b5cf6; }

        .stat-number {
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
        }

        .stat-label {
          font-size: 14px;
          color: #64748b;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
          margin-bottom: 32px;
        }

        .chart-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .chart-card h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 20px;
        }

        .queue-management {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .queue-management h3 {
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 24px;
        }

        .queue-table {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .table-header {
          display: grid;
          grid-template-columns: 1fr 2fr 2fr 1fr 1fr 2fr;
          gap: 16px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 12px;
          font-weight: 600;
          color: #374151;
          font-size: 14px;
        }

        .table-row {
          display: grid;
          grid-template-columns: 1fr 2fr 2fr 1fr 1fr 2fr;
          gap: 16px;
          padding: 16px;
          background: white;
          border-radius: 12px;
          align-items: center;
          border: 1px solid #e2e8f0;
        }

        .queue-number {
          font-weight: 600;
          color: #1e40af;
        }

        .customer-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .phone {
          font-size: 12px;
          color: #64748b;
        }

        .location {
          color: #374151;
          font-size: 14px;
        }

        .wait-time {
          color: #64748b;
          font-size: 14px;
        }

        .status {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-align: center;
          text-transform: uppercase;
        }

        .status.waiting {
          background: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
        }

        .status.next {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }

        .actions {
          display: flex;
          gap: 8px;
        }

        .action-btn {
          padding: 6px 12px;
          border: none;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .action-btn.next {
          background: #10b981;
          color: white;
        }

        .action-btn.complete {
          background: #3b82f6;
          color: white;
        }

        .action-btn.remove {
          background: #ef4444;
          color: white;
        }

        .action-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }

        .empty-queue {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          color: #64748b;
        }

        .empty-queue p {
          margin-top: 16px;
          font-size: 16px;
        }

        @media (max-width: 768px) {
          .admin-container {
            padding: 20px 16px;
          }

          .admin-header {
            flex-direction: column;
            gap: 20px;
            text-align: center;
          }

          .charts-grid {
            grid-template-columns: 1fr;
          }

          .table-header,
          .table-row {
            grid-template-columns: 1fr;
            gap: 8px;
          }

          .table-header {
            display: none;
          }

          .table-row {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;