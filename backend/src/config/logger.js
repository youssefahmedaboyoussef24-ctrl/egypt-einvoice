"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var winston_1 = require("winston");
var env_1 = require("./env");
var path = require("path");
// Define logs directory based on environment
function getLogsDir() {
    var baseDir = __dirname;
    // If running in Electron (main process)
    // Use a safer check for Electron environment
    if (process.versions && process.versions.electron) {
        try {
            var app = require('electron').app;
            baseDir = app.getPath('userData');
        }
        catch (_a) {
            // Not running in Electron
        }
    }
    var logsDir = path.join(baseDir, 'logs');
    // Ensure logs directory exists
    var fs = require('fs');
    if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
    }
    return logsDir;
}
var logsDir = getLogsDir();
var logFormat = winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json());
var logger = winston_1.default.createLogger({
    level: env_1.default.NODE_ENV === 'production' ? 'info' : 'debug',
    format: logFormat,
    transports: [
        new winston_1.default.transports.File({ filename: path.join(logsDir, 'error.log'), level: 'error' }),
        new winston_1.default.transports.File({ filename: path.join(logsDir, 'combined.log') }),
    ],
});
if (env_1.default.NODE_ENV !== 'production') {
    logger.add(new winston_1.default.transports.Console({
        format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple()),
    }));
}
exports.default = logger;
