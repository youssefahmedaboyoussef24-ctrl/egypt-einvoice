import app from './app';
import env from './config/env';
import logger from './config/logger';
import { WebSocket, WebSocketServer } from 'ws';

const port = env.PORT || 5000;

const server = app.listen(port, '0.0.0.0', () => {
  logger.info(`🚀 Server running on port ${port} in ${env.NODE_ENV} mode`);
  logger.info(`Health check: http://localhost:${port}/health`);
  logger.info(`API Documentation: http://localhost:${port}/api-docs`);
});

// إعداد WebSocket
const wss = new WebSocketServer({ server });

wss.on('connection', (ws: WebSocket) => {
  logger.info('New WebSocket connection established');
  
  ws.on('message', (message: string) => {
    logger.debug('Received message:', message);
  });

  ws.on('close', () => {
    logger.info('Client disconnected');
  });

  // إرسال رسالة ترحيب
  ws.send(JSON.stringify({ type: 'connection', message: 'Connected to WebSocket server' }));
});

process.on('unhandledRejection', (err: Error) => {
  logger.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});