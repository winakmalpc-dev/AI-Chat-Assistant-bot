// server.ts - Next.js Standalone + Socket.IO
import { setupSocket } from '@/lib/socket';
import { createServer } from 'http';
import { Server } from 'socket.io';
import next from 'next';

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);
const hostname = process.env.HOSTNAME || (dev ? '127.0.0.1' : '0.0.0.0');

// Custom server with Socket.IO integration
async function createCustomServer() {
  try {
    console.log(`🚀 Starting server in ${dev ? 'development' : 'production'} mode...`);
    console.log(`📍 Hostname: ${hostname}`);
    console.log(`🔌 Port: ${port}`);

    // Create Next.js app
    const nextApp = next({ 
      dev,
      dir: process.cwd(),
      hostname,
      port,
      // In production, use the current directory where .next is located
      conf: dev ? undefined : { 
        distDir: './.next',
        hostname,
        port,
      }
    });

    await nextApp.prepare();
    const handle = nextApp.getRequestHandler();

    // Create HTTP server that will handle both Next.js and Socket.IO
    const server = createServer((req, res) => {
      // Add security headers
      res.setHeader('X-Powered-By', 'AI Chat Assistant');
      
      // Skip socket.io requests from Next.js handler
      if (req.url?.startsWith('/api/socketio')) {
        return;
      }
      
      // Handle request with Next.js
      handle(req, res);
    });

    // Setup Socket.IO with production-ready configuration
    const corsOrigin = dev 
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : process.env.CORS_ORIGIN?.split(',') || [];

    const io = new Server(server, {
      path: '/api/socketio',
      cors: {
        origin: corsOrigin.length > 0 ? corsOrigin : "*",
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    setupSocket(io);

    // Graceful shutdown handling
    const gracefulShutdown = (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
      
      server.close(() => {
        console.log('✅ HTTP server closed');
        io.close(() => {
          console.log('✅ Socket.IO server closed');
          process.exit(0);
        });
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('❌ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Start the server
    server.listen(port, hostname, () => {
      const protocol = dev ? 'http' : 'https';
      console.log(`> ✅ Ready on ${protocol}://${hostname}:${port}`);
      console.log(`> 🔌 Socket.IO server running at ${protocol}://${hostname}:${port}/api/socketio`);
      console.log(`> 🌍 Environment: ${dev ? 'Development' : 'Production'}`);
      
      if (dev) {
        console.log(`> 🛠️  Development mode with hot reload enabled`);
      }
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      gracefulShutdown('uncaughtException');
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('unhandledRejection');
    });

  } catch (err) {
    console.error('❌ Server startup error:', err);
    process.exit(1);
  }
}

// Start the server
createCustomServer();
