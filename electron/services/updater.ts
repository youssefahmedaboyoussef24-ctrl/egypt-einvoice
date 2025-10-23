import { autoUpdater } from 'electron-updater';
import { app, BrowserWindow, dialog } from 'electron';
import { Logger } from './logger';

export class UpdaterService {
    private static instance: UpdaterService;
    private mainWindow: BrowserWindow;
    private logger: Logger;

    private constructor(mainWindow: BrowserWindow) {
        this.mainWindow = mainWindow;
        this.logger = Logger.getInstance('UpdaterService');
        this.setupAutoUpdater();
    }

    public static getInstance(mainWindow: BrowserWindow): UpdaterService {
        if (!UpdaterService.instance) {
            UpdaterService.instance = new UpdaterService(mainWindow);
        }
        return UpdaterService.instance;
    }

    private setupAutoUpdater() {
        autoUpdater.logger = this.logger;

        autoUpdater.on('checking-for-update', () => {
            this.sendStatusToWindow('التحقق من التحديثات...');
        });

        autoUpdater.on('update-available', (info) => {
            this.sendStatusToWindow('يتوفر تحديث جديد!');
            dialog.showMessageBox(this.mainWindow, {
                type: 'info',
                title: 'تحديث جديد',
                message: 'يتوفر تحديث جديد. هل تريد التحديث الآن؟',
                buttons: ['نعم', 'لا']
            }).then(result => {
                if (result.response === 0) {
                    autoUpdater.downloadUpdate();
                }
            });
        });

        autoUpdater.on('update-not-available', () => {
            this.sendStatusToWindow('التطبيق محدث');
        });

        autoUpdater.on('download-progress', (progressObj) => {
            this.sendStatusToWindow(`جاري التحميل ${Math.round(progressObj.percent)}%`);
        });

        autoUpdater.on('update-downloaded', () => {
            dialog.showMessageBox(this.mainWindow, {
                type: 'info',
                title: 'تحديث جاهز',
                message: 'تم تحميل التحديث. سيتم إعادة تشغيل التطبيق للتثبيت.',
                buttons: ['إعادة التشغيل الآن', 'لاحقاً']
            }).then(result => {
                if (result.response === 0) {
                    autoUpdater.quitAndInstall();
                }
            });
        });

        autoUpdater.on('error', (err) => {
            this.logger.error('خطأ في التحديث', { error: err.message });
            this.sendStatusToWindow(`خطأ في التحديث: ${err.message}`);
        });
    }

    private sendStatusToWindow(message: string) {
        this.mainWindow.webContents.send('update-status', message);
    }

    public checkForUpdates() {
        if (app.isPackaged) {
            autoUpdater.checkForUpdates();
        }
    }
}