# 🗺️ QueueMap - Virtual Queue Management System

<div align="center">

![QueueMap Logo](https://img.shields.io/badge/QueueMap-Virtual%20Queue%20System-6366f1?style=for-the-badge&logo=map&logoColor=white)

[![React](https://img.shields.io/badge/React-19.1.0-61dafb?style=flat-square&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Latest-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Latest-47a248?style=flat-square&logo=mongodb)](https://mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Real--time-010101?style=flat-square&logo=socket.io)](https://socket.io/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**A modern, real-time virtual queue management system with interactive maps, location discovery, and comprehensive analytics.**

[🚀 Live Demo](#) • [📖 Documentation](#features) • [🐛 Report Bug](https://github.com/venkat-karthik/Virtual-Queue/issues) • [✨ Request Feature](https://github.com/venkat-karthik/Virtual-Queue/issues)

</div>

---

## 🌟 Features

### 🗺️ **Interactive Map Experience**
- **Location Discovery**: Find queue locations with interactive pinpoints
- **Real-time Updates**: Live queue status on map markers
- **Geolocation Support**: Auto-detect user location and find nearby queues
- **Beautiful Animations**: Smooth transitions and hover effects
- **Mobile Responsive**: Perfect experience on all devices

### ⚡ **Real-time Queue Management**
- **WebSocket Integration**: Instant updates without page refresh
- **Live Notifications**: Push notifications for queue status changes
- **Position Tracking**: Real-time queue position updates
- **Smart Routing**: Redirect users to less busy locations

### 🎨 **Modern UI/UX Design**
- **Glassmorphism Design**: Beautiful frosted glass effects
- **Dark/Light Themes**: Seamless theme switching with system detection
- **Smooth Animations**: 60fps animations powered by Framer Motion
- **Accessibility**: WCAG compliant with keyboard navigation
- **Mobile-First**: Responsive design for all screen sizes

### 📊 **Advanced Analytics Dashboard**
- **Real-time Charts**: Interactive charts with Recharts
- **Queue Statistics**: Comprehensive analytics and insights
- **Export Functionality**: Download data as JSON/CSV
- **Performance Metrics**: Average wait times and peak hours
- **Location Analytics**: Per-location performance tracking

### 🔔 **Smart Notification System**
- **Browser Notifications**: Native push notifications
- **In-app Alerts**: Beautiful animated notification cards
- **SMS Integration Ready**: Extensible for SMS notifications
- **Status Updates**: Automatic notifications for queue changes

### 🛠️ **Admin Management Tools**
- **Queue Control**: Call next, complete, or remove entries
- **Real-time Monitoring**: Live dashboard with queue status
- **User Management**: Customer information and history
- **Analytics Export**: Business intelligence reports

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (local or MongoDB Atlas)
- **npm** or **yarn**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/venkat-karthik/Virtual-Queue.git
   cd Virtual-Queue
   ```

2. **Install Backend Dependencies**
   ```bash
   cd virtual-queue-backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../virtual-queue-client
   npm install
   ```

4. **Environment Setup**
   ```bash
   # Create .env file in virtual-queue-backend/
   echo "MONGO_URI=your_mongodb_connection_string" > virtual-queue-backend/.env
   ```

5. **Start the Application**
   ```bash
   # Terminal 1 - Backend
   cd virtual-queue-backend
   npm start

   # Terminal 2 - Frontend
   cd virtual-queue-client
   npm start
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Admin Dashboard: http://localhost:3000/admin

---

## 🏗️ Architecture

### Tech Stack

#### Frontend
- **React 19.1.0** - Modern UI library with latest features
- **Framer Motion** - Smooth animations and transitions
- **React Leaflet** - Interactive maps with OpenStreetMap
- **Socket.io Client** - Real-time communication
- **Recharts** - Beautiful, responsive charts
- **React Hot Toast** - Elegant notifications
- **Lucide React** - Beautiful icon library

#### Backend
- **Node.js & Express** - Fast, scalable server
- **Socket.io** - Real-time WebSocket communication
- **MongoDB & Mongoose** - Flexible document database
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment configuration

#### Development Tools
- **Create React App** - Zero-config React setup
- **ESLint & Prettier** - Code quality and formatting
- **Git Hooks** - Pre-commit code validation

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │◄──►│  Express Server │◄──►│    MongoDB      │
│                 │    │                 │    │                 │
│ • Map Interface │    │ • REST API      │    │ • Queue Data    │
│ • Real-time UI  │    │ • WebSocket     │    │ • Analytics     │
│ • Admin Panel   │    │ • Queue Logic   │    │ • User Data     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         └───────────────────────┘
              WebSocket Connection
```

---

## 📱 Screenshots

<div align="center">

### 🗺️ Interactive Map View
![Map View](https://via.placeholder.com/800x400/6366f1/ffffff?text=Interactive+Map+with+Queue+Locations)

### 📊 Admin Dashboard
![Admin Dashboard](https://via.placeholder.com/800x400/10b981/ffffff?text=Real-time+Analytics+Dashboard)

### 🎫 Queue Check-in
![Check-in Process](https://via.placeholder.com/800x400/f59e0b/ffffff?text=Beautiful+Check-in+Experience)

### 🌙 Dark Mode
![Dark Theme](https://via.placeholder.com/800x400/1e293b/ffffff?text=Elegant+Dark+Mode+Design)

</div>

---

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Database
MONGO_URI=mongodb://localhost:27017/virtualqueue
# or MongoDB Atlas
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/virtualqueue

# Server
PORT=5000
NODE_ENV=development

# Optional: Future integrations
TWILIO_SID=your_twilio_sid
TWILIO_TOKEN=your_twilio_token
SMTP_HOST=your_smtp_host
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

#### Frontend (Optional)
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000

# Map Configuration
REACT_APP_MAP_API_KEY=your_map_api_key
```

---

## 🎯 Usage Guide

### For Customers

1. **Find Locations**: Browse the interactive map to find queue locations
2. **Join Queue**: Click on a location and fill in your details
3. **Get QR Code**: Receive a unique QR code with your queue number
4. **Real-time Updates**: Get notified when it's your turn
5. **Track Position**: Monitor your queue position in real-time

### For Businesses

1. **Admin Access**: Navigate to `/admin` for the management dashboard
2. **Monitor Queues**: View real-time queue status and analytics
3. **Manage Customers**: Call next, complete, or remove queue entries
4. **Export Data**: Download analytics for business insights
5. **Configure Settings**: Customize queue parameters and notifications

### For Developers

1. **API Documentation**: RESTful API with comprehensive endpoints
2. **WebSocket Events**: Real-time event system for live updates
3. **Database Schema**: Flexible MongoDB schema for queue management
4. **Component Library**: Reusable React components with modern design
5. **Deployment Ready**: Production-optimized build configuration

---

## 🔌 API Reference

### REST Endpoints

#### Queue Management
```http
POST   /api/join              # Join a queue
GET    /api/queue             # Get all queue entries
GET    /api/queue/:locationId # Get location-specific queue
PUT    /api/queue/:id/status  # Update queue entry status
DELETE /api/queue/:id         # Remove queue entry
```

#### Analytics
```http
GET    /api/analytics         # Get system analytics
GET    /api/analytics/:locationId # Get location analytics
GET    /api/locations         # Get all locations
```

#### System
```http
GET    /health                # Health check
GET    /                      # API information
```

### WebSocket Events

#### Client → Server
```javascript
socket.emit('join-location', locationId)
socket.emit('join-queue', queueNumber)
```

#### Server → Client
```javascript
socket.on('queue-updated', data)      // Queue status changed
socket.on('queue-joined', data)       // Successfully joined queue
socket.on('status-updated', data)     // Personal status update
```

---

## 🧪 Testing

### Running Tests
```bash
# Frontend tests
cd virtual-queue-client
npm test

# Backend tests (when implemented)
cd virtual-queue-backend
npm test
```

### Test Coverage
- Unit tests for React components
- Integration tests for API endpoints
- E2E tests for critical user flows
- Performance tests for real-time features

---

## 🚀 Deployment

### Production Build

#### Frontend
```bash
cd virtual-queue-client
npm run build
# Deploy build/ folder to your hosting service
```

#### Backend
```bash
cd virtual-queue-backend
# Set NODE_ENV=production
# Configure production MongoDB URI
# Deploy to your server (Heroku, AWS, etc.)
```

### Deployment Options

#### Frontend Hosting
- **Vercel** (Recommended)
- **Netlify**
- **AWS S3 + CloudFront**
- **GitHub Pages**

#### Backend Hosting
- **Heroku** (Easy deployment)
- **AWS EC2** (Full control)
- **DigitalOcean** (Cost-effective)
- **Railway** (Modern platform)

#### Database
- **MongoDB Atlas** (Recommended)
- **Self-hosted MongoDB**
- **AWS DocumentDB**

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Style

- **ESLint** for JavaScript linting
- **Prettier** for code formatting
- **Conventional Commits** for commit messages
- **Component-driven** development approach

---

## 🗺️ Roadmap

### Phase 1 - Core Features ✅
- [x] Interactive map with location discovery
- [x] Real-time queue management
- [x] Modern UI with dark/light themes
- [x] Admin dashboard with analytics
- [x] WebSocket real-time updates

### Phase 2 - Enhanced Features 🚧
- [ ] SMS notifications via Twilio
- [ ] Email notifications
- [ ] QR code scanning for check-in
- [ ] Mobile app (React Native)
- [ ] Multi-language support

### Phase 3 - Advanced Features 📋
- [ ] AI-powered wait time prediction
- [ ] Voice commands integration
- [ ] Geofencing for auto check-in
- [ ] Payment integration for priority queues
- [ ] Advanced analytics with ML insights

### Phase 4 - Enterprise Features 🎯
- [ ] Multi-tenant architecture
- [ ] White-label solutions
- [ ] API rate limiting and authentication
- [ ] Advanced security features
- [ ] Enterprise SSO integration

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

<div align="center">

### 🚀 Built with ❤️ by

**[Venkat Karthik](https://github.com/venkat-karthik)**  
*Full Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-venkat--karthik-181717?style=flat-square&logo=github)](https://github.com/venkat-karthik)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077b5?style=flat-square&logo=linkedin)](https://linkedin.com/in/venkat-karthik)

</div>

---

## 🙏 Acknowledgments

- **OpenStreetMap** for providing free map data
- **React Leaflet** for excellent map integration
- **Framer Motion** for beautiful animations
- **Socket.io** for real-time communication
- **MongoDB** for flexible data storage
- **Vercel** for seamless deployment

---

## 📞 Support

- 📧 **Email**: support@queuemap.com
- 💬 **Discord**: [Join our community](https://discord.gg/queuemap)
- 🐛 **Issues**: [GitHub Issues](https://github.com/venkat-karthik/Virtual-Queue/issues)
- 📖 **Documentation**: [Wiki](https://github.com/venkat-karthik/Virtual-Queue/wiki)

---

<div align="center">

**⭐ Star this repository if you found it helpful!**

[![Star History Chart](https://api.star-history.com/svg?repos=venkat-karthik/Virtual-Queue&type=Date)](https://star-history.com/#venkat-karthik/Virtual-Queue&Date)

</div>