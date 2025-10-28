"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdaterService = void 0;
const electron_updater_1 = require("electron-updater");
const electron_1 = require("electron");
const logger_1 = require("./logger");
class UpdaterService {
    constructor(mainWindow) {
        this.mainWindow = mainWindow;
        this.logger = logger_1.Logger.getInstance('UpdaterService');
        this.setupAutoUpdater();
    }
    static getInstance(mainWindow) {
        if (!UpdaterService.instance) {
            UpdaterService.instance = new UpdaterService(mainWindow);
        }
        return UpdaterService.instance;
    }
    setupAutoUpdater() {
        electron_updater_1.autoUpdater.logger = this.logger;
        electron_updater_1.autoUpdater.on('checking-for-update', () => {
            this.sendStatusToWindow('التحقق من التحديثات...');
        });
        electron_updater_1.autoUpdater.on('update-available', (info) => {
            this.sendStatusToWindow('يتوفر تحديث جديد!');
            electron_1.dialog.showMessageBox(this.mainWindow, {
                type: 'info',
                title: 'تحديث جديد',
                message: 'يتوفر تحديث جديد. هل تريد التحديث الآن؟',
                buttons: ['نعم', 'لا']
            }).then(result => {
                if (result.response === 0) {
                    electron_updater_1.autoUpdater.downloadUpdate();
                }
            });
        });
        electron_updater_1.autoUpdater.on('update-not-available', () => {
            this.sendStatusToWindow('التطبيق محدث');
        });
        electron_updater_1.autoUpdater.on('download-progress', (progressObj) => {
            this.sendStatusToWindow(`جاري التحميل ${Math.round(progressObj.percent)}%`);
        });
        electron_updater_1.autoUpdater.on('update-downloaded', () => {
            electron_1.dialog.showMessageBox(this.mainWindow, {
                type: 'info',
                title: 'تحديث جاهز',
                message: 'تم تحميل التحديث. سيتم إعادة تشغيل التطبيق للتثبيت.',
                buttons: ['إعادة التشغيل الآن', 'لاحقاً']
            }).then(result => {
                if (result.response === 0) {
                    electron_updater_1.autoUpdater.quitAndInstall();
                }
            });
        });
        electron_updater_1.autoUpdater.on('error', (err) => {
            this.logger.error('خطأ في التحديث', { error: err.message });
            this.sendStatusToWindow(`خطأ في التحديث: ${err.message}`);
        });
    }
    sendStatusToWindow(message) {
        this.mainWindow.webContents.send('update-status', message);
    }
    checkForUpdates() {
        if (electron_1.app.isPackaged) {
            electron_updater_1.autoUpdater.checkForUpdates();
        }
    }
}
exports.UpdaterService = UpdaterService;
