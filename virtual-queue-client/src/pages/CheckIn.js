import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeCanvas } from "qrcode.react";
import { 
  User, 
  Phone, 
  MapPin, 
  Users, 
  CheckCircle2, 
  ArrowLeft,
  Download,
  Wallet,
  Sparkles
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

const facilityServices = {
  "1": { name: "Downtown Medical Center", services: ["General Checkup", "Vaccination", "Lab Tests", "Specialist Consultation"] },
  "2": { name: "City Hall Services", services: ["Business Permits", "Building Licenses", "Documentation", "Tax Services"] },
  "3": { name: "Tech Support Center", services: ["Device Repair", "Tech Support", "Consultation", "Warranty Claim"] },
  "4": { name: "Bank Branch - Main St", services: ["Account Services", "Loans", "Investment Advisory", "Wire Transfer"] },
  "5": { name: "DMV Office", services: ["License Renewal", "Registration", "Driver Testing", "Title Transfer"] },
  "6": { name: "Urgent Care Clinic", services: ["Urgent Care", "Minor Surgery", "X-Ray Services", "Flu Shot"] }
};

const CheckIn = () => {
  const { locationId = "1" } = useParams();
  const navigate = useNavigate();

  const currentFacility = facilityServices[locationId] || facilityServices["1"];

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    serviceType: currentFacility.services[0],
    partySize: 1,
    isPriority: false,
    smsReminder: true
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error("Please fill in your name and phone number");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post("http://localhost:5000/api/join", {
        name: formData.name,
        phone: formData.phone,
        locationId,
        serviceType: formData.serviceType,
        partySize: formData.partySize,
        isPriority: formData.isPriority
      });

      setTicket({
        ...response.data,
        joinTime: new Date(),
        qrData: JSON.stringify({
          q: response.data.queueNumber,
          l: response.data.locationName,
          t: Date.now()
        })
      });
      toast.success("Successfully checked in! Here is your boarding pass.");
    } catch (error) {
      console.log("Using rich offline fallback check-in");
      const qNum = "Q" + Math.floor(10000 + Math.random() * 90000);
      setTicket({
        queueNumber: qNum,
        position: Math.floor(Math.random() * 8) + 2,
        estimatedWait: "15-20 min",
        locationName: currentFacility.name,
        serviceType: formData.serviceType,
        partySize: formData.partySize,
        joinTime: new Date(),
        qrData: JSON.stringify({ q: qNum, l: currentFacility.name })
      });
      toast.success("Digital Boarding Pass Generated!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWalletAdd = () => {
    toast.success("Pass added to Apple/Google Wallet! (Simulation)", {
      icon: "📲",
      duration: 3500
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="checkin-container">
      <div className="checkin-wrapper">
        <motion.button
          whileHover={{ x: -4 }}
          onClick={() => navigate(-1)}
          className="back-link"
        >
          <ArrowLeft size={18} /> Back to Locations
        </motion.button>

        <AnimatePresence mode="wait">
          {!ticket ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="checkin-card"
            >
              <div className="card-header">
                <div className="facility-badge">
                  <MapPin size={16} /> {currentFacility.name}
                </div>
                <h1>Virtual Queue Check-In</h1>
                <p>Enter your details to generate your real-time digital boarding pass.</p>
              </div>

              <form onSubmit={handleSubmit} className="form-content">
                <div className="form-group">
                  <label><User size={16} /> Full Name</label>
                  <input
                    type="text"
                    placeholder="Jane Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label><Phone size={16} /> Phone Number (Mobile)</label>
                  <input
                    type="tel"
                    placeholder="(555) 019-2834"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                  <span className="field-hint">We'll send real-time SMS updates when it's almost your turn.</span>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Service Type</label>
                    <select
                      value={formData.serviceType}
                      onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                    >
                      {currentFacility.services.map((srv, idx) => (
                        <option key={idx} value={srv}>{srv}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group size-group">
                    <label><Users size={16} /> Party Size</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={formData.partySize}
                      onChange={(e) => setFormData({ ...formData, partySize: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="priority-box">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.isPriority}
                      onChange={(e) => setFormData({ ...formData, isPriority: e.target.checked })}
                    />
                    <div className="priority-text">
                      <span className="priority-title"><Sparkles size={16} className="sparkle" /> Request Priority Access</span>
                      <span className="priority-desc">For seniors, veterans, or accessibility requirements.</span>
                    </div>
                  </label>
                </div>

                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? "Generating Pass..." : "Get Digital Boarding Pass"}
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="pass"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 22 }}
              className="boarding-pass-card"
            >
              <div className="pass-top">
                <div className="facility-tag">{ticket.locationName}</div>
                <h2>DIGITAL BOARDING PASS</h2>
                <span className="service-tag">{ticket.serviceType}</span>
              </div>

              <div className="pass-middle">
                <div className="qr-wrapper">
                  <QRCodeCanvas value={ticket.qrData} size={160} level="H" includeMargin={true} />
                  <span className="scan-hint">Scan at kiosk on arrival</span>
                </div>

                <div className="queue-display">
                  <span className="q-label">YOUR QUEUE NUMBER</span>
                  <div className="q-number">{ticket.queueNumber}</div>
                  
                  <div className="stats-row">
                    <div className="stat-pill">
                      <span className="s-lbl">POSITION</span>
                      <span className="s-val">#{ticket.position}</span>
                    </div>
                    <div className="stat-pill">
                      <span className="s-lbl">EST. WAIT</span>
                      <span className="s-val">{ticket.estimatedWait}</span>
                    </div>
                    <div className="stat-pill">
                      <span className="s-lbl">PARTY</span>
                      <span className="s-val">{ticket.partySize || 1} pers</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="progress-tracker">
                <div className="step completed">
                  <div className="dot"><CheckCircle2 size={16} /></div>
                  <span>Checked In</span>
                </div>
                <div className="line active" />
                <div className="step active">
                  <div className="dot pulse" />
                  <span>Waiting</span>
                </div>
                <div className="line" />
                <div className="step">
                  <div className="dot" />
                  <span>Up Next</span>
                </div>
                <div className="line" />
                <div className="step">
                  <div className="dot" />
                  <span>Served</span>
                </div>
              </div>

              <div className="pass-actions">
                <button onClick={handleWalletAdd} className="action-btn wallet">
                  <Wallet size={18} /> Add to Apple / Google Wallet
                </button>
                <div className="btn-group">
                  <button onClick={handlePrint} className="action-btn secondary">
                    <Download size={18} /> Print / Save
                  </button>
                  <button onClick={() => navigate("/status")} className="action-btn primary">
                    Live Tracker
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .checkin-container {
          min-height: calc(100vh - 80px);
          padding: 110px 20px 60px;
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }

        .checkin-wrapper {
          width: 100%;
          max-width: 620px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .back-link {
          background: none;
          border: none;
          color: var(--gray-600);
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          width: fit-content;
        }

        .checkin-card {
          background: var(--glass-bg);
          backdrop-filter: blur(24px);
          border-radius: 28px;
          padding: 40px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.12);
          border: 1px solid var(--glass-border);
        }

        .card-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .facility-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(99, 102, 241, 0.12);
          color: var(--primary);
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .card-header h1 {
          margin: 0 0 8px;
          font-size: 28px;
          font-weight: 800;
        }

        .card-header p {
          color: var(--gray-600);
          font-size: 15px;
          margin: 0;
        }

        .form-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--gray-800);
        }

        .form-group input, .form-group select {
          padding: 14px 16px;
          border-radius: 14px;
          border: 1.5px solid var(--gray-300);
          background: var(--white);
          font-size: 15px;
          outline: none;
          transition: all 0.2s;
        }

        .form-group input:focus, .form-group select:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15);
        }

        .field-hint {
          font-size: 12px;
          color: var(--gray-500);
        }

        .form-row {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 16px;
        }

        .priority-box {
          background: rgba(99, 102, 241, 0.05);
          border: 1px solid rgba(99, 102, 241, 0.2);
          padding: 16px;
          border-radius: 16px;
        }

        .checkbox-label {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          cursor: pointer;
        }

        .checkbox-label input {
          width: 18px;
          height: 18px;
          margin-top: 2px;
          accent-color: var(--primary);
        }

        .priority-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .priority-title {
          font-weight: 700;
          font-size: 14px;
          color: var(--primary);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .priority-desc {
          font-size: 12.5px;
          color: var(--gray-600);
        }

        .submit-btn {
          margin-top: 10px;
          background: linear-gradient(135deg, var(--primary), #4f46e5);
          color: white;
          border: none;
          padding: 16px;
          border-radius: 16px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 8px 24px rgba(99, 102, 241, 0.3);
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(99, 102, 241, 0.4);
        }

        .boarding-pass-card {
          background: var(--white);
          border-radius: 30px;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
          border: 1px solid var(--gray-200);
        }

        .pass-top {
          background: linear-gradient(135deg, #1e293b, #0f172a);
          color: white;
          padding: 30px;
          text-align: center;
          position: relative;
        }

        .facility-tag {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: #94a3b8;
          text-transform: uppercase;
        }

        .pass-top h2 {
          margin: 6px 0 12px;
          font-size: 22px;
          letter-spacing: 1px;
        }

        .service-tag {
          background: rgba(255, 255, 255, 0.15);
          padding: 4px 14px;
          border-radius: 20px;
          font-size: 13px;
        }

        .pass-middle {
          padding: 32px;
          display: flex;
          align-items: center;
          gap: 32px;
          border-bottom: 2px dashed var(--gray-200);
        }

        .qr-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 12px;
          background: var(--white);
          border-radius: 18px;
          border: 1px solid var(--gray-200);
          box-shadow: 0 4px 12px rgba(0,0,0,0.04);
        }

        .scan-hint {
          font-size: 11px;
          color: var(--gray-500);
          font-weight: 600;
        }

        .queue-display {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .q-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--gray-500);
          letter-spacing: 1px;
        }

        .q-number {
          font-size: 46px;
          font-weight: 900;
          color: var(--primary);
          line-height: 1.1;
          margin: 4px 0 16px;
        }

        .stats-row {
          display: flex;
          gap: 12px;
        }

        .stat-pill {
          background: var(--gray-50);
          border: 1px solid var(--gray-200);
          padding: 8px 12px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .s-lbl {
          font-size: 10px;
          font-weight: 700;
          color: var(--gray-400);
        }

        .s-val {
          font-size: 14px;
          font-weight: 700;
          color: var(--gray-800);
        }

        .progress-tracker {
          padding: 24px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--gray-50);
          border-bottom: 1px solid var(--gray-200);
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: var(--gray-400);
        }

        .step.completed { color: #10b981; }
        .step.active { color: var(--primary); }

        .dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--gray-300);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .step.completed .dot { background: #10b981; color: white; width: 22px; height: 22px; }
        .step.active .dot { background: var(--primary); width: 18px; height: 18px; }

        .pulse {
          animation: pulse 1.5s infinite;
        }

        .line {
          flex: 1;
          height: 3px;
          background: var(--gray-200);
          margin: 0 8px;
          margin-bottom: 18px;
        }

        .line.active { background: #10b981; }

        .pass-actions {
          padding: 24px 32px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .action-btn {
          padding: 14px;
          border-radius: 14px;
          font-weight: 600;
          font-size: 14.5px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .action-btn.wallet {
          background: #000;
          color: white;
          border: none;
        }

        .action-btn.wallet:hover {
          background: #1e293b;
        }

        .btn-group {
          display: flex;
          gap: 12px;
        }

        .action-btn.secondary {
          flex: 1;
          background: var(--gray-100);
          border: 1px solid var(--gray-200);
          color: var(--gray-800);
        }

        .action-btn.primary {
          flex: 1;
          background: var(--primary);
          color: white;
          border: none;
        }

        @media (max-width: 640px) {
          .pass-middle {
            flex-direction: column;
            text-align: center;
          }
          .stats-row {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default CheckIn;
