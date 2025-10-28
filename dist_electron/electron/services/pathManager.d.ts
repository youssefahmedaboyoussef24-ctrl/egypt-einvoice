export declare class PathManager {
    private static instance;
    private readonly databasesPath;
    private readonly backupsPath;
    private constructor();
    static getInstance(): PathManager;
    private initializePaths;
    private createDirectoryWithReadme;
    getDatabasesPath(): string;
    getBackupsPath(): string;
    getDatabasePath(companyName: string): string;
}
