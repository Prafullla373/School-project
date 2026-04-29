const mongoose = require('mongoose');
const logger = require('../utils/logger');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    const err = new Error('MONGO_URI is not configured.');
    err.statusCode = 500;
    throw err;
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    autoIndex: process.env.NODE_ENV !== 'production'
  });

  logger.info('MongoDB connected', { host: conn.connection.host, name: conn.connection.name });
  return conn;
}

module.exports = connectDB;

