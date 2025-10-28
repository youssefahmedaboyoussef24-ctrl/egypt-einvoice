"use strict";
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
exports.SecureLocalStorageService = void 0;
var logger_1 = require("../../config/logger");
var fs = require("fs");
var path = require("path");
var util_1 = require("util");
var crypto_1 = require("crypto");
var stat = (0, util_1.promisify)(fs.stat);
var mkdir = (0, util_1.promisify)(fs.mkdir);
var writeFile = (0, util_1.promisify)(fs.writeFile);
var readFile = (0, util_1.promisify)(fs.readFile);
var unlink = (0, util_1.promisify)(fs.unlink);
var SecureLocalStorageService = /** @class */ (function () {
    function SecureLocalStorageService(cryptoService, _logger, baseDir) {
        this.cryptoService = cryptoService;
        this.storageDir = path.join(baseDir, 'secure-storage');
        this.metadataDir = path.join(this.storageDir, 'metadata');
        this.tempDir = path.join(this.storageDir, 'temp');
        this.initializeStorage();
    }
    SecureLocalStorageService.prototype.initializeStorage = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 8, , 9]);
                        return [4 /*yield*/, this.ensureDirectoryExists(this.storageDir)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, this.ensureDirectoryExists(this.metadataDir)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, this.ensureDirectoryExists(this.tempDir)];
                    case 3:
                        _a.sent();
                        // تعيين أذونات محددة للمجلدات
                        return [4 /*yield*/, this.setSecurePermissions(this.storageDir)];
                    case 4:
                        // تعيين أذونات محددة للمجلدات
                        _a.sent();
                        return [4 /*yield*/, this.setSecurePermissions(this.metadataDir)];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, this.setSecurePermissions(this.tempDir)];
                    case 6:
                        _a.sent();
                        // تنظيف الملفات المؤقتة عند بدء التشغيل
                        return [4 /*yield*/, this.cleanupTempFiles()];
                    case 7:
                        // تنظيف الملفات المؤقتة عند بدء التشغيل
                        _a.sent();
                        // جدولة تنظيف دوري للملفات منتهية الصلاحية
                        setInterval(function () { return _this.cleanupExpiredFiles(); }, 3600000); // كل ساعة
                        return [3 /*break*/, 9];
                    case 8:
                        error_1 = _a.sent();
                        logger_1.default.error('فشل في تهيئة التخزين الآمن', { error: error_1 });
                        throw new Error('فشل في تهيئة نظام التخزين الآمن');
                    case 9: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.ensureDirectoryExists = function (dir) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 4]);
                        return [4 /*yield*/, stat(dir)];
                    case 1:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 2:
                        _a = _b.sent();
                        return [4 /*yield*/, mkdir(dir, { recursive: true, mode: 448 })];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.setSecurePermissions = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(process.platform !== 'win32')) return [3 /*break*/, 2];
                        return [4 /*yield*/, (0, util_1.promisify)(fs.chmod)(path, 448)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.store = function (key_1, data_1) {
        return __awaiter(this, arguments, void 0, function (key, data, options) {
            var tempPath, finalPath, metadataPath, serializedData, metadata, _a, encrypted, iv, salt, error_2;
            var _b;
            var _c;
            if (options === void 0) { options = {
                encryptionLevel: 'medium',
                deleteAfterRead: false,
                systemLevelLock: true
            }; }
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        tempPath = path.join(this.tempDir, "".concat((0, crypto_1.randomBytes)(16).toString('hex'), ".tmp"));
                        finalPath = this.getStoragePath(key);
                        metadataPath = this.getMetadataPath(key);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 9, , 10]);
                        serializedData = JSON.stringify(data);
                        _b = {
                            createdAt: Date.now(),
                            expiresAt: options.expiresIn ? Date.now() + options.expiresIn * 1000 : undefined,
                            encryptionLevel: options.encryptionLevel,
                            deleteAfterRead: (_c = options.deleteAfterRead) !== null && _c !== void 0 ? _c : false
                        };
                        return [4 /*yield*/, this.cryptoService.generateHash(serializedData)];
                    case 2:
                        metadata = (_b.checksum = _d.sent(),
                            _b);
                        return [4 /*yield*/, this.encryptData(serializedData, options.encryptionLevel)];
                    case 3:
                        _a = _d.sent(), encrypted = _a.encrypted, iv = _a.iv, salt = _a.salt;
                        // كتابة البيانات المشفرة إلى ملف مؤقت أولاً
                        return [4 /*yield*/, writeFile(tempPath, JSON.stringify({ encrypted: encrypted, iv: iv, salt: salt }))];
                    case 4:
                        // كتابة البيانات المشفرة إلى ملف مؤقت أولاً
                        _d.sent();
                        if (!options.systemLevelLock) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.setSecurePermissions(tempPath)];
                    case 5:
                        _d.sent();
                        _d.label = 6;
                    case 6: 
                    // نقل الملف إلى موقعه النهائي
                    return [4 /*yield*/, fs.promises.rename(tempPath, finalPath)];
                    case 7:
                        // نقل الملف إلى موقعه النهائي
                        _d.sent();
                        // حفظ البيانات الوصفية
                        return [4 /*yield*/, writeFile(metadataPath, JSON.stringify(metadata))];
                    case 8:
                        // حفظ البيانات الوصفية
                        _d.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        error_2 = _d.sent();
                        // تنظيف في حالة الفشل
                        // await this.cleanup(tempPath);
                        // logger.error('فشل في تخزين البيانات', { key, error });
                        throw new Error('فشل في عملية التخزين الآمن');
                    case 10: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.retrieve = function (key) {
        return __awaiter(this, void 0, void 0, function () {
            var storagePath, metadataPath, _a, fileExists, metadataExists, metadata, _b, _c, encryptedData, _d, _e, decrypted, computedChecksum, error_3;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        storagePath = this.getStoragePath(key);
                        metadataPath = this.getMetadataPath(key);
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 11, , 12]);
                        return [4 /*yield*/, Promise.all([
                                stat(storagePath).catch(function () { return false; }),
                                stat(metadataPath).catch(function () { return false; })
                            ])];
                    case 2:
                        _a = _f.sent(), fileExists = _a[0], metadataExists = _a[1];
                        if (!fileExists || !metadataExists) {
                            throw new Error('البيانات غير موجودة');
                        }
                        _c = (_b = JSON).parse;
                        return [4 /*yield*/, readFile(metadataPath, 'utf8')];
                    case 3:
                        metadata = _c.apply(_b, [_f.sent()]);
                        if (!(metadata.expiresAt && Date.now() > metadata.expiresAt)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.delete(key)];
                    case 4:
                        _f.sent();
                        throw new Error('البيانات منتهية الصلاحية');
                    case 5:
                        _e = (_d = JSON).parse;
                        return [4 /*yield*/, readFile(storagePath, 'utf8')];
                    case 6:
                        encryptedData = _e.apply(_d, [_f.sent()]);
                        return [4 /*yield*/, this.decryptData(encryptedData, metadata.encryptionLevel)];
                    case 7:
                        decrypted = _f.sent();
                        return [4 /*yield*/, this.cryptoService.generateHash(decrypted)];
                    case 8:
                        computedChecksum = _f.sent();
                        if (computedChecksum !== metadata.checksum) {
                            throw new Error('البيانات قد تكون معدلة');
                        }
                        if (!metadata.deleteAfterRead) return [3 /*break*/, 10];
                        return [4 /*yield*/, this.delete(key)];
                    case 9:
                        _f.sent();
                        _f.label = 10;
                    case 10: return [2 /*return*/, JSON.parse(decrypted)];
                    case 11:
                        error_3 = _f.sent();
                        logger_1.default.error('فشل في استرجاع البيانات', { key: key, error: error_3 });
                        throw error_3;
                    case 12: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.delete = function (key) {
        return __awaiter(this, void 0, void 0, function () {
            var storagePath, metadataPath, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        storagePath = this.getStoragePath(key);
                        metadataPath = this.getMetadataPath(key);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                unlink(storagePath).catch(function () { }),
                                unlink(metadataPath).catch(function () { })
                            ])];
                    case 2:
                        _a.sent();
                        logger_1.default.info('تم حذف البيانات', { key: key });
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        logger_1.default.error('فشل في حذف البيانات', { key: key, error: error_4 });
                        throw new Error('فشل في عملية الحذف');
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.encryptData = function (data, level) {
        return __awaiter(this, void 0, void 0, function () {
            var algorithm;
            return __generator(this, function (_a) {
                algorithm = level === 'high' ? 'aes-256-gcm' : 'aes-256-cbc';
                return [2 /*return*/, this.cryptoService.encrypt(data, algorithm)];
            });
        });
    };
    SecureLocalStorageService.prototype.decryptData = function (data, level) {
        return __awaiter(this, void 0, void 0, function () {
            var algorithm;
            return __generator(this, function (_a) {
                algorithm = level === 'high' ? 'aes-256-gcm' : 'aes-256-cbc';
                return [2 /*return*/, this.cryptoService.decrypt(data.encrypted, data.iv, data.salt, algorithm)];
            });
        });
    };
    SecureLocalStorageService.prototype.getStoragePath = function (key) {
        return path.join(this.storageDir, "".concat(key, ".enc"));
    };
    SecureLocalStorageService.prototype.getMetadataPath = function (key) {
        return path.join(this.metadataDir, "".concat(key, ".meta"));
    };
    SecureLocalStorageService.prototype.cleanupTempFiles = function () {
        return __awaiter(this, void 0, void 0, function () {
            var files, error_5;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, fs.promises.readdir(this.tempDir)];
                    case 1:
                        files = _a.sent();
                        return [4 /*yield*/, Promise.all(files.map(function (file) { return unlink(path.join(_this.tempDir, file)); }))];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _a.sent();
                        logger_1.default.error('فشل في تنظيف الملفات المؤقتة', { error: error_5 });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    SecureLocalStorageService.prototype.cleanupExpiredFiles = function () {
        return __awaiter(this, void 0, void 0, function () {
            var files, _i, files_1, file, metadataPath, metadata, _a, _b, key, error_6, error_7;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 10, , 11]);
                        return [4 /*yield*/, fs.promises.readdir(this.metadataDir)];
                    case 1:
                        files = _c.sent();
                        _i = 0, files_1 = files;
                        _c.label = 2;
                    case 2:
                        if (!(_i < files_1.length)) return [3 /*break*/, 9];
                        file = files_1[_i];
                        metadataPath = path.join(this.metadataDir, file);
                        _c.label = 3;
                    case 3:
                        _c.trys.push([3, 7, , 8]);
                        _b = (_a = JSON).parse;
                        return [4 /*yield*/, readFile(metadataPath, 'utf8')];
                    case 4:
                        metadata = _b.apply(_a, [_c.sent()]);
                        if (!(metadata.expiresAt && Date.now() > metadata.expiresAt)) return [3 /*break*/, 6];
                        key = path.basename(file, '.meta');
                        return [4 /*yield*/, this.delete(key)];
                    case 5:
                        _c.sent();
                        _c.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        error_6 = _c.sent();
                        logger_1.default.error('فشل في معالجة ملف البيانات الوصفية', {
                            file: file,
                            error: error_6
                        });
                        return [3 /*break*/, 8];
                    case 8:
                        _i++;
                        return [3 /*break*/, 2];
                    case 9: return [3 /*break*/, 11];
                    case 10:
                        error_7 = _c.sent();
                        logger_1.default.error('فشل في تنظيف الملفات منتهية الصلاحية', { error: error_7 });
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    // فحص حالة التخزين
    SecureLocalStorageService.prototype.checkStorageHealth = function () {
        return __awaiter(this, void 0, void 0, function () {
            var files, expiredFiles, corruptedFiles, spaceUsed, _i, files_2, file, metadataPath, key, storagePath, metadata, _a, _b, stats, _c, _d, status_1, error_8;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _e.trys.push([0, 13, , 14]);
                        return [4 /*yield*/, fs.promises.readdir(this.metadataDir)];
                    case 1:
                        files = _e.sent();
                        expiredFiles = 0;
                        corruptedFiles = 0;
                        spaceUsed = 0;
                        _i = 0, files_2 = files;
                        _e.label = 2;
                    case 2:
                        if (!(_i < files_2.length)) return [3 /*break*/, 12];
                        file = files_2[_i];
                        metadataPath = path.join(this.metadataDir, file);
                        key = path.basename(file, '.meta');
                        storagePath = this.getStoragePath(key);
                        _e.label = 3;
                    case 3:
                        _e.trys.push([3, 10, , 11]);
                        _b = (_a = JSON).parse;
                        return [4 /*yield*/, readFile(metadataPath, 'utf8')];
                    case 4:
                        metadata = _b.apply(_a, [_e.sent()]);
                        if (metadata.expiresAt && Date.now() > metadata.expiresAt) {
                            expiredFiles++;
                        }
                        return [4 /*yield*/, stat(storagePath)];
                    case 5:
                        stats = _e.sent();
                        spaceUsed += stats.size;
                        _e.label = 6;
                    case 6:
                        _e.trys.push([6, 8, , 9]);
                        return [4 /*yield*/, this.retrieve(key)];
                    case 7:
                        _e.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        _c = _e.sent();
                        corruptedFiles++;
                        return [3 /*break*/, 9];
                    case 9: return [3 /*break*/, 11];
                    case 10:
                        _d = _e.sent();
                        corruptedFiles++;
                        return [3 /*break*/, 11];
                    case 11:
                        _i++;
                        return [3 /*break*/, 2];
                    case 12:
                        status_1 = corruptedFiles > 0
                            ? 'error'
                            : expiredFiles > files.length / 4
                                ? 'warning'
                                : 'healthy';
                        return [2 /*return*/, {
                                status: status_1,
                                details: {
                                    totalFiles: files.length,
                                    expiredFiles: expiredFiles,
                                    corruptedFiles: corruptedFiles,
                                    spaceUsed: spaceUsed
                                }
                            }];
                    case 13:
                        error_8 = _e.sent();
                        logger_1.default.error('فشل في فحص حالة التخزين', { error: error_8 });
                        throw new Error('فشل في فحص حالة التخزين');
                    case 14: return [2 /*return*/];
                }
            });
        });
    };
    return SecureLocalStorageService;
}());
exports.SecureLocalStorageService = SecureLocalStorageService;
