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
const url = __importStar(require("url"));
const fs = __importStar(require("fs"));
const logger_1 = require("./electron/utils/logger");
// تحديد ما إذا كنا في بيئة التطوير أم لا
const isDev = process.env.NODE_ENV === 'development';
// النافذة الرئيسية للتطبيق
let mainWindow = null;
function createWindow() {
    logger_1.logger.log('Creating window...');
    logger_1.logger.log(`Is development: ${isDev}`);
    logger_1.logger.log(`NODE_ENV: ${process.env.NODE_ENV}`);
    mainWindow = new electron_1.BrowserWindow({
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
    let loadURL;
    if (isDev) {
        loadURL = 'http://localhost:5173';
    }
    else {
        // في وضع الإنتاج، نحمل الملفات من المجلد المثبت
        const htmlPath = path.join(__dirname, '..', 'dist', 'index.html');
        loadURL = url.format({
            pathname: htmlPath,
            protocol: 'file:',
            slashes: true,
            hash: ''
        });
    }
    logger_1.logger.log(`Loading URL: ${loadURL}`);
    logger_1.logger.log(`Current directory: ${__dirname}`);
    if (!isDev) {
        const htmlPath = path.join(__dirname, '..', 'dist', 'index.html');
        const distPath = path.join(__dirname, '..', 'dist');
        logger_1.logger.log(`HTML path: ${htmlPath}`);
        logger_1.logger.log(`Dist path: ${distPath}`);
        logger_1.logger.log(`HTML exists: ${fs.existsSync(htmlPath)}`);
        logger_1.logger.log(`Directory contents of dist: ${fs.existsSync(distPath) ? fs.readdirSync(distPath).join(', ') : 'directory not found'}`);
        logger_1.logger.log(`Parent directory contents: ${fs.readdirSync(path.join(__dirname, '..')).join(', ')}`);
    }
    mainWindow.loadURL(loadURL)
        .then(() => {
        logger_1.logger.log('Window loaded successfully');
        // Open DevTools in development mode
        if (isDev || process.argv.includes('--inspect')) {
            mainWindow?.webContents.openDevTools();
        }
    })
        .catch((err) => {
        logger_1.logger.error('Failed to load window', err instanceof Error ? err : new Error(String(err)));
    });
    mainWindow.on('closed', () => {
        logger_1.logger.log('Window closed');
        mainWindow = null;
    });
}
// إضافة معلومات حول البرنامج
const aboutInfo = {
    applicationName: 'Egyptian Tax Invoice System',
    applicationVersion: electron_1.app.getVersion(),
    copyright: 'Copyright © 2025 Ahmed Youssef',
    credits: 'Developed by Ahmed Youssef',
    website: 'https://www.A-Y-SmartSolutions.com',
    mobile: '00201061167771',
};
electron_1.app.setAboutPanelOptions(aboutInfo);
electron_1.app.on('ready', () => {
    logger_1.logger.log('App is ready');
    createWindow();
});
electron_1.app.on('window-all-closed', () => {
    logger_1.logger.log('All windows closed');
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    logger_1.logger.log('App activated');
    if (mainWindow === null) {
        createWindow();
    }
});
// Handle any initialization errors
process.on('uncaughtException', (error) => {
    logger_1.logger.error('Uncaught exception', error instanceof Error ? error : new Error(String(error)));
});
process.on('unhandledRejection', (error) => {
    logger_1.logger.error('Unhandled rejection', error instanceof Error ? error : new Error(String(error)));
});
