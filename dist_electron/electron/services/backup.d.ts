export declare class BackupService {
    private static instance;
    private backupDir;
    private db;
    private constructor();
    static getInstance(): BackupService;
    createBackup(): Promise<string>;
    private cleanOldBackups;
    scheduleBackups(): void;
}
