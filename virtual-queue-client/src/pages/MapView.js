import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  MapPin, 
  Users, 
  Clock, 
  Star, 
  Navigation,
  Filter,
  Zap
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Sample queue locations data
const queueLocations = [
  {
    id: 1,
    name: "Downtown Medical Center",
    type: "Hospital",
    position: [37.7749, -122.4194],
    queueCount: 12,
    waitTime: "15-20 min",
    status: "low",
    rating: 4.5,
    services: ["General Checkup", "Vaccination", "Lab Tests"]
  },
  {
    id: 2,
    name: "City Hall Services",
    type: "Government",
    position: [37.7849, -122.4094],
    queueCount: 28,
    waitTime: "45-60 min",
    status: "high",
    rating: 3.8,
    services: ["Permits", "Licenses", "Documentation"]
  },
  {
    id: 3,
    name: "Tech Support Center",
    type: "Service",
    position: [37.7649, -122.4294],
    queueCount: 8,
    waitTime: "10-15 min",
    status: "low",
    rating: 4.2,
    services: ["Device Repair", "Tech Support", "Consultation"]
  },
  {
    id: 4,
    name: "Bank Branch - Main St",
    type: "Financial",
    position: [37.7549, -122.4394],
    queueCount: 18,
    waitTime: "25-35 min",
    status: "medium",
    rating: 4.0,
    services: ["Account Services", "Loans", "Investment"]
  },
  {
    id: 5,
    name: "DMV Office",
    type: "Government",
    position: [37.7949, -122.3994],
    queueCount: 35,
    waitTime: "60+ min",
    status: "high",
    rating: 2.9,
    services: ["License Renewal", "Registration", "Testing"]
  },
  {
    id: 6,
    name: "Urgent Care Clinic",
    type: "Healthcare",
    position: [37.7449, -122.4494],
    queueCount: 6,
    waitTime: "5-10 min",
    status: "low",
    rating: 4.7,
    services: ["Urgent Care", "Minor Surgery", "X-Ray"]
  }
];

// Custom marker component
const CustomMarker = ({ location, isSelected, onSelect }) => {
  const getMarkerColor = (status) => {
    switch (status) {
      case "low": return "#10b981";
      case "medium": return "#f59e0b";
      case "high": return "#ef4444";
      default: return "#6b7280";
    }
  };

  const customIcon = L.divIcon({
    html: `
      <div style="
        background: ${getMarkerColor(location.status)};
        border: 3px solid white;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        cursor: pointer;
        transition: all 0.3s ease;
        ${isSelected ? 'transform: scale(1.2); box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);' : ''}
      ">
        <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      </div>
    `,
    className: 'custom-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });

  return (
    <Marker
      position={location.position}
      icon={customIcon}
      eventHandlers={{
        click: () => onSelect(location),
      }}
    >
      <Popup>
        <div className="popup-content">
          <h3>{location.name}</h3>
          <p className="popup-type">{location.type}</p>
          <div className="popup-stats">
            <div className="stat">
              <Users size={16} />
              <span>{location.queueCount} in queue</span>
            </div>
            <div className="stat">
              <Clock size={16} />
              <span>{location.waitTime}</span>
            </div>
            <div className="stat">
              <Star size={16} />
              <span>{location.rating}</span>
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

// Map controller for centering
const MapController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  
  return null;
};

const MapView = () => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState([37.7749, -122.4194]);
  const [mapZoom, setMapZoom] = useState(12);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setMapCenter([latitude, longitude]);
        },
        (error) => {
          console.log("Location access denied:", error);
        }
      );
    }
  }, []);

  // Filter locations based on search and type
  const filteredLocations = queueLocations.filter(location => {
    const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || location.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setMapCenter(location.position);
    setMapZoom(15);
  };

  const handleFindNearby = () => {
    if (userLocation) {
      setMapCenter(userLocation);
      setMapZoom(14);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "low": return "#10b981";
      case "medium": return "#f59e0b";
      case "high": return "#ef4444";
      default: return "#6b7280";
    }
  };

  return (
    <div className="map-container">
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <MapController center={mapCenter} zoom={mapZoom} />
        
        {/* User location marker */}
        {userLocation && (
          <Marker
            position={userLocation}
            icon={L.divIcon({
              html: `
                <div style="
                  background: #3b82f6;
                  border: 3px solid white;
                  border-radius: 50%;
                  width: 20px;
                  height: 20px;
                  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                  animation: pulse 2s infinite;
                "></div>
              `,
              className: 'user-marker',
              iconSize: [20, 20],
              iconAnchor: [10, 10],
            })}
          >
            <Popup>Your Location</Popup>
          </Marker>
        )}

        {/* Queue location markers */}
        {filteredLocations.map((location) => (
          <CustomMarker
            key={location.id}
            location={location}
            isSelected={selectedLocation?.id === location.id}
            onSelect={handleLocationSelect}
          />
        ))}
      </MapContainer>

      {/* Search and Filter Panel */}
      <div className="map-overlay">
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="search-panel"
        >
          <div className="search-header">
            <h2>Find Queue Locations</h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-secondary"
              onClick={handleFindNearby}
            >
              <Navigation size={16} />
              Find Nearby
            </motion.button>
          </div>

          <div className="search-input-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-container">
            <Filter size={16} />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Types</option>
              <option value="hospital">Healthcare</option>
              <option value="government">Government</option>
              <option value="service">Service</option>
              <option value="financial">Financial</option>
            </select>
          </div>

          <div className="locations-list">
            <AnimatePresence>
              {filteredLocations.map((location, index) => (
                <motion.div
                  key={location.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`location-card ${selectedLocation?.id === location.id ? 'selected' : ''}`}
                  onClick={() => handleLocationSelect(location)}
                >
                  <div className="location-header">
                    <h3>{location.name}</h3>
                    <span className={`queue-status ${location.status}`}>
                      <div 
                        className="status-dot" 
                        style={{ backgroundColor: getStatusColor(location.status) }}
                      />
                      {location.status}
                    </span>
                  </div>
                  <p className="location-type">{location.type}</p>
                  <div className="location-stats">
                    <div className="stat">
                      <Users size={14} />
                      <span>{location.queueCount}</span>
                    </div>
                    <div className="stat">
                      <Clock size={14} />
                      <span>{location.waitTime}</span>
                    </div>
                    <div className="stat">
                      <Star size={14} />
                      <span>{location.rating}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Selected Location Info Panel */}
        <AnimatePresence>
          {selectedLocation && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="location-info-panel"
            >
              <div className="info-header">
                <h2>{selectedLocation.name}</h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary"
                  onClick={() => window.location.href = `/checkin/${selectedLocation.id}`}
                >
                  <Zap size={16} />
                  Join Queue
                </motion.button>
              </div>

              <div className="info-content">
                <div className="info-stat">
                  <MapPin size={18} />
                  <span>{selectedLocation.type}</span>
                </div>
                <div className="info-stat">
                  <Users size={18} />
                  <span>{selectedLocation.queueCount} people in queue</span>
                </div>
                <div className="info-stat">
                  <Clock size={18} />
                  <span>Wait time: {selectedLocation.waitTime}</span>
                </div>
                <div className="info-stat">
                  <Star size={18} />
                  <span>Rating: {selectedLocation.rating}/5</span>
                </div>

                <div className="services-section">
                  <h3>Available Services</h3>
                  <div className="services-list">
                    {selectedLocation.services.map((service, index) => (
                      <span key={index} className="service-tag">
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .search-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .search-header h2 {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
        }

        .search-input-container {
          position: relative;
          margin-bottom: 16px;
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
          margin-bottom: 20px;
        }

        .filter-select {
          flex: 1;
          padding: 8px 12px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          background: rgba(255, 255, 255, 0.9);
        }

        .locations-list {
          max-height: 400px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .location-card {
          padding: 16px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: rgba(255, 255, 255, 0.9);
        }

        .location-card:hover {
          border-color: #3b82f6;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .location-card.selected {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.05);
        }

        .location-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }

        .location-header h3 {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .location-type {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 12px;
        }

        .location-stats {
          display: flex;
          gap: 16px;
        }

        .stat {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #64748b;
          font-size: 12px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 4px;
        }

        .info-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .info-header h2 {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .info-content {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .info-stat {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #374151;
        }

        .services-section h3 {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 12px;
        }

        .services-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .service-tag {
          padding: 6px 12px;
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }

        .popup-content h3 {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 600;
        }

        .popup-type {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 12px;
        }

        .popup-stats {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        @media (max-width: 768px) {
          .search-panel,
          .location-info-panel {
            max-width: none;
            margin: 0 10px;
          }

          .locations-list {
            max-height: 300px;
          }

          .info-header {
            flex-direction: column;
            gap: 12px;
          }

          .info-header .btn-primary {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default MapView;