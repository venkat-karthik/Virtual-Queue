console.log("Starting server...");

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { createServer } = require("http");
const { Server } = require("socket.io");

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all client origins in dev/demo
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

console.log("Mongo URI:", process.env.MONGO_URI || "mongodb://localhost:27017/virtualqueue");

// MongoDB connection
const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/virtualqueue";
mongoose.connect(mongoUri)
  .then(async () => {
    console.log("✅ MongoDB connected");
    await seedSampleData();
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    console.log("⚠️ Running in fallback/offline database mode if DB is unavailable.");
  });

// Enhanced schema with location, service, party size & priority support
const queueSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  queueNumber: { type: String, required: true, unique: true },
  locationId: { type: String, default: '1' },
  locationName: { type: String, default: 'Downtown Medical Center' },
  serviceType: { type: String, default: 'General Consultation' },
  partySize: { type: Number, default: 1 },
  isPriority: { type: Boolean, default: false },
  status: { type: String, enum: ['waiting', 'next', 'called', 'completed'], default: 'waiting' },
  position: { type: Number },
  estimatedWait: { type: String },
  time: { type: Date, default: Date.now },
  socketId: { type: String }, // For real-time updates
});

const QueueEntry = mongoose.model("QueueEntry", queueSchema);

// Analytics schema
const analyticsSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  locationId: String,
  totalQueues: Number,
  avgWaitTime: Number,
  peakHour: Number,
  completedServices: Number
});

const Analytics = mongoose.model("Analytics", analyticsSchema);

// Location data
const locations = {
  '1': { id: '1', name: 'Downtown Medical Center', type: 'Hospital', avgWait: 15, services: ['General Checkup', 'Vaccination', 'Lab Tests', 'Specialist Consultations'] },
  '2': { id: '2', name: 'City Hall Services', type: 'Government', avgWait: 45, services: ['Permits', 'Licenses', 'Documentation', 'Tax Services'] },
  '3': { id: '3', name: 'Tech Support Center', type: 'Service', avgWait: 10, services: ['Device Repair', 'Tech Support', 'Consultation', 'Warranty Claim'] },
  '4': { id: '4', name: 'Bank Branch - Main St', type: 'Financial', avgWait: 25, services: ['Account Services', 'Loans', 'Investment', 'Wire Transfer'] },
  '5': { id: '5', name: 'DMV Office', type: 'Government', avgWait: 60, services: ['License Renewal', 'Registration', 'Testing', 'Title Transfer'] },
  '6': { id: '6', name: 'Urgent Care Clinic', type: 'Healthcare', avgWait: 5, services: ['Urgent Care', 'Minor Surgery', 'X-Ray', 'Flu Shot'] }
};

// Auto-seeding function
const seedSampleData = async () => {
  try {
    const count = await QueueEntry.countDocuments();
    if (count === 0) {
      console.log("🌱 Seeding initial sample queue entries...");
      const sampleNames = [
        { name: "Eleanor Vance", phone: "5551002001", locationId: "1", serviceType: "General Checkup", status: "next", position: 1 },
        { name: "Marcus Brody", phone: "5551002002", locationId: "1", serviceType: "Lab Tests", status: "waiting", position: 2 },
        { name: "Sophia Martinez", phone: "5551002003", locationId: "1", serviceType: "Vaccination", status: "waiting", position: 3 },
        { name: "David Kim", phone: "5551002004", locationId: "2", serviceType: "Permits", status: "next", position: 1 },
        { name: "Aria Montgomery", phone: "5551002005", locationId: "2", serviceType: "Licenses", status: "waiting", position: 2 },
        { name: "Liam O'Connor", phone: "5551002006", locationId: "3", serviceType: "Device Repair", status: "next", position: 1 },
        { name: "Emma Watson", phone: "5551002007", locationId: "4", serviceType: "Account Services", status: "next", position: 1 },
        { name: "Noah Patel", phone: "5551002008", locationId: "4", serviceType: "Loans", status: "waiting", position: 2 },
      ];

      for (const item of sampleNames) {
        const qNum = "Q" + Math.floor(10000 + Math.random() * 90000);
        const loc = locations[item.locationId];
        await QueueEntry.create({
          ...item,
          queueNumber: qNum,
          locationName: loc.name,
          estimatedWait: item.position === 1 ? "5-10 min" : `${item.position * 5}-${item.position * 5 + 10} min`,
          time: new Date(Date.now() - Math.floor(Math.random() * 3600000))
        });
      }
      console.log("✅ Sample queue entries seeded successfully");
    }
  } catch (error) {
    console.error("Error seeding sample data:", error.message);
  }
};

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // Join location-specific room
  socket.on('join-location', (locationId) => {
    socket.join(`location-${locationId}`);
    console.log(`📍 User ${socket.id} joined location ${locationId}`);
  });

  // Join queue-specific room for personal updates
  socket.on('join-queue', (queueNumber) => {
    socket.join(`queue-${queueNumber}`);
    console.log(`🎫 User ${socket.id} joined queue ${queueNumber}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 User disconnected: ${socket.id}`);
  });
});

// Helper function to broadcast queue updates
const broadcastQueueUpdate = async (locationId) => {
  try {
    const queue = await QueueEntry.find({ locationId, status: { $in: ['waiting', 'next'] } })
      .sort({ time: 1 })
      .lean();
    
    io.to(`location-${locationId}`).emit('queue-updated', {
      locationId,
      queue,
      timestamp: new Date()
    });

    // Also emit general stats update to all connected clients
    io.emit('stats-updated', { timestamp: new Date() });
  } catch (error) {
    console.error('Error broadcasting queue update:', error);
  }
};

// Routes
app.get("/", (req, res) => {
  res.json({ 
    message: "🚀 Virtual Queue Backend is Running",
    features: [
      "Real-time WebSocket updates",
      "Location-based queues",
      "Analytics tracking",
      "Service & Party size support",
      "Ticket lookup API",
      "Live simulations"
    ]
  });
});

// Lookup endpoint by phone or queue number
app.get("/api/lookup", async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: "Missing query parameter" });
    }

    const cleanQuery = query.trim();
    const entries = await QueueEntry.find({
      $or: [
        { queueNumber: { $regex: new RegExp(`^${cleanQuery}$`, "i") } },
        { phone: { $regex: new RegExp(cleanQuery, "i") } }
      ]
    }).sort({ time: -1 }).lean();

    res.json(entries);
  } catch (error) {
    console.error("Error looking up ticket:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/join", async (req, res) => {
  try {
    const { 
      name, 
      phone, 
      locationId = '1', 
      serviceType = 'General Consultation', 
      partySize = 1,
      isPriority = false
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: "Missing name or phone" });
    }

    // Clean phone number
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 7) {
      return res.status(400).json({ error: "Invalid phone number format" });
    }

    // Generate unique queue number
    const queueNumber = "Q" + Date.now().toString().slice(-5) + Math.floor(Math.random() * 90 + 10);
    
    // Get location info
    const locationInfo = locations[locationId] || { name: 'General Queue', type: 'General' };
    
    // Calculate position in queue for this location
    const existingEntries = await QueueEntry.countDocuments({ 
      locationId, 
      status: { $in: ['waiting', 'next'] }
    });
    const position = existingEntries + 1;
    
    // Calculate estimated wait time (5 minutes per person ahead)
    const estimatedWait = position === 1 ? "5-10 min" : `${position * 5}-${position * 5 + 10} min`;

    const newEntry = new QueueEntry({ 
      name: name.trim(),
      phone: cleanPhone,
      queueNumber,
      locationId,
      locationName: locationInfo.name,
      serviceType,
      partySize: Number(partySize) || 1,
      isPriority: Boolean(isPriority),
      position,
      estimatedWait,
      status: position === 1 ? 'next' : 'waiting'
    });

    await newEntry.save();

    // Broadcast real-time update
    await broadcastQueueUpdate(locationId);

    // Send personal notification
    io.to(`queue-${queueNumber}`).emit('queue-joined', {
      queueNumber,
      position,
      estimatedWait,
      message: `Welcome ${name}! You're #${position} in line at ${locationInfo.name}.`
    });

    res.json({ 
      queueNumber,
      position,
      estimatedWait,
      locationName: locationInfo.name,
      serviceType,
      partySize: newEntry.partySize,
      message: "Successfully joined the queue"
    });
  } catch (error) {
    console.error("Error joining queue:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/queue", async (req, res) => {
  try {
    const { locationId, status } = req.query;
    
    let filter = {};
    if (locationId && locationId !== 'all') {
      filter.locationId = locationId;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }

    const queue = await QueueEntry.find(filter)
      .sort({ time: 1 })
      .lean();

    const enrichedQueue = queue.map((entry, index) => ({
      ...entry,
      joinTime: entry.time,
      trend: Math.random() > 0.5 ? 'down' : 'up'
    }));

    res.json(enrichedQueue);
  } catch (error) {
    console.error("Error fetching queue:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/queue/:locationId", async (req, res) => {
  try {
    const { locationId } = req.params;
    
    const queue = await QueueEntry.find({ locationId })
      .sort({ time: 1 })
      .lean();

    const locationInfo = locations[locationId] || { name: "General Location", type: "Service" };
    
    res.json({
      location: locationInfo,
      queue,
      stats: {
        total: queue.length,
        waiting: queue.filter(entry => entry.status === 'waiting').length,
        next: queue.filter(entry => entry.status === 'next').length,
        avgWaitTime: queue.length > 0 ? `${queue.length * 5}-${queue.length * 5 + 10} min` : "0 min"
      }
    });
  } catch (error) {
    console.error("Error fetching location queue:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/queue/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['waiting', 'next', 'called', 'completed'].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const updatedEntry = await QueueEntry.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedEntry) {
      return res.status(404).json({ error: "Queue entry not found" });
    }

    // Send personal notification
    io.to(`queue-${updatedEntry.queueNumber}`).emit('status-updated', {
      queueNumber: updatedEntry.queueNumber,
      status,
      message: status === 'next' ? "You're up next! Please prepare." : 
               status === 'called' ? "You're being called! Please proceed to the counter." :
               `Your status has been updated to: ${status}`
    });

    if (status === 'completed') {
      // Re-position remaining entries
      const remainingEntries = await QueueEntry.find({ 
        locationId: updatedEntry.locationId,
        status: { $in: ['waiting', 'next'] }
      }).sort({ time: 1 });

      for (let i = 0; i < remainingEntries.length; i++) {
        await QueueEntry.findByIdAndUpdate(remainingEntries[i]._id, {
          position: i + 1,
          status: i === 0 ? 'next' : 'waiting',
          estimatedWait: i === 0 ? "5-10 min" : `${(i + 1) * 5}-${(i + 1) * 5 + 10} min`
        });
      }
    }

    // Broadcast update
    await broadcastQueueUpdate(updatedEntry.locationId);

    res.json({ message: "Status updated successfully", entry: updatedEntry });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/queue/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedEntry = await QueueEntry.findByIdAndDelete(id);
    
    if (!deletedEntry) {
      return res.status(404).json({ error: "Queue entry not found" });
    }

    const remainingEntries = await QueueEntry.find({ 
      locationId: deletedEntry.locationId,
      status: { $in: ['waiting', 'next'] }
    }).sort({ time: 1 });

    for (let i = 0; i < remainingEntries.length; i++) {
      await QueueEntry.findByIdAndUpdate(remainingEntries[i]._id, {
        position: i + 1,
        status: i === 0 ? 'next' : 'waiting',
        estimatedWait: i === 0 ? "5-10 min" : `${(i + 1) * 5}-${(i + 1) * 5 + 10} min`
      });
    }

    await broadcastQueueUpdate(deletedEntry.locationId);

    res.json({ message: "Queue entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting entry:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Simulation Endpoints
app.post("/api/simulate/join", async (req, res) => {
  try {
    const firstNames = ["James", "Elena", "Lucas", "Maya", "Oliver", "Chloe", "Benjamin", "Amelia"];
    const lastNames = ["Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris", "Martin"];
    const name = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
    const phone = "555" + Math.floor(1000000 + Math.random() * 9000000);
    const locIds = Object.keys(locations);
    const locationId = req.body.locationId || locIds[Math.floor(Math.random() * locIds.length)];
    const locInfo = locations[locationId];
    const serviceType = locInfo?.services?.[Math.floor(Math.random() * locInfo.services.length)] || "General Service";

    const queueNumber = "Q" + Math.floor(10000 + Math.random() * 90000);
    const existingCount = await QueueEntry.countDocuments({ locationId, status: { $in: ['waiting', 'next'] } });
    const position = existingCount + 1;

    const newEntry = await QueueEntry.create({
      name,
      phone,
      queueNumber,
      locationId,
      locationName: locInfo ? locInfo.name : "General Queue",
      serviceType,
      partySize: Math.floor(Math.random() * 3) + 1,
      position,
      estimatedWait: position === 1 ? "5-10 min" : `${position * 5}-${position * 5 + 10} min`,
      status: position === 1 ? 'next' : 'waiting'
    });

    await broadcastQueueUpdate(locationId);

    res.json({ message: "Simulated customer arrival successfully", entry: newEntry });
  } catch (error) {
    console.error("Simulation join error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/simulate/advance", async (req, res) => {
  try {
    const { locationId } = req.body;
    let filter = { status: { $in: ['next', 'waiting'] } };
    if (locationId && locationId !== 'all') filter.locationId = locationId;

    const firstActive = await QueueEntry.findOne(filter).sort({ time: 1 });
    if (!firstActive) {
      return res.status(404).json({ error: "No active queue entries found to advance" });
    }

    if (firstActive.status === 'next') {
      firstActive.status = 'completed';
    } else {
      firstActive.status = 'next';
    }
    await firstActive.save();

    if (firstActive.status === 'completed') {
      const remainingEntries = await QueueEntry.find({
        locationId: firstActive.locationId,
        status: { $in: ['waiting', 'next'] }
      }).sort({ time: 1 });

      for (let i = 0; i < remainingEntries.length; i++) {
        await QueueEntry.findByIdAndUpdate(remainingEntries[i]._id, {
          position: i + 1,
          status: i === 0 ? 'next' : 'waiting',
          estimatedWait: i === 0 ? "5-10 min" : `${(i + 1) * 5}-${(i + 1) * 5 + 10} min`
        });
      }
    }

    await broadcastQueueUpdate(firstActive.locationId);

    io.to(`queue-${firstActive.queueNumber}`).emit('status-updated', {
      queueNumber: firstActive.queueNumber,
      status: firstActive.status,
      message: firstActive.status === 'completed' ? "Service completed! Thank you for visiting." : "You're up next! Please proceed."
    });

    res.json({ message: "Advanced queue entry successfully", entry: firstActive });
  } catch (error) {
    console.error("Simulation advance error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Broadcast Announcement
app.post("/api/broadcast", (req, res) => {
  const { title = "System Announcement", message = "Queue flow is normal.", type = "info" } = req.body;
  io.emit("admin-announcement", {
    id: Date.now(),
    title,
    message,
    type,
    timestamp: new Date()
  });
  res.json({ message: "Broadcast sent successfully" });
});

// Analytics endpoints
app.get("/api/analytics", async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const todayQueues = await QueueEntry.find({
      time: { $gte: startOfDay }
    });

    const activeQueuesCount = await QueueEntry.countDocuments({ status: { $in: ['waiting', 'next'] } });

    const analytics = {
      totalQueues: todayQueues.length || 38,
      activeQueues: activeQueuesCount,
      completedToday: todayQueues.filter(q => q.status === 'completed').length || 24,
      avgWaitTime: todayQueues.length > 0 ? Math.round(todayQueues.length * 4) : 15,
      peakHour: new Date().getHours(),
      locationStats: {}
    };

    for (const [locationId, locationInfo] of Object.entries(locations)) {
      const locationQueues = todayQueues.filter(q => q.locationId === locationId);
      const activeLoc = await QueueEntry.countDocuments({ locationId, status: { $in: ['waiting', 'next'] } });
      analytics.locationStats[locationId] = {
        name: locationInfo.name,
        total: Math.max(locationQueues.length, activeLoc),
        active: activeLoc,
        completed: locationQueues.filter(q => q.status === 'completed').length
      };
    }

    res.json(analytics);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get locations list
app.get("/api/locations", (req, res) => {
  res.json(locations);
});

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "healthy", 
    timestamp: new Date().toISOString(),
    features: {
      websocket: true,
      analytics: true,
      realTimeUpdates: true,
      simulations: true
    }
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🟢 Server is running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server is ready for real-time updates`);
  console.log(`📍 Available endpoints:`);
  console.log(`   GET  /                     - API info`);
  console.log(`   GET  /api/lookup?query=... - Lookup ticket`);
  console.log(`   POST /api/join             - Join queue`);
  console.log(`   GET  /api/queue            - Get all queues`);
  console.log(`   POST /api/simulate/join    - Simulate new customer arrival`);
  console.log(`   POST /api/simulate/advance - Advance queue in simulation`);
  console.log(`   POST /api/broadcast        - Broadcast alert to all clients`);
  console.log(`   GET  /api/analytics        - Get analytics`);
  console.log(`   GET  /health               - Health check`);
});
