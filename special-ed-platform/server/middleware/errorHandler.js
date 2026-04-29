const logger = require('../utils/logger');

// Centralized error handler: always returns { success:false, data:{}, message:"" }
module.exports = function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Request failed';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(e => e.message).join(', ');
  } else if (err.code === 11000) {
    statusCode = 400;
    message = 'Duplicate field value entered';
  } else if (statusCode >= 500) {
    message = 'Something went wrong. Please try again.';
  }

  logger.error('API error', {
    statusCode,
    message: err.message,
    path: req.originalUrl,
    method: req.method,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });

  return res.status(statusCode).json({
    success: false,
    data:
      process.env.NODE_ENV === 'production'
        ? {}
        : {
            error: err.message,
            stack: err.stack
          },
    message
  });
};

