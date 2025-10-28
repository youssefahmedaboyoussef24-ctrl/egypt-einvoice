"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
var winston_1 = require("winston");
var winston_daily_rotate_file_1 = require("winston-daily-rotate-file");
var path_1 = require("path");
var config_1 = require("../config");
var combine = winston_1.format.combine, timestamp = winston_1.format.timestamp, json = winston_1.format.json, errors = winston_1.format.errors, colorize = winston_1.format.colorize, printf = winston_1.format.printf;
var customFormat = printf(function (_a) {
    var level = _a.level, message = _a.message, timestamp = _a.timestamp, metadata = __rest(_a, ["level", "message", "timestamp"]);
    var msg = "".concat(timestamp, " [").concat(level, "]: ").concat(message);
    if (Object.keys(metadata).length > 0) {
        msg += " ".concat(JSON.stringify(metadata));
    }
    return msg;
});
var logger = (0, winston_1.createLogger)({
    level: process.env.LOG_LEVEL || 'info',
    format: combine(timestamp(), errors({ stack: true }), json()),
    transports: [
        new winston_daily_rotate_file_1.default({
            filename: path_1.default.join(config_1.default.logDir, 'error-%DATE%.log'),
            datePattern: 'YYYY-MM-DD',
            level: 'error',
            maxSize: '20m',
            maxFiles: '14d',
            zippedArchive: true
        }),
        new winston_daily_rotate_file_1.default({
            filename: path_1.default.join(config_1.default.logDir, 'app-%DATE%.log'),
            datePattern: 'YYYY-MM-DD',
            maxSize: '20m',
            maxFiles: '14d',
            zippedArchive: true
        })
    ]
});
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston_1.transports.Console({
        format: combine(colorize(), customFormat),
    }));
}
exports.default = logger;
