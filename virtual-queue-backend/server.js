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
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

console.log("Mongo URI:", process.env.MONGO_URI);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Enhanced schema with location support
const queueSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  queueNumber: { type: String, required: true, unique: true },
  locationId: { type: String, default: 'general' },
  locationName: { type: String, default: 'General Queue' },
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

// Location data (in production, this would be in a separate collection)
const locations = {
  '1': { name: 'Downtown Medical Center', type: 'Hospital' },
  '2': { name: 'City Hall Services', type: 'Government' },
  '3': { name: 'Tech Support Center', type: 'Service' },
  '4': { name: 'Bank Branch - Main St', type: 'Financial' },
  '5': { name: 'DMV Office', type: 'Government' },
  '6': { name: 'Urgent Care Clinic', type: 'Healthcare' }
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
      "Push notifications ready"
    ],
    endpoints: {
      "POST /api/join": "Join a queue",
      "GET /api/queue": "Get all queue entries",
      "GET /api/queue/:locationId": "Get queue entries for specific location",
      "PUT /api/queue/:id/status": "Update queue entry status",
      "DELETE /api/queue/:id": "Remove queue entry",
      "GET /api/analytics": "Get analytics data",
      "GET /api/analytics/:locationId": "Get location analytics"
    }
  });
});

app.post("/api/join", async (req, res) => {
  try {
    const { name, phone, locationId = 'general' } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: "Missing name or phone" });
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^\d{10}$/;
    const cleanPhone = phone.replace(/\D/g, '');
    if (!phoneRegex.test(cleanPhone)) {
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
      message: `Welcome ${name}! You're #${position} in line.`
    });

    res.json({ 
      queueNumber,
      position,
      estimatedWait,
      locationName: locationInfo.name,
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

    // Add some computed fields for frontend
    const enrichedQueue = queue.map((entry, index) => ({
      ...entry,
      joinTime: entry.time,
      trend: Math.random() > 0.5 ? 'down' : 'up' // Random trend for demo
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

    const locationInfo = locations[locationId];
    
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

    // If marking as completed, we might want to update positions of others
    if (status === 'completed') {
      await QueueEntry.deleteOne({ _id: id });
      
      // Update positions for remaining entries in the same location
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

      // Broadcast update to location
      await broadcastQueueUpdate(updatedEntry.locationId);
    }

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

    // Update positions for remaining entries in the same location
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

    // Broadcast update
    await broadcastQueueUpdate(deletedEntry.locationId);

    res.json({ message: "Queue entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting entry:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Analytics endpoints
app.get("/api/analytics", async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    // Get today's queue data
    const todayQueues = await QueueEntry.find({
      time: { $gte: startOfDay }
    });

    // Calculate analytics
    const analytics = {
      totalQueues: todayQueues.length,
      activeQueues: await QueueEntry.countDocuments({ status: { $in: ['waiting', 'next'] } }),
      completedToday: todayQueues.filter(q => q.status === 'completed').length,
      avgWaitTime: todayQueues.length > 0 ? Math.round(todayQueues.length * 5) : 0,
      peakHour: new Date().getHours(),
      locationStats: {}
    };

    // Location-wise stats
    for (const [locationId, locationInfo] of Object.entries(locations)) {
      const locationQueues = todayQueues.filter(q => q.locationId === locationId);
      analytics.locationStats[locationId] = {
        name: locationInfo.name,
        total: locationQueues.length,
        active: locationQueues.filter(q => ['waiting', 'next'].includes(q.status)).length,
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
      realTimeUpdates: true
    }
  });
});

// Start server with WebSocket support
server.listen(PORT, () => {
  console.log(`🟢 Server is running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server is ready for real-time updates`);
  console.log(`📍 Available endpoints:`);
  console.log(`   GET  /                     - API info`);
  console.log(`   POST /api/join             - Join queue`);
  console.log(`   GET  /api/queue            - Get all queues`);
  console.log(`   GET  /api/queue/:locationId - Get location queue`);
  console.log(`   PUT  /api/queue/:id/status - Update status`);
  console.log(`   DELETE /api/queue/:id      - Delete entry`);
  console.log(`   GET  /api/locations        - Get locations`);
  console.log(`   GET  /api/analytics        - Get analytics`);
  console.log(`   GET  /health               - Health check`);
});
