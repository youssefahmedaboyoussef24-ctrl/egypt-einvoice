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
exports.Logger = void 0;
const electron_1 = require("electron");
const winston = __importStar(require("winston"));
const path = __importStar(require("path"));
class Logger {
    constructor(serviceName = 'Main') {
        this.serviceName = serviceName;
        const logsPath = path.join(electron_1.app.getPath('userData'), 'logs');
        this.logger = winston.createLogger({
            level: 'info',
            format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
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
    static getInstance(serviceName) {
        if (!Logger.instance) {
            Logger.instance = new Logger(serviceName);
        }
        if (serviceName && Logger.instance.serviceName !== serviceName) {
            Logger.instance.setServiceName(serviceName);
        }
        return Logger.instance;
    }
    setServiceName(name) {
        this.serviceName = name;
        this.logger.defaultMeta = { service: name };
    }
    info(message, meta) {
        this.logger.info(message, { ...meta, service: this.serviceName });
    }
    error(message, meta) {
        this.logger.error(message, { ...meta, service: this.serviceName });
    }
    warn(message, meta) {
        this.logger.warn(message, { ...meta, service: this.serviceName });
    }
    debug(message, meta) {
        this.logger.debug(message, { ...meta, service: this.serviceName });
    }
}
exports.Logger = Logger;
