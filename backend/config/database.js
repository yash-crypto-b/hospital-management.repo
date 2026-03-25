const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  const maxRetries = parseInt(process.env.MONGODB_RETRY_ATTEMPTS || '5');
  const retryDelay = parseInt(process.env.MONGODB_RETRY_DELAY || '5000');
  let attempts = 0;

  const connect = async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      logger.info('☑ MongoDB connected successfully');
      return true;
    } catch (error) {
      attempts++;
      if (attempts < maxRetries) {
        logger.warn(`MongoDB connection failed. Retrying in ${retryDelay}ms... (Attempt ${attempts}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
        return connect();
      } else {
        logger.error('✗ MongoDB connection failed after maximum retries', error);
        throw error;
      }
    }
  };

  return connect();
};

// Handle connection events
mongoose.connection.on('connected', () => {
  logger.info('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  logger.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('Mongoose disconnected from MongoDB');
});

module.exports = connectDB;
