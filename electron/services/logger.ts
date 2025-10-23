import { app } from 'electron';
import * as winston from 'winston';
import * as path from 'path';

export class Logger {
    private static instance: Logger;
    private logger: winston.Logger;
    private serviceName: string;

    private constructor(serviceName: string = 'Main') {
        this.serviceName = serviceName;
        const logsPath = path.join(app.getPath('userData'), 'logs');

        this.logger = winston.createLogger({
            level: 'info',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            ),
            defaultMeta: { service: this.serviceName },
            transports: [
                new winston.transports.File({ 
                    filename: path.join(logsPath, 'error.log'), 
                    level: 'error' 
                }),
                new winston.transports.File({ 
                    filename: path.join(logsPath, 'combined.log')
                })
            ]
        });

        if (process.env.NODE_ENV !== 'production') {
            this.logger.add(new winston.transports.Console({
                format: winston.format.simple()
            }));
        }
    }

    public static getInstance(serviceName?: string): Logger {
        if (!Logger.instance) {
            Logger.instance = new Logger(serviceName);
        }
        if (serviceName && Logger.instance.serviceName !== serviceName) {
            Logger.instance.setServiceName(serviceName);
        }
        return Logger.instance;
    }

    public setServiceName(name: string): void {
        this.serviceName = name;
        this.logger.defaultMeta = { service: name };
    }

    public info(message: string, meta?: Record<string, unknown>): void {
        this.logger.info(message, { ...meta, service: this.serviceName });
    }

    public error(message: string, meta?: Record<string, unknown>): void {
        this.logger.error(message, { ...meta, service: this.serviceName });
    }

    public warn(message: string, meta?: Record<string, unknown>): void {
        this.logger.warn(message, { ...meta, service: this.serviceName });
    }

    public debug(message: string, meta?: Record<string, unknown>): void {
        this.logger.debug(message, { ...meta, service: this.serviceName });
    }
}