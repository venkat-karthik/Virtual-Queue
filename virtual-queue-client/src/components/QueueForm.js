import React, { useState } from "react";
import { QRCodeCanvas } from 'qrcode.react'; // ✅ Correct import

export default function QueueForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [queueNumber, setQueueNumber] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !phone) {
      alert("Fill all fields!");
      return;
    }

    // Generate a simple queue number (timestamp + random)
    const qNum = "Q" + Date.now().toString().slice(-5) + Math.floor(Math.random() * 90 + 10);
    setQueueNumber(qNum);
  };

  return (
    <div style={{ maxWidth: "400px", margin: "auto" }}>
      {!queueNumber ? (
        <form onSubmit={handleSubmit}>
          <h2>Check-in</h2>
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />
          <button type="submit" style={{ padding: "10px 20px" }}>
            Get Queue Number
          </button>
        </form>
      ) : (
        <div style={{ textAlign: "center" }}>
          <h3>Your Queue Number</h3>
          <div
            style={{
              fontSize: "48px",
              fontWeight: "bold",
              margin: "20px 0",
              color: "#007bff",
            }}
          >
            {queueNumber}
          </div>
          <QRCodeCanvas value={queueNumber} size={180} /> {/* ✅ Updated here */}
        </div>
      )}
    </div>
  );
}
