import { app } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

export class PathManager {
    private static instance: PathManager;
    private readonly databasesPath: string;
    private readonly backupsPath: string;

    private constructor() {
        // تحديد المسار الرئيسي للبرنامج
        const appPath = isDevelopment() ? process.cwd() : path.dirname(app.getPath('exe'));
        
        // إنشاء المسارات
        this.databasesPath = path.join(appPath, 'databases');
        this.backupsPath = path.join(appPath, 'backups');
        
        // إنشاء المجلدات إذا لم تكن موجودة
        this.initializePaths();
    }

    public static getInstance(): PathManager {
        if (!PathManager.instance) {
            PathManager.instance = new PathManager();
        }
        return PathManager.instance;
    }

    private initializePaths() {
        this.createDirectoryWithReadme(this.databasesPath, 
            'مجلد قواعد البيانات\n' +
            '=================\n\n' +
            'يحتوي هذا المجلد على قواعد بيانات الشركات.\n' +
            'كل ملف .db يمثل قاعدة بيانات شركة واحدة.\n' +
            'يمكنك عمل نسخة احتياطية من هذا المجلد للحفاظ على بياناتك.\n'
        );

        this.createDirectoryWithReadme(this.backupsPath,
            'مجلد النسخ الاحتياطية\n' +
            '==================\n\n' +
            'يحتوي هذا المجلد على النسخ الاحتياطية التلقائية لقواعد البيانات.\n' +
            'يتم إنشاء نسخة احتياطية جديدة كل يوم تلقائياً.\n'
        );
    }

    private createDirectoryWithReadme(dirPath: string, readmeContent: string) {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
            
            // إنشاء ملف README
            const readmePath = path.join(dirPath, 'README.txt');
            fs.writeFileSync(readmePath, readmeContent, 'utf8');
        }
    }

    public getDatabasesPath(): string {
        return this.databasesPath;
    }

    public getBackupsPath(): string {
        return this.backupsPath;
    }

    public getDatabasePath(companyName: string): string {
        const dbName = `einvoice_${companyName.toLowerCase().replace(/\s+/g, '_')}.db`;
        return path.join(this.databasesPath, dbName);
    }
}

function isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development' || process.env.DEBUG_PROD === 'true';
}