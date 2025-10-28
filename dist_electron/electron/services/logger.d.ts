export declare class Logger {
    private static instance;
    private logger;
    private serviceName;
    private constructor();
    static getInstance(serviceName?: string): Logger;
    setServiceName(name: string): void;
    info(message: string, meta?: Record<string, unknown>): void;
    error(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    debug(message: string, meta?: Record<string, unknown>): void;
}
