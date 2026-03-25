const logger = require('../utils/logger');

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (error, req, res, next) => {
  error.statusCode = error.statusCode || 500;
  error.message = error.message || 'Internal Server Error';

  // Wrong MongoDB ID error
  if (error.name === 'CastError') {
    const message = `Resource not found. Invalid: ${error.path}`;
    error.statusCode = 400;
    error.message = message;
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    const message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    error.statusCode = 409;
    error.message = message;
  }

  // JWT error
  if (error.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error.statusCode = 401;
    error.message = message;
  }

  // JWT expired error
  if (error.name === 'TokenExpiredError') {
    const message = 'Token has expired';
    error.statusCode = 401;
    error.message = message;
  }

  // Validation error
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)
      .map((err) => err.message)
      .join(', ');
    error.statusCode = 400;
    error.message = message;
  }

  logger.error(`[${error.statusCode}] ${error.message}`, {
    path: req.path,
    method: req.method,
    userId: req.user?.id,
  });

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  asyncHandler,
};
