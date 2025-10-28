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
exports.BackupService = void 0;
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const database_1 = require("./database");
class BackupService {
    constructor() {
        this.db = database_1.DatabaseService.getInstance();
        this.backupDir = path.join(electron_1.app.getPath('userData'), 'backups');
        // Create backup directory if it doesn't exist
        if (!fs.existsSync(this.backupDir)) {
            fs.mkdirSync(this.backupDir, { recursive: true });
        }
    }
    static getInstance() {
        if (!BackupService.instance) {
            BackupService.instance = new BackupService();
        }
        return BackupService.instance;
    }
    async createBackup() {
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
        }
        catch (error) {
            console.error('Backup failed:', error);
            throw error;
        }
    }
    async cleanOldBackups() {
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
    scheduleBackups() {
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
exports.BackupService = BackupService;
