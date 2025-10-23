import { app } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

class Logger {
  private logPath: string;

  constructor() {
    this.logPath = path.join(app.getPath('userData'), 'logs.txt');
  }

  log(message: string, type: 'info' | 'error' = 'info') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${type.toUpperCase()}] ${message}\n`;
    
    console.log(logMessage);
    
    fs.appendFileSync(this.logPath, logMessage);
  }

  error(message: string, error?: Error) {
    const errorMessage = error ? `${message}: ${error.message}\n${error.stack}` : message;
    this.log(errorMessage, 'error');
  }
}

export const logger = new Logger();