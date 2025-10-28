import { BrowserWindow } from 'electron';
export declare class UpdaterService {
    private static instance;
    private mainWindow;
    private logger;
    private constructor();
    static getInstance(mainWindow: BrowserWindow): UpdaterService;
    private setupAutoUpdater;
    private sendStatusToWindow;
    checkForUpdates(): void;
}
