import { app } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { DatabaseService } from './database';

export class BackupService {
    private static instance: BackupService;
    private backupDir: string;
    private db: DatabaseService;
    
    private constructor() {
        this.db = DatabaseService.getInstance();
        this.backupDir = path.join(app.getPath('userData'), 'backups');
        
        // Create backup directory if it doesn't exist
        if (!fs.existsSync(this.backupDir)) {
            fs.mkdirSync(this.backupDir, { recursive: true });
        }
    }

    public static getInstance(): BackupService {
        if (!BackupService.instance) {
            BackupService.instance = new BackupService();
        }
        return BackupService.instance;
    }

    public async createBackup(): Promise<string> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(this.backupDir, `backup-${timestamp}.sqlite`);
        
        try {
            // Create a backup using DatabaseService
            const success = await this.db.createBackup(backupPath);
            if (!success) {
                throw new Error('Backup creation failed');
            }
            
            // Keep only last 5 backups
            await this.cleanOldBackups();
            
            return backupPath;
        } catch (error) {
            console.error('Backup failed:', error);
            throw error;
        }
    }

    private async cleanOldBackups(): Promise<void> {
        const files = fs.readdirSync(this.backupDir);
        const backupFiles = files
            .filter(file => file.startsWith('backup-'))
            .sort((a, b) => b.localeCompare(a)); // Sort descending
        
        // Keep only last 5 backups
        const filesToDelete = backupFiles.slice(5);
        
        for (const file of filesToDelete) {
            fs.unlinkSync(path.join(this.backupDir, file));
        }
    }

    // Schedule automatic backups
    public scheduleBackups(): void {
        // Create backup every 24 hours
        setInterval(() => {
            this.createBackup()
                .then(() => console.log('Automatic backup created'))
                .catch(err => console.error('Automatic backup failed:', err));
        }, 24 * 60 * 60 * 1000);
        
        // Create initial backup
        this.createBackup()
            .then(() => console.log('Initial backup created'))
            .catch(err => console.error('Initial backup failed:', err));
    }
}