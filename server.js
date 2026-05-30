const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));

// Routes
app.use('/api/v1/auth',       require('./routes/authRoutes'));
app.use('/api/v1/events',     require('./routes/eventRoutes'));
app.use('/api/v1/permissions',require('./routes/permissionRoutes'));
app.use('/api/v1/venues',     require('./routes/venueRoutes'));
app.use('/api/v1/messages',   require('./routes/messageRoutes'));
app.use('/api/v1/approvals',  require('./routes/approvalRoutes'));
app.use('/api/v1/users',      require('./routes/userRoutes'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', message: 'Event Management API running' }));

// 404 handler
app.use('*', (req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

module.exports = app;
