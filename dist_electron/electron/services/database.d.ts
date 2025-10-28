import * as sqlite3 from 'sqlite3';
export declare class DatabaseService {
    private static instance;
    private db;
    private dbPath;
    private constructor();
    backup(backupPath: string): Promise<void>;
    private closeDatabase;
    private initializeTables;
    static getInstance(): DatabaseService;
    executeQuery(sql: string, params?: any[]): Promise<any>;
    getDb(): sqlite3.Database;
    createBackup(backupPath: string): Promise<boolean>;
    close(): Promise<void>;
}
