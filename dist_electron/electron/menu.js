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
exports.createMainMenu = createMainMenu;
const electron_1 = require("electron");
const database_1 = require("./services/database");
const electron_updater_1 = require("electron-updater");
const isDev = __importStar(require("electron-is-dev"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
function createMainMenu(mainWindow) {
    const template = [
        {
            label: 'ملف',
            submenu: [
                {
                    label: 'تصدير قاعدة البيانات',
                    click: async () => {
                        const { filePath } = await electron_1.dialog.showSaveDialog(mainWindow, {
                            title: 'تصدير قاعدة البيانات',
                            defaultPath: 'database-backup.sqlite',
                            filters: [
                                { name: 'SQLite Database', extensions: ['sqlite'] }
                            ]
                        });
                        if (filePath) {
                            const dbService = database_1.DatabaseService.getInstance();
                            const success = await dbService.createBackup(filePath);
                            if (success) {
                                electron_1.dialog.showMessageBox(mainWindow, {
                                    type: 'info',
                                    title: 'نجاح',
                                    message: 'تم تصدير قاعدة البيانات بنجاح'
                                });
                            }
                            else {
                                electron_1.dialog.showErrorBox('خطأ', 'فشل تصدير قاعدة البيانات');
                            }
                        }
                    }
                },
                {
                    label: 'استيراد قاعدة البيانات',
                    click: async () => {
                        const { filePaths } = await electron_1.dialog.showOpenDialog(mainWindow, {
                            title: 'استيراد قاعدة البيانات',
                            filters: [
                                { name: 'SQLite Database', extensions: ['sqlite'] }
                            ],
                            properties: ['openFile']
                        });
                        if (filePaths && filePaths[0]) {
                            const response = await electron_1.dialog.showMessageBox(mainWindow, {
                                type: 'warning',
                                title: 'تأكيد',
                                message: 'سيؤدي هذا إلى استبدال قاعدة البيانات الحالية. هل أنت متأكد؟',
                                buttons: ['نعم', 'لا'],
                                defaultId: 1
                            });
                            if (response.response === 0) {
                                const dbService = database_1.DatabaseService.getInstance();
                                dbService.close();
                                const userDataPath = electron_1.app.getPath('userData');
                                const dbPath = path.join(userDataPath, 'database.sqlite');
                                try {
                                    fs.copyFileSync(filePaths[0], dbPath);
                                    electron_1.app.relaunch();
                                    electron_1.app.exit();
                                }
                                catch (error) {
                                    electron_1.dialog.showErrorBox('خطأ', 'فشل استيراد قاعدة البيانات');
                                }
                            }
                        }
                    }
                },
                { type: 'separator' },
                { role: 'quit', label: 'خروج' }
            ]
        },
        {
            label: 'تحرير',
            submenu: [
                { role: 'undo', label: 'تراجع' },
                { role: 'redo', label: 'إعادة' },
                { type: 'separator' },
                { role: 'cut', label: 'قص' },
                { role: 'copy', label: 'نسخ' },
                { role: 'paste', label: 'لصق' }
            ]
        },
        {
            label: 'عرض',
            submenu: [
                { role: 'reload', label: 'إعادة تحميل' },
                { role: 'toggleDevTools', label: 'أدوات المطور' },
                { type: 'separator' },
                { role: 'resetZoom', label: 'حجم طبيعي' },
                { role: 'zoomIn', label: 'تكبير' },
                { role: 'zoomOut', label: 'تصغير' },
                { type: 'separator' },
                { role: 'togglefullscreen', label: 'ملء الشاشة' }
            ]
        },
        {
            label: 'مساعدة',
            submenu: [
                {
                    label: 'الدليل المرجعي',
                    click: () => {
                        mainWindow.webContents.send('open-documentation');
                    }
                },
                {
                    label: 'التحقق من التحديثات',
                    click: () => {
                        if (!isDev) {
                            electron_updater_1.autoUpdater.checkForUpdatesAndNotify();
                        }
                    }
                },
                {
                    label: 'سجل الأخطاء',
                    click: async () => {
                        const userDataPath = electron_1.app.getPath('userData');
                        const logsPath = path.join(userDataPath, 'logs');
                        await electron_1.dialog.showOpenDialog(mainWindow, {
                            defaultPath: logsPath,
                            properties: ['openDirectory']
                        });
                    }
                },
                { type: 'separator' },
                {
                    label: 'حول التطبيق',
                    click: () => {
                        electron_1.dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'حول التطبيق',
                            message: 'نظام الفواتير الإلكترونية المصري',
                            detail: `الإصدار ${electron_1.app.getVersion()}\nجميع الحقوق محفوظة © 2024`
                        });
                    }
                }
            ]
        }
    ];
    const menu = electron_1.Menu.buildFromTemplate(template);
    electron_1.Menu.setApplicationMenu(menu);
}
