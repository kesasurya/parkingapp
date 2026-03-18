const express = require('express');
const http = require('http');
const dotenv = require('dotenv');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { startReservationExpiryJob } = require('./jobs/reservationExpiryJob');

// Load environment variables from the .env file
dotenv.config();

// Initialize the Express application
const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('CORS policy blocked this request'));
    },
  })
);
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
});

io.use((socket, next) => {
  try {
    const tokenFromAuth = socket.handshake.auth?.token;
    const authHeader = socket.handshake.headers?.authorization;
    const tokenFromHeader = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const token = tokenFromAuth || tokenFromHeader;

    if (!token) {
      return next(new Error('Unauthorized socket connection'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    return next();
  } catch (error) {
    return next(new Error('Unauthorized socket connection'));
  }
});

io.on('connection', (socket) => {
  socket.join('global');
  socket.join(`user:${socket.user.userId}`);

  if (socket.user.role === 'admin') {
    socket.join('role:admin');
  }

  socket.emit('connection:ready', { connectedAt: new Date().toISOString() });
});

app.set('io', io);

// --- NEW CODE: Import and use your auth routes ---
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);
// ------------------------------------------------- // Allows your server to accept JSON data in the request body
// --- NEW CODE: Import and use your parking routes ---
const parkingRoutes = require('./routes/parkingRoutes');
app.use('/api/parking', parkingRoutes);
// ----------------------------------------------------
// --- NEW CODE: Import and use your reservation routes ---
const reservationRoutes = require('./routes/reservationRoutes');
app.use('/api/reservations', reservationRoutes);
// --------------------------------------------------------
const vehicleRoutes = require('./routes/vehicleRoutes');
app.use('/api/vehicles', vehicleRoutes);

const notificationRoutes = require('./routes/notificationRoutes');
app.use('/api/notifications', notificationRoutes);

const auditLogRoutes = require('./routes/auditLogRoutes');
app.use('/api/audit-logs', auditLogRoutes);

// A simple test route to make sure the server is running
app.get('/', (req, res) => {
  res.send('ParkNow API is running...');
});

app.get('/api', (req, res) => {
  res.status(200).json({
    message: 'ParkNow API routes',
    routes: {
      auth: ['/api/auth/register', '/api/auth/login'],
      parking: ['/api/parking', '/api/parking/:id'],
      reservations: [
        '/api/reservations',
        '/api/reservations/my-bookings',
        '/api/reservations/:id',
        '/api/reservations/admin-stats',
        '/api/reservations/all',
        '/api/reservations/admin-analytics',
      ],
      vehicles: ['/api/vehicles', '/api/vehicles/:id'],
      notifications: ['/api/notifications', '/api/notifications/mark-all-read', '/api/notifications/:id/read'],
      auditLogs: ['/api/audit-logs'],
    },
  });
});

startReservationExpiryJob(app);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use((error, req, res, next) => {
  if (error.message === 'CORS policy blocked this request') {
    return res.status(403).json({ message: error.message });
  }

  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  return res.status(500).json({ message: 'Unexpected server error' });
});

// Define the port from .env, or default to 5000
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});