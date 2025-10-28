"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const isDev = __importStar(require("electron-is-dev"));
const database_1 = require("./services/database");
const backup_1 = require("./services/backup");
const menu_1 = require("./menu");
const ipc_1 = require("./services/ipc");
let mainWindow = null;
let dbService = null;
let backupService = null;
function createWindow() {
    // Create the browser window.
    mainWindow = new electron_1.BrowserWindow({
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
    }
    else {
        // In production, load the built frontend
        mainWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'));
        // Ensure API requests go to local backend
        mainWindow.webContents.session.webRequest.onBeforeRequest({ urls: ['http://localhost:3000/*'] }, (details, callback) => {
            callback({ cancel: false });
        });
    }
    // Create and set the application menu
    if (mainWindow) {
        (0, menu_1.createMainMenu)(mainWindow);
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
        DATABASE_URL: `file:${path.join(electron_1.app.getPath('userData'), 'database.sqlite')}`,
        PORT: '3000',
        NODE_ENV: 'production'
    };
    // Start backend server
    const backend = spawn('npm', ['run', 'start'], {
        cwd: backendPath,
        env: env,
        shell: true
    });
    backend.stdout.on('data', (data) => {
        // Forward stdout to console
        console.log(`Backend stdout: ${data}`);
    });
    backend.stderr.on('data', (data) => {
        // Forward stderr to console
        console.error(`Backend stderr: ${data}`);
    });
    // Wait for server to start
    await new Promise((resolve) => setTimeout(resolve, 2000));
}
// Initialize database and create window when Electron is ready
electron_1.app.whenReady().then(async () => {
    try {
        // Start backend server
        await startBackendServer();
        // Initialize database service
        dbService = database_1.DatabaseService.getInstance();
        // Initialize crash reporter
        electron_1.crashReporter.start({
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
        dbService = database_1.DatabaseService.getInstance();
        backupService = backup_1.BackupService.getInstance();
        backupService.scheduleBackups();
        createWindow();
        (0, ipc_1.setupIpcHandlers)();
    }
    catch (error) {
        if (error instanceof Error) {
            console.error('Error initializing app:', error.message);
            electron_1.dialog.showErrorBox('Initialization Error', 'Failed to initialize the application.');
        }
        electron_1.app.quit();
    }
});
// Quit when all windows are closed.
electron_1.app.on('window-all-closed', async () => {
    // Close database connection before quitting
    if (dbService) {
        dbService.close();
    }
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});
