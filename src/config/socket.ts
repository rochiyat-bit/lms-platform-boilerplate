import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger.util';

let io: Server;

/**
 * Initialize Socket.io server
 */
export const initializeSocket = (server: HTTPServer): Server => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Authentication middleware
  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error: Token required'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as any;

      // Attach user info to socket
      socket.data.userId = decoded.id;
      socket.data.role = decoded.role;

      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId;
    logger.info(`User connected: ${userId} (${socket.id})`);

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Handle course room joins
    socket.on('join:course', (courseId: string) => {
      socket.join(`course:${courseId}`);
      logger.info(`User ${userId} joined course room: ${courseId}`);
    });

    // Handle course room leaves
    socket.on('leave:course', (courseId: string) => {
      socket.leave(`course:${courseId}`);
      logger.info(`User ${userId} left course room: ${courseId}`);
    });

    // Handle notification read
    socket.on('mark:read', (notificationId: string) => {
      logger.info(`User ${userId} marked notification ${notificationId} as read`);
      // Emit acknowledgment
      socket.emit('notification:marked', { notificationId });
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${userId} (${socket.id})`);
    });

    // Error handler
    socket.on('error', (error) => {
      logger.error('Socket error:', error);
    });
  });

  logger.info('Socket.io initialized successfully');
  return io;
};

/**
 * Get Socket.io instance
 */
export const getIO = (): Server => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

/**
 * Emit event to specific user
 */
export const emitToUser = (userId: string, event: string, data: any): void => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

/**
 * Emit event to course room
 */
export const emitToCourse = (courseId: string, event: string, data: any): void => {
  if (io) {
    io.to(`course:${courseId}`).emit(event, data);
  }
};

/**
 * Emit event to multiple users
 */
export const emitToUsers = (userIds: string[], event: string, data: any): void => {
  if (io) {
    userIds.forEach(userId => {
      io.to(`user:${userId}`).emit(event, data);
    });
  }
};

export default { initializeSocket, getIO, emitToUser, emitToCourse, emitToUsers };
