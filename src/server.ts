import http from 'http';
import dotenv from 'dotenv';
import app from './app';
import sequelize from './config/database';
import redisClient from './config/redis';
import { initializeSocket } from './config/socket';
import logger from './utils/logger.util';

// Load environment variables
dotenv.config();

const PORT = parseInt(process.env.PORT || '5000', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
initializeSocket(server);

/**
 * Start server
 */
const startServer = async (): Promise<void> => {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('✓ Database connection established successfully');

    // Sync database models (only in development)
    if (NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      logger.info('✓ Database models synchronized');
    }

    // Test Redis connection
    await redisClient.ping();
    logger.info('✓ Redis connection established successfully');

    // Start listening
    server.listen(PORT, '0.0.0.0', () => {
      logger.info('═══════════════════════════════════════');
      logger.info(`🚀 Server running in ${NODE_ENV} mode`);
      logger.info(`🌐 Server listening on port ${PORT}`);
      logger.info(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      logger.info(`❤️  Health Check: http://localhost:${PORT}/health`);
      logger.info('═══════════════════════════════════════');
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown
 */
const gracefulShutdown = async (signal: string): Promise<void> => {
  logger.info(`\n${signal} signal received: closing HTTP server`);

  server.close(async () => {
    logger.info('HTTP server closed');

    try {
      // Close database connection
      await sequelize.close();
      logger.info('Database connection closed');

      // Close Redis connection
      await redisClient.quit();
      logger.info('Redis connection closed');

      logger.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown:', error);
      process.exit(1);
    }
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

/**
 * Handle process events
 */
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Start the server
startServer();

export default server;
