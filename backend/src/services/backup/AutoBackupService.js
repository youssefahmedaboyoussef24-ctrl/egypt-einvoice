"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoBackupService = void 0;
var events_1 = require("events");
var fs = require("fs");
var path = require("path");
var node_cron_1 = require("node-cron");
var zlib_1 = require("zlib");
var logger_1 = require("../../config/logger");
var AutoBackupService = /** @class */ (function (_super) {
    __extends(AutoBackupService, _super);
    function AutoBackupService(config, dbService, cryptoService) {
        var _this = _super.call(this) || this;
        _this.config = config;
        _this.dbService = dbService;
        _this.cryptoService = cryptoService;
        return _this;
    }
    AutoBackupService.prototype.initialize = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.config.enabled) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.setupBackupDirectory()];
                    case 1:
                        _a.sent();
                        this.scheduleBackups();
                        _a.label = 2;
                    case 2: return [2 /*return*/];
                }
            });
        });
    };
    AutoBackupService.prototype.setupBackupDirectory = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                try {
                    if (!fs.existsSync(this.config.location)) {
                        fs.mkdirSync(this.config.location, { recursive: true });
                    }
                    logger_1.default.info('تم إعداد مجلد النسخ الاحتياطي', {
                        location: this.config.location,
                    });
                }
                catch (error) {
                    logger_1.default.error('فشل في إعداد مجلد النسخ الاحتياطي', { error: error });
                    throw error;
                }
                return [2 /*return*/];
            });
        });
    };
    AutoBackupService.prototype.scheduleBackups = function () {
        var _this = this;
        if (this.cronJob) {
            this.cronJob.stop();
        }
        this.cronJob = node_cron_1.default.schedule(this.config.schedule, function () { return __awaiter(_this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.createBackup()];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, this.cleanupOldBackups()];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        logger_1.default.error('فشل في عملية النسخ الاحتياطي المجدولة', { error: error_1 });
                        this.emit('backup_failed', error_1);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
        logger_1.default.info('تم جدولة النسخ الاحتياطي التلقائي', {
            schedule: this.config.schedule,
        });
    };
    AutoBackupService.prototype.createBackup = function () {
        return __awaiter(this, arguments, void 0, function (manual) {
            var timestamp, backupId, backupPath, data, content, encrypted, metadata, error_2;
            var _a;
            if (manual === void 0) { manual = false; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                        backupId = "backup-".concat(timestamp);
                        backupPath = path.join(this.config.location, backupId);
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 11, , 12]);
                        return [4 /*yield*/, this.dbService.exportAllData()];
                    case 2:
                        data = _b.sent();
                        content = JSON.stringify(data, null, 2);
                        if (!this.config.encryption) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.cryptoService.encrypt(content, 'backup')];
                    case 3:
                        encrypted = _b.sent();
                        content = JSON.stringify(encrypted);
                        _b.label = 4;
                    case 4:
                        if (!this.config.compression) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.compressAndSave("".concat(backupPath, ".json"), content)];
                    case 5:
                        _b.sent();
                        return [3 /*break*/, 8];
                    case 6: return [4 /*yield*/, fs.promises.writeFile("".concat(backupPath, ".json"), content)];
                    case 7:
                        _b.sent();
                        _b.label = 8;
                    case 8:
                        _a = {
                            id: backupId,
                            timestamp: new Date(),
                            size: Buffer.from(content).length,
                            encrypted: this.config.encryption,
                            compressed: this.config.compression,
                            version: '1.0'
                        };
                        return [4 /*yield*/, this.calculateChecksum()];
                    case 9:
                        metadata = (_a.checksum = _b.sent(),
                            _a);
                        return [4 /*yield*/, fs.promises.writeFile("".concat(backupPath, ".meta.json"), JSON.stringify(metadata, null, 2))];
                    case 10:
                        _b.sent();
                        logger_1.default.info('تم إنشاء نسخة احتياطية بنجاح', {
                            backupId: backupId,
                            manual: manual,
                            metadata: metadata,
                        });
                        this.emit('backup_created', { backupId: backupId, metadata: metadata });
                        return [2 /*return*/, backupId];
                    case 11:
                        error_2 = _b.sent();
                        logger_1.default.error('فشل في إنشاء نسخة احتياطية', { error: error_2, backupId: backupId });
                        throw error_2;
                    case 12: return [2 /*return*/];
                }
            });
        });
    };
    AutoBackupService.prototype.compressAndSave = function (filePath, content) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        var gzip = (0, zlib_1.createGzip)();
                        var writeStream = fs.createWriteStream("".concat(filePath, ".gz"));
                        writeStream.on('finish', resolve);
                        writeStream.on('error', reject);
                        gzip.pipe(writeStream);
                        gzip.write(content);
                        gzip.end();
                    })];
            });
        });
    };
    AutoBackupService.prototype.calculateChecksum = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // تنفيذ حساب checksum للمحتوى
                return [2 /*return*/, 'checksum-placeholder'];
            });
        });
    };
    AutoBackupService.prototype.listBackups = function () {
        return __awaiter(this, void 0, void 0, function () {
            var files, metaFiles, backups, _i, metaFiles_1, metaFile, content, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, fs.promises.readdir(this.config.location)];
                    case 1:
                        files = _a.sent();
                        metaFiles = files.filter(function (f) { return f.endsWith('.meta.json'); });
                        backups = [];
                        _i = 0, metaFiles_1 = metaFiles;
                        _a.label = 2;
                    case 2:
                        if (!(_i < metaFiles_1.length)) return [3 /*break*/, 5];
                        metaFile = metaFiles_1[_i];
                        return [4 /*yield*/, fs.promises.readFile(path.join(this.config.location, metaFile), 'utf-8')];
                    case 3:
                        content = _a.sent();
                        backups.push(JSON.parse(content));
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, backups.sort(function (a, b) {
                            return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
                        })];
                    case 6:
                        error_3 = _a.sent();
                        logger_1.default.error('فشل في قراءة قائمة النسخ الاحتياطية', { error: error_3 });
                        throw error_3;
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    AutoBackupService.prototype.cleanupOldBackups = function () {
        return __awaiter(this, void 0, void 0, function () {
            var backups, cutoffDate, _i, backups_1, backup, toDelete, _a, toDelete_1, backup, error_4;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 10, , 11]);
                        return [4 /*yield*/, this.listBackups()];
                    case 1:
                        backups = _b.sent();
                        cutoffDate = new Date();
                        cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);
                        _i = 0, backups_1 = backups;
                        _b.label = 2;
                    case 2:
                        if (!(_i < backups_1.length)) return [3 /*break*/, 5];
                        backup = backups_1[_i];
                        if (!(new Date(backup.timestamp) < cutoffDate)) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.deleteBackup(backup.id)];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        if (!(backups.length > this.config.maxBackups)) return [3 /*break*/, 9];
                        toDelete = backups.slice(this.config.maxBackups);
                        _a = 0, toDelete_1 = toDelete;
                        _b.label = 6;
                    case 6:
                        if (!(_a < toDelete_1.length)) return [3 /*break*/, 9];
                        backup = toDelete_1[_a];
                        return [4 /*yield*/, this.deleteBackup(backup.id)];
                    case 7:
                        _b.sent();
                        _b.label = 8;
                    case 8:
                        _a++;
                        return [3 /*break*/, 6];
                    case 9: return [3 /*break*/, 11];
                    case 10:
                        error_4 = _b.sent();
                        logger_1.default.error('فشل في تنظيف النسخ الاحتياطية القديمة', { error: error_4 });
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    AutoBackupService.prototype.deleteBackup = function (backupId) {
        return __awaiter(this, void 0, void 0, function () {
            var basePath, files, _i, files_1, file, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 6]);
                        basePath = path.join(this.config.location, backupId);
                        files = [
                            "".concat(basePath, ".json"),
                            "".concat(basePath, ".json.gz"),
                            "".concat(basePath, ".meta.json"),
                        ];
                        _i = 0, files_1 = files;
                        _a.label = 1;
                    case 1:
                        if (!(_i < files_1.length)) return [3 /*break*/, 4];
                        file = files_1[_i];
                        if (!fs.existsSync(file)) return [3 /*break*/, 3];
                        return [4 /*yield*/, fs.promises.unlink(file)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4:
                        logger_1.default.info('تم حذف النسخة الاحتياطية', { backupId: backupId });
                        this.emit('backup_deleted', backupId);
                        return [3 /*break*/, 6];
                    case 5:
                        error_5 = _a.sent();
                        logger_1.default.error('فشل في حذف النسخة الاحتياطية', { error: error_5, backupId: backupId });
                        throw error_5;
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    AutoBackupService.prototype.updateConfig = function (newConfig) {
        this.config = __assign(__assign({}, this.config), newConfig);
        if (this.config.enabled) {
            this.scheduleBackups();
        }
        else if (this.cronJob) {
            this.cronJob.stop();
        }
    };
    AutoBackupService.prototype.stop = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (this.cronJob) {
                    this.cronJob.stop();
                }
                return [2 /*return*/];
            });
        });
    };
    return AutoBackupService;
}(events_1.EventEmitter));
exports.AutoBackupService = AutoBackupService;
