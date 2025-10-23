import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import * as url from 'url';
import * as fs from 'fs';
import { logger } from './electron/utils/logger';

// تحديد ما إذا كنا في بيئة التطوير أم لا
const isDev = process.env.NODE_ENV === 'development';

// النافذة الرئيسية للتطبيق
let mainWindow: BrowserWindow | null = null;

function createWindow() {
  logger.log('Creating window...');
  logger.log(`Is development: ${isDev}`);
  logger.log(`NODE_ENV: ${process.env.NODE_ENV}`);
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'نظام الفواتير الإلكترونية',
    icon: path.join(process.resourcesPath, 'build', 'icons', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      sandbox: true,
    },
    show: false, // سنظهر النافذة بعد اكتمال التحميل
    backgroundColor: '#ffffff',
  });

  // إظهار النافذة بشكل جميل عند اكتمال التحميل
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  let loadURL: string;
  
  if (isDev) {
    loadURL = 'http://localhost:5173';
  } else {
    // في وضع الإنتاج، نحمل الملفات من المجلد المثبت
    const htmlPath = path.join(__dirname, '..', 'dist', 'index.html');
    loadURL = url.format({
      pathname: htmlPath,
      protocol: 'file:',
      slashes: true,
      hash: ''
    });
  }

  logger.log(`Loading URL: ${loadURL}`);
  logger.log(`Current directory: ${__dirname}`);
  
  if (!isDev) {
    const htmlPath = path.join(__dirname, '..', 'dist', 'index.html');
    const distPath = path.join(__dirname, '..', 'dist');
    
    logger.log(`HTML path: ${htmlPath}`);
    logger.log(`Dist path: ${distPath}`);
    logger.log(`HTML exists: ${fs.existsSync(htmlPath)}`);
    logger.log(`Directory contents of dist: ${fs.existsSync(distPath) ? fs.readdirSync(distPath).join(', ') : 'directory not found'}`);
    logger.log(`Parent directory contents: ${fs.readdirSync(path.join(__dirname, '..')).join(', ')}`);
  }

    mainWindow.loadURL(loadURL)
    .then(() => {
      logger.log('Window loaded successfully');
      // Open DevTools in development mode
      if (isDev || process.argv.includes('--inspect')) {
        mainWindow?.webContents.openDevTools();
      }
    })
    .catch((err) => {
      logger.error('Failed to load window', err instanceof Error ? err : new Error(String(err)));
    });

  mainWindow.on('closed', () => {
    logger.log('Window closed');
    mainWindow = null;
  });
}

// إضافة معلومات حول البرنامج
const aboutInfo = {
  applicationName: 'Egyptian Tax Invoice System',
  applicationVersion: app.getVersion(),
  copyright: 'Copyright © 2025 Ahmed Youssef',
  credits: 'Developed by Ahmed Youssef',
  website: 'https://www.A-Y-SmartSolutions.com',
  mobile: '00201061167771',
};

app.setAboutPanelOptions(aboutInfo);

app.on('ready', () => {
  logger.log('App is ready');
  createWindow();
});

app.on('window-all-closed', () => {
  logger.log('All windows closed');
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  logger.log('App activated');
  if (mainWindow === null) {
    createWindow();
  }
});

// Handle any initialization errors
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error instanceof Error ? error : new Error(String(error)));
});

process.on('unhandledRejection', (error) => {
  logger.error('Unhandled rejection', error instanceof Error ? error : new Error(String(error)));
});