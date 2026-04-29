const { Server } = require('socket.io');
const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokens');

let io = null;

async function authenticateSocket(socket, next) {
  try {
    const authHeader = socket.handshake.auth?.token || socket.handshake.headers?.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    if (!token) return next(new Error('Unauthorized: missing token'));

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub).lean();
    if (!user || !user.isActive) return next(new Error('Unauthorized: invalid user'));

    socket.user = { _id: String(user._id), role: user.role, name: user.name };
    return next();
  } catch (_err) {
    return next(new Error('Unauthorized'));
  }
}

function createSocketServer(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: true,
      credentials: true
    }
  });

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    const userRoom = `user:${socket.user._id}`;
    socket.join(userRoom);
  });

  return io;
}

function emitNotificationToUser(userId, payload = {}) {
  if (!io || !userId) return;
  io.to(`user:${String(userId)}`).emit('notification:new', payload);
}

function emitProgressUpdateToUser(userId, payload = {}) {
  if (!io || !userId) return;
  io.to(`user:${String(userId)}`).emit('progress:updated', payload);
}

module.exports = {
  createSocketServer,
  emitNotificationToUser,
  emitProgressUpdateToUser
};
