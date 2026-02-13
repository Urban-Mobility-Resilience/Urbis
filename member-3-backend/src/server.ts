import dotenv from 'dotenv';
import app from './app';
import prisma from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize services
async function initializeServices() {
  try {
    // Connect to Redis
    await connectRedis();
    console.log('✅ Redis connected successfully');
  } catch (error) {
    console.error('⚠️  Redis connection failed, continuing without cache:', error);
    // Continue without Redis - graceful degradation
  }
}

// Start server
const server = app.listen(PORT, async () => {
  console.log(`🚀 M3 Backend server running on port ${PORT}`);
  console.log(`📝 Environment: ${NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🔑 Auth endpoints: http://localhost:${PORT}/api/auth/*`);
  console.log(`🤖 ML API proxy: http://localhost:${PORT}/api/ml/*`);

  // Initialize services after server starts
  await initializeServices();
});

// Graceful shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Received shutdown signal, closing server gracefully...');

  server.close(async () => {
    console.log('✅ HTTP server closed');

    try {
      // Disconnect Redis
      await disconnectRedis();
      console.log('✅ Redis connection closed');

      // Disconnect database
      await prisma.$disconnect();
      console.log('✅ Database connection closed');

      process.exit(0);
    } catch (error) {
      console.error('❌ Error during shutdown:', error);
      process.exit(1);
    }
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('⚠️  Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});
