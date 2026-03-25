const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./config/database');
const logger = require('./utils/logger');
const { errorHandler, AppError } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ========================
// GLOBAL ERROR HANDLERS
// ========================

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('UNHANDLED REJECTION at:', promise, 'reason:', reason);
  process.exit(1);
});

// ========================
// MIDDLEWARE
// ========================

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

// Logging Middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request Timeout
app.use((req, res, next) => {
  req.setTimeout(30000); // 30 seconds
  next();
});

// ========================
// DATABASE CONNECTION
// ========================

const startServer = async () => {
  try {
    // Connect to MongoDB with retry logic
    await connectDB();

    // ========================
    // API ROUTES
    // ========================

    // Health check endpoint
    app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
      });
    });

    // API version
    app.get('/api', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Hospital Management API v1.0',
        endpoints: {
          auth: '/api/auth',
          patients: '/api/patients',
          doctors: '/api/doctors',
          appointments: '/api/appointments',
          medicalRecords: '/api/medical-records',
        },
      });
    });

    // Use routes
    app.use('/api/auth', authRoutes);
    app.use('/api/patients', patientRoutes);
    app.use('/api/doctors', doctorRoutes);
    app.use('/api/appointments', appointmentRoutes);
    app.use('/api/medical-records', medicalRecordRoutes);

    // ========================
    // 404 HANDLER
    // ========================

    app.all('*', (req, res, next) => {
      next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
    });

    // ========================
    // ERROR HANDLING MIDDLEWARE
    // ========================

    app.use(errorHandler);

    // ========================
    // START SERVER
    // ========================

    const server = app.listen(PORT, () => {
      logger.info(`🚀 Server is running on port ${PORT}`);
      logger.info(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`📊 API Documentation: http://localhost:${PORT}/api`);
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use`);
        process.exit(1);
      } else {
        throw error;
      }
    });

    // ========================
    // GRACEFUL SHUTDOWN
    // ========================

    const gracefulShutdown = async () => {
      logger.info('Received shutdown signal, closing server gracefully...');

      server.close(async () => {
        logger.info('HTTP server closed');

        // Close database connection
        try {
          await require('mongoose').connection.close();
          logger.info('MongoDB connection closed');
        } catch (error) {
          logger.error('Error closing MongoDB connection', error);
        }

        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error('Force shutdown after 30 seconds');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
