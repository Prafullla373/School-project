const dotenv = require('dotenv');
dotenv.config({ path: process.env.ENV_FILE || '.env' });

const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const { createSocketServer } = require('./realtime/socketServer');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  const server = http.createServer(app);
  createSocketServer(server);
  server.listen(PORT, () => logger.info(`Server running on port ${PORT}`));

  const shutdown = (signal) => {
    logger.info(`Received ${signal}. Shutting down...`);
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  logger.error('Failed to start server', { error: err.message, stack: err.stack });
  process.exit(1);
});

