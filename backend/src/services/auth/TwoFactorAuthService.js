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
exports.TwoFactorAuthService = void 0;
var otplib_1 = require("otplib");
var QRCode = require("qrcode");
var TwoFactorAuthService = /** @class */ (function () {
    function TwoFactorAuthService(
    // private db: DatabaseService,
    storage, _logger) {
        this.storage = storage;
        this.APP_NAME = 'نظام الفواتير الإلكترونية';
        this.BACKUP_CODES_COUNT = 10;
        this.BACKUP_CODE_LENGTH = 10;
    }
    // إعداد المصادقة الثنائية لمستخدم
    TwoFactorAuthService.prototype.setupTwoFactor = function (userId) {
        return __awaiter(this, void 0, void 0, function () {
            var secret, backupCodes, config, otpauth, qrCode, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        secret = otplib_1.authenticator.generateSecret();
                        return [4 /*yield*/, this.generateBackupCodes()];
                    case 1:
                        backupCodes = _a.sent();
                        config = {
                            userId: userId,
                            secret: secret,
                            enabled: false, // سيتم تفعيله بعد التحقق
                            backupCodes: backupCodes
                        };
                        return [4 /*yield*/, this.saveConfig(config)];
                    case 2:
                        _a.sent();
                        otpauth = otplib_1.authenticator.keyuri(userId, this.APP_NAME, secret);
                        return [4 /*yield*/, QRCode.toDataURL(otpauth)];
                    case 3:
                        qrCode = _a.sent();
                        return [2 /*return*/, {
                                secret: secret,
                                qrCode: qrCode,
                                backupCodes: backupCodes
                            }];
                    case 4:
                        error_1 = _a.sent();
                        throw new Error('فشل في إعداد المصادقة الثنائية');
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    // التحقق من رمز المصادقة الثنائية
    TwoFactorAuthService.prototype.verifyToken = function (userId, token) {
        return __awaiter(this, void 0, void 0, function () {
            var config, isValid, index, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 7, , 8]);
                        return [4 /*yield*/, this.getConfig(userId)];
                    case 1:
                        config = _a.sent();
                        if (!config) {
                            throw new Error('لم يتم إعداد المصادقة الثنائية');
                        }
                        isValid = false;
                        if (!(token.length === 6)) return [3 /*break*/, 2];
                        isValid = otplib_1.authenticator.verify({
                            token: token,
                            secret: config.secret
                        });
                        return [3 /*break*/, 4];
                    case 2:
                        if (!(token.length === this.BACKUP_CODE_LENGTH)) return [3 /*break*/, 4];
                        index = config.backupCodes.indexOf(token);
                        if (!(index !== -1)) return [3 /*break*/, 4];
                        // حذف رمز النسخ الاحتياطي بعد استخدامه
                        config.backupCodes.splice(index, 1);
                        return [4 /*yield*/, this.saveConfig(config)];
                    case 3:
                        _a.sent();
                        isValid = true;
                        _a.label = 4;
                    case 4:
                        if (!isValid) return [3 /*break*/, 6];
                        config.lastVerified = new Date();
                        return [4 /*yield*/, this.saveConfig(config)];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6: return [2 /*return*/, isValid];
                    case 7:
                        error_2 = _a.sent();
                        throw error_2;
                    case 8: return [2 /*return*/];
                }
            });
        });
    };
    // تفعيل المصادقة الثنائية
    TwoFactorAuthService.prototype.enableTwoFactor = function (userId, token) {
        return __awaiter(this, void 0, void 0, function () {
            var config, isValid, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.getConfig(userId)];
                    case 1:
                        config = _a.sent();
                        if (!config) {
                            throw new Error('لم يتم إعداد المصادقة الثنائية');
                        }
                        isValid = otplib_1.authenticator.verify({
                            token: token,
                            secret: config.secret
                        });
                        if (!isValid) return [3 /*break*/, 3];
                        config.enabled = true;
                        config.lastVerified = new Date();
                        return [4 /*yield*/, this.saveConfig(config)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [2 /*return*/, isValid];
                    case 4:
                        error_3 = _a.sent();
                        throw error_3;
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    // إلغاء تفعيل المصادقة الثنائية
    TwoFactorAuthService.prototype.disableTwoFactor = function (userId, token) {
        return __awaiter(this, void 0, void 0, function () {
            var config, isValid, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 6]);
                        return [4 /*yield*/, this.getConfig(userId)];
                    case 1:
                        config = _a.sent();
                        if (!config || !config.enabled) {
                            throw new Error('المصادقة الثنائية غير مفعلة');
                        }
                        return [4 /*yield*/, this.verifyToken(userId, token)];
                    case 2:
                        isValid = _a.sent();
                        if (!isValid) return [3 /*break*/, 4];
                        config.enabled = false;
                        return [4 /*yield*/, this.saveConfig(config)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: return [2 /*return*/, isValid];
                    case 5:
                        error_4 = _a.sent();
                        throw error_4;
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    // إعادة إنشاء رموز النسخ الاحتياطي
    TwoFactorAuthService.prototype.regenerateBackupCodes = function (userId, token) {
        return __awaiter(this, void 0, void 0, function () {
            var config, isValid, newBackupCodes, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, this.getConfig(userId)];
                    case 1:
                        config = _a.sent();
                        if (!config || !config.enabled) {
                            throw new Error('المصادقة الثنائية غير مفعلة');
                        }
                        return [4 /*yield*/, this.verifyToken(userId, token)];
                    case 2:
                        isValid = _a.sent();
                        if (!isValid) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.generateBackupCodes()];
                    case 3:
                        newBackupCodes = _a.sent();
                        config.backupCodes = newBackupCodes;
                        return [4 /*yield*/, this.saveConfig(config)];
                    case 4:
                        _a.sent();
                        return [2 /*return*/, newBackupCodes];
                    case 5: throw new Error('رمز التحقق غير صحيح');
                    case 6:
                        error_5 = _a.sent();
                        throw error_5;
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    // التحقق من حالة المصادقة الثنائية
    TwoFactorAuthService.prototype.getTwoFactorStatus = function (userId) {
        return __awaiter(this, void 0, void 0, function () {
            var config, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.getConfig(userId)];
                    case 1:
                        config = _a.sent();
                        if (!config) {
                            return [2 /*return*/, {
                                    enabled: false,
                                    backupCodesRemaining: 0
                                }];
                        }
                        return [2 /*return*/, {
                                enabled: config.enabled,
                                backupCodesRemaining: config.backupCodes.length,
                                lastVerified: config.lastVerified
                            }];
                    case 2:
                        error_6 = _a.sent();
                        throw error_6;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    TwoFactorAuthService.prototype.generateBackupCodes = function () {
        return __awaiter(this, void 0, void 0, function () {
            var codes, i, code;
            return __generator(this, function (_a) {
                codes = [];
                for (i = 0; i < this.BACKUP_CODES_COUNT; i++) {
                    code = otplib_1.authenticator.generateSecret(this.BACKUP_CODE_LENGTH);
                    codes.push(code.substring(0, this.BACKUP_CODE_LENGTH));
                }
                return [2 /*return*/, codes];
            });
        });
    };
    TwoFactorAuthService.prototype.saveConfig = function (config) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.storage.store("2fa_".concat(config.userId), config, {
                            encryptionLevel: 'high'
                        })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    TwoFactorAuthService.prototype.getConfig = function (userId) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.storage.retrieve("2fa_".concat(userId))];
                    case 1: return [2 /*return*/, _b.sent()];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    return TwoFactorAuthService;
}());
exports.TwoFactorAuthService = TwoFactorAuthService;
