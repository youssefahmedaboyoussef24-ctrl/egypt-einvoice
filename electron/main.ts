import { app, BrowserWindow, dialog, crashReporter } from 'electron';
import * as path from 'path';
import * as isDev from 'electron-is-dev';
import { DatabaseService } from './services/database';
import { BackupService } from './services/backup';
import { UpdaterService } from './services/updater';
import { createMainMenu } from './menu';
import { setupIpcHandlers } from './services/ipc';
import { Logger } from './services/logger';

let mainWindow: BrowserWindow | null = null;
let dbService: DatabaseService | null = null;
let backupService: BackupService | null = null;

function createWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../dist_electron/preload.js')
    },
  });

  // Load app
  if (isDev) {
    // In development, load from Vite dev server
    mainWindow.loadURL('http://localhost:5173');
    // Open the DevTools.
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the built frontend
    mainWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'));
    
    // Ensure API requests go to local backend
    mainWindow.webContents.session.webRequest.onBeforeRequest({ urls: ['http://localhost:3000/*'] }, 
      (details, callback) => {
        callback({ cancel: false });
    });
  }

  // Create and set the application menu
  if (mainWindow) {
    createMainMenu(mainWindow);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Start backend server
async function startBackendServer() {
  const { spawn } = require('child_process');
  const backendPath = path.join(__dirname, '../backend');
  
  // Set environment variables
  const env = {
    ...process.env,
    DATABASE_URL: `file:${path.join(app.getPath('userData'), 'database.sqlite')}`,
    PORT: '3000',
    NODE_ENV: 'production'
  };

  // Start backend server
  const backend = spawn('npm', ['run', 'start'], {
    cwd: backendPath,
    env: env,
    shell: true
  });

  backend.stdout.on('data', (data: Buffer) => {
    // Forward stdout to console
    console.log(`Backend stdout: ${data}`);
  });

  backend.stderr.on('data', (data: Buffer) => {
    // Forward stderr to console
    console.error(`Backend stderr: ${data}`);
  });

  // Wait for server to start
  await new Promise((resolve) => setTimeout(resolve, 2000));
}

// Initialize database and create window when Electron is ready
app.whenReady().then(async () => {
  try {
    // Start backend server
    await startBackendServer();
    
    // Initialize database service
    dbService = DatabaseService.getInstance();
    
    // Initialize crash reporter
    crashReporter.start({
      productName: 'Egyptian E-Invoicing System',
      companyName: 'Egyptian E-Invoicing',
      submitURL: 'your-crash-report-url', // Replace with actual crash reporting endpoint
      uploadToServer: true
    });

    // Configure auto-updater
    if (!isDev) {
      const { autoUpdater } = require('electron-updater');
      await autoUpdater.checkForUpdatesAndNotify();
    }

    dbService = DatabaseService.getInstance();
    backupService = BackupService.getInstance();
    backupService.scheduleBackups();
    createWindow();
    setupIpcHandlers();
  } catch (error) {
    if (error instanceof Error) {
      console.error('Error initializing app:', error.message);
      dialog.showErrorBox('Initialization Error', 'Failed to initialize the application.');
    }
    app.quit();
  }
});

// Quit when all windows are closed.
app.on('window-all-closed', async () => {
  // Close database connection before quitting
  if (dbService) {
    dbService.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});