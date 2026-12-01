import http from 'node:http';
import { Server } from 'socket.io';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { setupSocket } from './config/socket.js';
import { env } from './config/env.js';
import { seedDemoData } from './utils/seed.js';

async function bootstrap() {
  await connectDB();
  if (process.env.SEED_DEMO === 'true') {
    await seedDemoData();
  }

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: env.clientUrl.split(',').map((url) => url.trim()), credentials: true },
  });
  const onlineUsers = setupSocket(io);
  app.set('io', io);
  app.set('onlineUsers', onlineUsers);

  httpServer.listen(env.port, () => {
    console.log(`Verve API listening on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    console.log('Shutting down Verve API...');
    io.close();
    httpServer.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
  console.error('Failed to start Verve API:', error);
  process.exit(1);
});
