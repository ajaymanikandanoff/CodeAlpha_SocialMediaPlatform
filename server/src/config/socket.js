import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { env } from './env.js';

export function setupSocket(io) {
  const onlineUsers = new Map();

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token
        || (socket.handshake.headers.authorization || '').replace('Bearer ', '');
      if (!token) return next(new Error('Unauthorized'));
      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.id).select('_id');
      if (!user) return next(new Error('Unauthorized'));
      socket.userId = user._id.toString();
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    onlineUsers.set(socket.userId, socket.id);
    socket.join(`user:${socket.userId}`);
    socket.emit('notification:count', await Notification.countDocuments({
      recipient: socket.userId,
      read: false,
    }));

    socket.on('disconnect', () => {
      if (onlineUsers.get(socket.userId) === socket.id) onlineUsers.delete(socket.userId);
    });
  });

  return onlineUsers;
}
