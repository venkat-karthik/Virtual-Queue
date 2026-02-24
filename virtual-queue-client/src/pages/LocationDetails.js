import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Users, 
  Star, 
  Phone, 
  Globe, 
  Navigation,
  Zap,
  Calendar,
  Info
} from "lucide-react";

// Sample detailed location data
const locationDetails = {
  1: {
    id: 1,
    name: "Downtown Medical Center",
    type: "Hospital",
    address: "123 Medical Plaza, Downtown, CA 90210",
    phone: "(555) 123-4567",
    website: "www.downtownmedical.com",
    coordinates: [37.7749, -122.4194],
    rating: 4.5,
    reviews: 1247,
    queueCount: 12,
    waitTime: "15-20 min",
    status: "low",
    description: "Premier medical facility offering comprehensive healthcare services with state-of-the-art equipment and experienced medical professionals.",
    services: [
      "General Checkup",
      "Vaccination",
      "Lab Tests",
      "X-Ray Services",
      "Emergency Care",
      "Specialist Consultations"
    ],
    hours: {
      monday: "8:00 AM - 8:00 PM",
      tuesday: "8:00 AM - 8:00 PM",
      wednesday: "8:00 AM - 8:00 PM",
      thursday: "8:00 AM - 8:00 PM",
      friday: "8:00 AM - 6:00 PM",
      saturday: "9:00 AM - 4:00 PM",
      sunday: "10:00 AM - 2:00 PM"
    },
    amenities: [
      "Free WiFi",
      "Parking Available",
      "Wheelchair Accessible",
      "Pharmacy On-Site",
      "Cafeteria",
      "ATM"
    ],
    images: [
      "/api/placeholder/400/300",
      "/api/placeholder/400/300",
      "/api/placeholder/400/300"
    ]
  },
  2: {
    id: 2,
    name: "City Hall Services",
    type: "Government",
    address: "456 Government Ave, City Center, CA 90211",
    phone: "(555) 234-5678",
    website: "www.cityhall.gov",
    coordinates: [37.7849, -122.4094],
    rating: 3.8,
    reviews: 892,
    queueCount: 28,
    waitTime: "45-60 min",
    status: "high",
    description: "Municipal services center providing various government services including permits, licenses, and official documentation.",
    services: [
      "Business Permits",
      "Building Licenses",
      "Birth Certificates",
      "Marriage Licenses",
      "Property Records",
      "Tax Services"
    ],
    hours: {
      monday: "8:00 AM - 5:00 PM",
      tuesday: "8:00 AM - 5:00 PM",
      wednesday: "8:00 AM - 5:00 PM",
      thursday: "8:00 AM - 5:00 PM",
      friday: "8:00 AM - 4:00 PM",
      saturday: "Closed",
      sunday: "Closed"
    },
    amenities: [
      "Free WiFi",
      "Public Parking",
      "Wheelchair Accessible",
      "Information Desk",
      "Document Printing",
      "Notary Services"
    ],
    images: [
      "/api/placeholder/400/300",
      "/api/placeholder/400/300"
    ]
  }
};

const LocationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const locationData = locationDetails[id];
    if (locationData) {
      setLocation(locationData);
    }
  }, [id]);

  if (!location) {
    return (
      <div className="location-details-container">
        <div className="not-found">
          <h2>Location not found</h2>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Map
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "low": return "#10b981";
      case "medium": return "#f59e0b";
      case "high": return "#ef4444";
      default: return "#6b7280";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "low": return "Low Wait";
      case "medium": return "Moderate Wait";
      case "high": return "High Wait";
      default: return "Unknown";
    }
  };

  const getCurrentDay = () => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
  };

  const isOpen = () => {
    const currentDay = getCurrentDay();
    const hours = location.hours[currentDay];
    if (hours === "Closed") return false;
    
    const now = new Date();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    const [openTime, closeTime] = hours.split(' - ').map(time => {
      const [hour, minute] = time.split(':');
      const isPM = time.includes('PM');
      let hour24 = parseInt(hour);
      if (isPM && hour24 !== 12) hour24 += 12;
      if (!isPM && hour24 === 12) hour24 = 0;
      return hour24 * 100 + parseInt(minute);
    });
    
    return currentTime >= openTime && currentTime <= closeTime;
  };

  return (
    <div className="location-details-container">
      <div className="details-content">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="details-header"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="back-button"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} />
            Back
          </motion.button>

          <div className="header-info">
            <h1>{location.name}</h1>
            <div className="location-meta">
              <span className="location-type">{location.type}</span>
              <div className="rating">
                <Star size={16} fill="#f59e0b" color="#f59e0b" />
                <span>{location.rating}</span>
                <span className="review-count">({location.reviews} reviews)</span>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="join-queue-btn"
            onClick={() => navigate(`/checkin/${location.id}`)}
          >
            <Zap size={20} />
            Join Queue
          </motion.button>
        </motion.div>

        {/* Main Content */}
        <div className="details-grid">
          {/* Left Column */}
          <div className="left-column">
            {/* Image Gallery */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="image-gallery"
            >
              <div className="main-image">
                <img 
                  src={location.images[selectedImage]} 
                  alt={location.name}
                  onError={(e) => {
                    e.target.src = `https://via.placeholder.com/400x300/0ea5e9/ffffff?text=${encodeURIComponent(location.name)}`;
                  }}
                />
              </div>
              {location.images.length > 1 && (
                <div className="image-thumbnails">
                  {location.images.map((image, index) => (
                    <button
                      key={index}
                      className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                      onClick={() => setSelectedImage(index)}
                    >
                      <img 
                        src={image} 
                        alt={`${location.name} ${index + 1}`}
                        onError={(e) => {
                          e.target.src = `https://via.placeholder.com/100x75/0ea5e9/ffffff?text=${index + 1}`;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="description-section"
            >
              <h2>About</h2>
              <p>{location.description}</p>
            </motion.div>

            {/* Services */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="services-section"
            >
              <h2>Services</h2>
              <div className="services-grid">
                {location.services.map((service, index) => (
                  <div key={index} className="service-item">
                    <div className="service-icon">
                      <Info size={16} />
                    </div>
                    <span>{service}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="right-column">
            {/* Queue Status */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="queue-status-card"
            >
              <h3>Current Queue Status</h3>
              <div className="status-info">
                <div className="status-item">
                  <Users size={24} />
                  <div className="status-details">
                    <span className="status-number">{location.queueCount}</span>
                    <span className="status-label">People in queue</span>
                  </div>
                </div>
                <div className="status-item">
                  <Clock size={24} />
                  <div className="status-details">
                    <span className="status-number">{location.waitTime}</span>
                    <span className="status-label">Estimated wait</span>
                  </div>
                </div>
              </div>
              <div 
                className="status-badge"
                style={{ backgroundColor: getStatusColor(location.status) }}
              >
                {getStatusLabel(location.status)}
              </div>
            </motion.div>

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="contact-card"
            >
              <h3>Contact Information</h3>
              <div className="contact-info">
                <div className="contact-item">
                  <MapPin size={20} />
                  <span>{location.address}</span>
                </div>
                <div className="contact-item">
                  <Phone size={20} />
                  <a href={`tel:${location.phone}`}>{location.phone}</a>
                </div>
                <div className="contact-item">
                  <Globe size={20} />
                  <a href={`https://${location.website}`} target="_blank" rel="noopener noreferrer">
                    {location.website}
                  </a>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="directions-btn"
                onClick={() => {
                  const [lat, lng] = location.coordinates;
                  window.open(`https://maps.google.com/?q=${lat},${lng}`, '_blank');
                }}
              >
                <Navigation size={16} />
                Get Directions
              </motion.button>
            </motion.div>

            {/* Hours */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="hours-card"
            >
              <h3>
                <Calendar size={20} />
                Hours of Operation
                <span className={`open-status ${isOpen() ? 'open' : 'closed'}`}>
                  {isOpen() ? 'Open Now' : 'Closed'}
                </span>
              </h3>
              <div className="hours-list">
                {Object.entries(location.hours).map(([day, hours]) => (
                  <div 
                    key={day} 
                    className={`hours-item ${getCurrentDay() === day ? 'today' : ''}`}
                  >
                    <span className="day">{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                    <span className="hours">{hours}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Amenities */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="amenities-card"
            >
              <h3>Amenities</h3>
              <div className="amenities-list">
                {location.amenities.map((amenity, index) => (
                  <div key={index} className="amenity-item">
                    <div className="amenity-icon">✓</div>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .location-details-container {
          min-height: calc(100vh - 80px);
          background: linear-gradient(135deg, #8b5a3c 0%, #059669 50%, #0ea5e9 100%);
          padding: 40px 20px;
        }

        .details-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .not-found {
          text-align: center;
          padding: 60px 20px;
          color: white;
        }

        .details-header {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .back-button {
          background: rgba(59, 130, 246, 0.1);
          border: none;
          border-radius: 12px;
          padding: 12px 16px;
          color: #3b82f6;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
        }

        .back-button:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .header-info {
          flex: 1;
        }

        .header-info h1 {
          font-size: 32px;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 12px 0;
        }

        .location-meta {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .location-type {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }

        .rating {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #374151;
        }

        .review-count {
          color: #64748b;
          font-size: 14px;
        }

        .join-queue-btn {
          background: linear-gradient(135deg, #0ea5e9 0%, #1e40af 100%);
          border: none;
          border-radius: 12px;
          padding: 16px 24px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .join-queue-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
        }

        .details-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 32px;
        }

        .left-column,
        .right-column {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .image-gallery {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .main-image {
          width: 100%;
          height: 300px;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 16px;
        }

        .main-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-thumbnails {
          display: flex;
          gap: 12px;
        }

        .thumbnail {
          width: 80px;
          height: 60px;
          border-radius: 8px;
          overflow: hidden;
          border: 2px solid transparent;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .thumbnail.active {
          border-color: #3b82f6;
        }

        .thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .description-section,
        .services-section {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .description-section h2,
        .services-section h2 {
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 16px 0;
        }

        .description-section p {
          color: #374151;
          line-height: 1.6;
          margin: 0;
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
        }

        .service-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: rgba(59, 130, 246, 0.05);
          border-radius: 12px;
          color: #374151;
        }

        .service-icon {
          color: #3b82f6;
        }

        .queue-status-card,
        .contact-card,
        .hours-card,
        .amenities-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .queue-status-card h3,
        .contact-card h3,
        .hours-card h3,
        .amenities-card h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 16px 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-info {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 16px;
        }

        .status-item {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .status-item svg {
          color: #3b82f6;
        }

        .status-details {
          display: flex;
          flex-direction: column;
        }

        .status-number {
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
        }

        .status-label {
          font-size: 14px;
          color: #64748b;
        }

        .status-badge {
          padding: 8px 16px;
          border-radius: 20px;
          color: white;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .contact-info {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 20px;
        }

        .contact-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: #374151;
        }

        .contact-item svg {
          color: #3b82f6;
          margin-top: 2px;
        }

        .contact-item a {
          color: #3b82f6;
          text-decoration: none;
        }

        .contact-item a:hover {
          text-decoration: underline;
        }

        .directions-btn {
          background: linear-gradient(135deg, #059669 0%, #10b981 100%);
          border: none;
          border-radius: 12px;
          padding: 12px 20px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
        }

        .directions-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(5, 150, 105, 0.3);
        }

        .open-status {
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .open-status.open {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }

        .open-status.closed {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .hours-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .hours-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .hours-item:last-child {
          border-bottom: none;
        }

        .hours-item.today {
          background: rgba(59, 130, 246, 0.05);
          padding: 8px 12px;
          border-radius: 8px;
          border-bottom: none;
          font-weight: 600;
        }

        .day {
          color: #374151;
          text-transform: capitalize;
        }

        .hours {
          color: #64748b;
        }

        .amenities-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .amenity-item {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #374151;
        }

        .amenity-icon {
          width: 20px;
          height: 20px;
          background: #10b981;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .location-details-container {
            padding: 20px 16px;
          }

          .details-header {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }

          .details-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .services-grid {
            grid-template-columns: 1fr;
          }

          .status-info {
            flex-direction: row;
            justify-content: space-around;
          }
        }
      `}</style>
    </div>
  );
};

export default LocationDetails;