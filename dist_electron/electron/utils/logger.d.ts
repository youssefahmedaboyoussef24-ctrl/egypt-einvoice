declare class Logger {
    private logPath;
    constructor();
    log(message: string, type?: 'info' | 'error'): void;
    error(message: string, error?: Error): void;
}
export declare const logger: Logger;
export {};
