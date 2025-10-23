import { Menu, MenuItemConstructorOptions, BrowserWindow, dialog, app } from 'electron';
import { DatabaseService } from './services/database';
import { autoUpdater } from 'electron-updater';
import * as isDev from 'electron-is-dev';
import * as path from 'path';
import * as fs from 'fs';

export function createMainMenu(mainWindow: BrowserWindow): void {
  const template: MenuItemConstructorOptions[] = [
    {
      label: 'ملف',
      submenu: [
        {
          label: 'تصدير قاعدة البيانات',
          click: async () => {
            const { filePath } = await dialog.showSaveDialog(mainWindow, {
              title: 'تصدير قاعدة البيانات',
              defaultPath: 'database-backup.sqlite',
              filters: [
                { name: 'SQLite Database', extensions: ['sqlite'] }
              ]
            });
            if (filePath) {
              const dbService = DatabaseService.getInstance();
              const success = await dbService.createBackup(filePath);
              if (success) {
                dialog.showMessageBox(mainWindow, {
                  type: 'info',
                  title: 'نجاح',
                  message: 'تم تصدير قاعدة البيانات بنجاح'
                });
              } else {
                dialog.showErrorBox('خطأ', 'فشل تصدير قاعدة البيانات');
              }
            }
          }
        },
        {
          label: 'استيراد قاعدة البيانات',
          click: async () => {
            const { filePaths } = await dialog.showOpenDialog(mainWindow, {
              title: 'استيراد قاعدة البيانات',
              filters: [
                { name: 'SQLite Database', extensions: ['sqlite'] }
              ],
              properties: ['openFile']
            });
            if (filePaths && filePaths[0]) {
              const response = await dialog.showMessageBox(mainWindow, {
                type: 'warning',
                title: 'تأكيد',
                message: 'سيؤدي هذا إلى استبدال قاعدة البيانات الحالية. هل أنت متأكد؟',
                buttons: ['نعم', 'لا'],
                defaultId: 1
              });
              
              if (response.response === 0) {
                const dbService = DatabaseService.getInstance();
                dbService.close();
                const userDataPath = app.getPath('userData');
                const dbPath = path.join(userDataPath, 'database.sqlite');
                try {
                  fs.copyFileSync(filePaths[0], dbPath);
                  app.relaunch();
                  app.exit();
                } catch (error) {
                  dialog.showErrorBox('خطأ', 'فشل استيراد قاعدة البيانات');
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
              autoUpdater.checkForUpdatesAndNotify();
            }
          }
        },
        {
          label: 'سجل الأخطاء',
          click: async () => {
            const userDataPath = app.getPath('userData');
            const logsPath = path.join(userDataPath, 'logs');
            await dialog.showOpenDialog(mainWindow, {
              defaultPath: logsPath,
              properties: ['openDirectory']
            });
          }
        },
        { type: 'separator' },
        {
          label: 'حول التطبيق',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'حول التطبيق',
              message: 'نظام الفواتير الإلكترونية المصري',
              detail: `الإصدار ${app.getVersion()}\nجميع الحقوق محفوظة © 2024`
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}