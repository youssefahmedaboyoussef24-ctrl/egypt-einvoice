import winston from 'winston';
import env from './env';
import * as path from 'path';

// Define logs directory based on environment
function getLogsDir() {
  let baseDir = __dirname;
  
  // If running in Electron (main process)
  // Use a safer check for Electron environment
  if (process.versions && process.versions.electron) {
    try {
      const { app } = require('electron');
      baseDir = app.getPath('userData');
    } catch {
      // Not running in Electron
    }
  }
  
  const logsDir = path.join(baseDir, 'logs');
  
  // Ensure logs directory exists
  const fs = require('fs');
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
  
  return logsDir;
}

const logsDir = getLogsDir();
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json()
);

const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: logFormat,
  transports: [
    new winston.transports.File({ filename: path.join(logsDir, 'error.log'), level: 'error' }),
    new winston.transports.File({ filename: path.join(logsDir, 'combined.log') }),
  ],
});

if (env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}

export default logger;