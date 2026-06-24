require('dotenv').config();
const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const { connectDB } = require('./config/db');
const socketHandler = require('./sockets/socketHandler');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketio(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach socket instance to express app to access in routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Routes Mounts
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/restaurants', require('./routes/restaurantRoutes'));
app.use('/api/reservations', require('./routes/reservationRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/waitlist', require('./routes/waitlistRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', fallbackMode: process.env.USE_FALLBACK === 'true' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

// Socket handler binding
socketHandler(io);

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.USE_FALLBACK === 'true' ? 'Fallback DB' : 'MongoDB'} mode on port ${PORT}`);
  });
};

startServer();
