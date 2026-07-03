import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, 
  Clock, 
  Users, 
  Search, 
  ExternalLink,
  Building2,
  Landmark,
  Wrench,
  BadgeDollarSign,
  HeartPulse,
  X,
  Zap,
  CheckCircle2
} from "lucide-react";
import axios from "axios";
import { useSocket } from "../contexts/SocketContext";

// Fix leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

// Custom status markers
const createCustomIcon = (status) => {
  const colors = {
    low: "#10b981",
    medium: "#f59e0b",
    high: "#ef4444"
  };
  
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      background-color: ${colors[status] || "#3b82f6"};
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 4px 14px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 14px;
    ">📍</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34]
  });
};

const defaultLocations = [
  {
    id: 1,
    name: "Downtown Medical Center",
    type: "Hospital",
    position: [37.7749, -122.4194],
    waitTime: "15-20 min",
    queueCount: 12,
    status: "low",
    services: ["General Checkup", "Vaccination", "Lab Tests"]
  },
  {
    id: 2,
    name: "City Hall Services",
    type: "Government",
    position: [37.7849, -122.4094],
    waitTime: "45-60 min",
    queueCount: 28,
    status: "high",
    services: ["Permits", "Licenses", "Documentation"]
  },
  {
    id: 3,
    name: "Tech Support Center",
    type: "Service",
    position: [37.7649, -122.4294],
    waitTime: "10-15 min",
    queueCount: 8,
    status: "low",
    services: ["Device Repair", "Tech Support"]
  },
  {
    id: 4,
    name: "Bank Branch - Main St",
    type: "Financial",
    position: [37.7949, -122.3994],
    waitTime: "25-30 min",
    queueCount: 18,
    status: "medium",
    services: ["Account Services", "Loans", "Investment"]
  },
  {
    id: 5,
    name: "DMV Office",
    type: "Government",
    position: [37.7549, -122.4394],
    waitTime: "60-75 min",
    queueCount: 42,
    status: "high",
    services: ["License Renewal", "Registration", "Testing"]
  },
  {
    id: 6,
    name: "Urgent Care Clinic",
    type: "Healthcare",
    position: [37.7889, -122.4344],
    waitTime: "5-10 min",
    queueCount: 4,
    status: "low",
    services: ["Urgent Care", "Minor Surgery", "X-Ray"]
  }
];

const categories = [
  { id: "all", label: "All Facilities", icon: MapPin },
  { id: "Hospital", label: "Hospitals", icon: Building2 },
  { id: "Government", label: "Government", icon: Landmark },
  { id: "Financial", label: "Financial", icon: BadgeDollarSign },
  { id: "Healthcare", label: "Healthcare", icon: HeartPulse },
  { id: "Service", label: "Services", icon: Wrench },
];

const MapView = () => {
  const [locations, setLocations] = useState(defaultLocations);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [quickJoinModal, setQuickJoinModal] = useState(null);
  const [quickForm, setQuickForm] = useState({ name: "", phone: "", serviceType: "", partySize: 1 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTicket, setSuccessTicket] = useState(null);

  const navigate = useNavigate();
  const { queueUpdates } = useSocket();

  useEffect(() => {
    // Fetch live backend locations if available
    axios.get("http://localhost:5000/api/locations")
      .then(res => {
        if (res.data) {
          const locArray = Object.values(res.data).map((loc, idx) => ({
            id: loc.id || idx + 1,
            name: loc.name,
            type: loc.type || "Service",
            position: defaultLocations[idx]?.position || [37.7749 + (idx * 0.01), -122.4194 - (idx * 0.01)],
            waitTime: `${loc.avgWait || 15} min`,
            queueCount: Math.floor(Math.random() * 20) + 5,
            status: (loc.avgWait > 40) ? "high" : (loc.avgWait > 20) ? "medium" : "low",
            services: loc.services || ["General Service"]
          }));
          setLocations(locArray);
        }
      })
      .catch(() => {
        console.log("Using default interactive locations");
      });
  }, []);

  // Sync real-time updates from SocketContext
  useEffect(() => {
    Object.entries(queueUpdates).forEach(([locId, data]) => {
      setLocations(prev => prev.map(l => {
        if (l.id.toString() === locId.toString()) {
          const count = data.queue ? data.queue.length : l.queueCount;
          return {
            ...l,
            queueCount: count,
            waitTime: count > 0 ? `${count * 5}-${count * 5 + 10} min` : "0-5 min",
            status: count > 25 ? "high" : count > 12 ? "medium" : "low"
          };
        }
        return l;
      }));
    });
  }, [queueUpdates]);

  const filteredLocations = locations.filter((loc) => {
    const matchesCategory = selectedCategory === "all" || loc.type === selectedCategory;
    const matchesSearch = loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          loc.type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleQuickJoinSubmit = async (e) => {
    e.preventDefault();
    if (!quickForm.name || !quickForm.phone) return;

    setIsSubmitting(true);
    try {
      const res = await axios.post("http://localhost:5000/api/join", {
        name: quickForm.name,
        phone: quickForm.phone,
        locationId: quickJoinModal.id.toString(),
        serviceType: quickForm.serviceType || quickJoinModal.services[0],
        partySize: quickForm.partySize
      });
      setSuccessTicket(res.data);
    } catch (err) {
      // Fallback local simulation if backend fails
      const qNum = "Q" + Math.floor(10000 + Math.random() * 90000);
      setSuccessTicket({
        queueNumber: qNum,
        position: quickJoinModal.queueCount + 1,
        estimatedWait: quickJoinModal.waitTime,
        locationName: quickJoinModal.name
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="map-view-container">
      {/* Search & Category Filter Header Bar */}
      <div className="controls-header">
        <div className="search-box">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Search locations, hospitals, banks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="clear-search">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="category-pills">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const count = cat.id === "all" 
              ? locations.length 
              : locations.filter(l => l.type === cat.id).length;

            return (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={`category-pill ${selectedCategory === cat.id ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <Icon size={16} />
                <span>{cat.label}</span>
                <span className="pill-count">{count}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="map-content-wrapper">
        {/* Leaflet Map */}
        <div className="map-wrapper">
          <MapContainer
            center={[37.7749, -122.4194]}
            zoom={13}
            style={{ height: "100%", width: "100%", borderRadius: "20px" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredLocations.map((loc) => (
              <Marker
                key={loc.id}
                position={loc.position}
                icon={createCustomIcon(loc.status)}
                eventHandlers={{
                  click: () => setSelectedLocation(loc),
                }}
              >
                <Popup className="custom-popup">
                  <div className="popup-card">
                    <span className={`status-pill ${loc.status}`}>{loc.status.toUpperCase()} WAIT</span>
                    <h3>{loc.name}</h3>
                    <p className="popup-type">{loc.type}</p>
                    <div className="popup-stats">
                      <div><Users size={14} /> {loc.queueCount} waiting</div>
                      <div><Clock size={14} /> ~{loc.waitTime}</div>
                    </div>
                    <div className="popup-actions">
                      <button 
                        className="popup-btn primary"
                        onClick={() => {
                          setQuickJoinModal(loc);
                          setQuickForm({ name: "", phone: "", serviceType: loc.services[0], partySize: 1 });
                          setSuccessTicket(null);
                        }}
                      >
                        <Zap size={14} /> Quick Check-In
                      </button>
                      <button 
                        className="popup-btn secondary"
                        onClick={() => navigate(`/location/${loc.id}`)}
                      >
                        Details <ExternalLink size={14} />
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Sidebar List of Facilities */}
        <div className="locations-sidebar">
          <h3>Active Locations ({filteredLocations.length})</h3>
          <div className="sidebar-list">
            {filteredLocations.map((loc) => (
              <motion.div
                key={loc.id}
                whileHover={{ x: 4 }}
                className={`sidebar-card ${selectedLocation?.id === loc.id ? "selected" : ""}`}
                onClick={() => setSelectedLocation(loc)}
              >
                <div className="card-top">
                  <h4>{loc.name}</h4>
                  <span className={`status-badge ${loc.status}`}>{loc.status}</span>
                </div>
                <span className="loc-type">{loc.type}</span>
                <div className="loc-metrics">
                  <span><Users size={14} /> {loc.queueCount} in line</span>
                  <span><Clock size={14} /> {loc.waitTime}</span>
                </div>
                <div className="card-buttons">
                  <button 
                    className="quick-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuickJoinModal(loc);
                      setQuickForm({ name: "", phone: "", serviceType: loc.services[0], partySize: 1 });
                      setSuccessTicket(null);
                    }}
                  >
                    <Zap size={14} /> Check-In
                  </button>
                  <button 
                    className="detail-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/location/${loc.id}`);
                    }}
                  >
                    Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Check-In Modal */}
      <AnimatePresence>
        {quickJoinModal && (
          <div className="modal-backdrop" onClick={() => setQuickJoinModal(null)}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              <button className="modal-close" onClick={() => setQuickJoinModal(null)}>
                <X size={20} />
              </button>

              {!successTicket ? (
                <>
                  <div className="modal-header">
                    <Zap size={24} className="zap-icon" />
                    <div>
                      <h2>Quick Check-In</h2>
                      <p>{quickJoinModal.name}</p>
                    </div>
                  </div>

                  <form onSubmit={handleQuickJoinSubmit} className="modal-form">
                    <div className="form-group">
                      <label>Your Full Name</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={quickForm.name}
                        onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Phone Number (for SMS notifications)</label>
                      <input
                        type="tel"
                        placeholder="555-0199"
                        value={quickForm.phone}
                        onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Service Required</label>
                        <select
                          value={quickForm.serviceType}
                          onChange={(e) => setQuickForm({ ...quickForm, serviceType: e.target.value })}
                        >
                          {quickJoinModal.services.map((srv, idx) => (
                            <option key={idx} value={srv}>{srv}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Party Size</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={quickForm.partySize}
                          onChange={(e) => setQuickForm({ ...quickForm, partySize: e.target.value })}
                        />
                      </div>
                    </div>

                    <button type="submit" className="submit-btn" disabled={isSubmitting}>
                      {isSubmitting ? "Generating Ticket..." : "Get Digital Boarding Pass"}
                    </button>
                  </form>
                </>
              ) : (
                <div className="ticket-success">
                  <CheckCircle2 size={56} color="#10b981" />
                  <h2>You're in Line!</h2>
                  <div className="ticket-badge">
                    <span>QUEUE NUMBER</span>
                    <h1>{successTicket.queueNumber}</h1>
                  </div>
                  <div className="ticket-info">
                    <p><strong>Facility:</strong> {successTicket.locationName}</p>
                    <p><strong>Your Position:</strong> #{successTicket.position}</p>
                    <p><strong>Estimated Wait:</strong> ~{successTicket.estimatedWait}</p>
                  </div>
                  <div className="ticket-buttons">
                    <button onClick={() => navigate("/status")} className="view-tracker-btn">
                      View Live Tracker
                    </button>
                    <button onClick={() => setQuickJoinModal(null)} className="done-btn">
                      Done
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .map-view-container {
          padding: 100px 24px 30px;
          max-width: 1400px;
          margin: 0 auto;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .controls-header {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          align-items: center;
          justify-content: space-between;
        }

        .search-box {
          position: relative;
          flex: 1;
          min-width: 280px;
          max-width: 400px;
        }

        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
        }

        .search-box input {
          width: 100%;
          padding: 12px 40px 12px 42px;
          border-radius: 16px;
          border: 1px solid var(--glass-border);
          background: var(--glass-bg);
          backdrop-filter: blur(10px);
          font-size: 14px;
          color: inherit;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .clear-search {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
        }

        .category-pills {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-bottom: 4px;
        }

        .category-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 20px;
          border: 1px solid var(--glass-border);
          background: var(--glass-bg);
          backdrop-filter: blur(10px);
          color: var(--gray-700);
          font-weight: 500;
          font-size: 13.5px;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s;
        }

        .category-pill.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
          box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);
        }

        .pill-count {
          background: rgba(0,0,0,0.08);
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 700;
        }

        .category-pill.active .pill-count {
          background: rgba(255,255,255,0.25);
          color: white;
        }

        .map-content-wrapper {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 24px;
          height: calc(100vh - 220px);
        }

        .map-wrapper {
          height: 100%;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 12px 32px rgba(0,0,0,0.12);
          border: 1px solid var(--glass-border);
        }

        .locations-sidebar {
          background: var(--glass-bg);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          border: 1px solid var(--glass-border);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          overflow: hidden;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }

        .locations-sidebar h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }

        .sidebar-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .sidebar-card {
          padding: 16px;
          border-radius: 16px;
          background: var(--white);
          border: 1px solid var(--gray-200);
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sidebar-card:hover, .sidebar-card.selected {
          border-color: var(--primary);
          box-shadow: 0 6px 18px rgba(99, 102, 241, 0.12);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-top h4 {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
        }

        .status-badge {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 12px;
        }

        .status-badge.low { background: #d1fae5; color: #065f46; }
        .status-badge.medium { background: #fef3c7; color: #92400e; }
        .status-badge.high { background: #fee2e2; color: #991b1b; }

        .loc-type {
          font-size: 12px;
          color: var(--gray-500);
        }

        .loc-metrics {
          display: flex;
          justify-content: space-between;
          font-size: 12.5px;
          color: var(--gray-700);
          font-weight: 500;
        }

        .loc-metrics span {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .card-buttons {
          display: flex;
          gap: 8px;
          margin-top: 6px;
        }

        .quick-btn {
          flex: 1;
          background: var(--primary);
          color: white;
          border: none;
          padding: 8px;
          border-radius: 10px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .detail-btn {
          background: var(--gray-100);
          border: none;
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        .popup-card {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 200px;
        }

        .status-pill {
          font-size: 10px;
          font-weight: 800;
          padding: 2px 8px;
          border-radius: 10px;
          width: fit-content;
        }

        .status-pill.low { background: #10b981; color: white; }
        .status-pill.medium { background: #f59e0b; color: white; }
        .status-pill.high { background: #ef4444; color: white; }

        .popup-card h3 {
          margin: 0;
          font-size: 16px;
        }

        .popup-type {
          margin: 0;
          font-size: 12px;
          color: #64748b;
        }

        .popup-stats {
          display: flex;
          gap: 12px;
          font-size: 12px;
          margin: 6px 0;
        }

        .popup-actions {
          display: flex;
          gap: 8px;
        }

        .popup-btn {
          flex: 1;
          padding: 8px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .popup-btn.primary { background: #6366f1; color: white; }
        .popup-btn.secondary { background: #e2e8f0; color: #1e293b; }

        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(6px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal-box {
          background: var(--white);
          border-radius: 24px;
          padding: 32px;
          width: 100%;
          max-width: 480px;
          position: relative;
          box-shadow: 0 24px 64px rgba(0,0,0,0.25);
        }

        .modal-close {
          position: absolute;
          top: 20px;
          right: 20px;
          background: var(--gray-100);
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .zap-icon {
          color: #6366f1;
          background: rgba(99, 102, 241, 0.1);
          padding: 12px;
          border-radius: 16px;
          width: 48px;
          height: 48px;
        }

        .modal-header h2 {
          margin: 0;
          font-size: 22px;
        }

        .modal-header p {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 14px;
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 600;
          color: #334155;
        }

        .form-group input, .form-group select {
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          font-size: 14px;
          outline: none;
        }

        .form-row {
          display: flex;
          gap: 16px;
        }

        .submit-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          color: white;
          border: none;
          padding: 14px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.35);
        }

        .ticket-success {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 10px 0;
        }

        .ticket-success h2 {
          margin: 0;
          font-size: 24px;
        }

        .ticket-badge {
          background: rgba(99, 102, 241, 0.08);
          border: 2px dashed #6366f1;
          padding: 16px 32px;
          border-radius: 20px;
          margin: 10px 0;
        }

        .ticket-badge span {
          font-size: 11px;
          font-weight: 700;
          color: #6366f1;
          letter-spacing: 1px;
        }

        .ticket-badge h1 {
          margin: 6px 0 0;
          font-size: 36px;
          color: #1e293b;
        }

        .ticket-info {
          background: #f8fafc;
          padding: 16px;
          border-radius: 16px;
          width: 100%;
          text-align: left;
        }

        .ticket-info p {
          margin: 6px 0;
          font-size: 14px;
        }

        .ticket-buttons {
          display: flex;
          gap: 12px;
          width: 100%;
          margin-top: 10px;
        }

        .view-tracker-btn {
          flex: 2;
          background: #6366f1;
          color: white;
          border: none;
          padding: 14px;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .done-btn {
          flex: 1;
          background: #e2e8f0;
          border: none;
          padding: 14px;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 900px) {
          .map-content-wrapper {
            grid-template-columns: 1fr;
            height: auto;
          }
          .map-wrapper {
            height: 420px;
          }
          .locations-sidebar {
            max-height: 500px;
          }
        }
      `}</style>
    </div>
  );
};

export default MapView;