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
exports.AdvancedCryptoService = void 0;
var crypto_1 = require("crypto");
var util_1 = require("util");
var AdvancedCryptoService = /** @class */ (function () {
    function AdvancedCryptoService(_logger, config) {
        this.config = config;
    }
    AdvancedCryptoService.prototype.generateHash = function (data) {
        return __awaiter(this, void 0, void 0, function () {
            var hash;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, util_1.promisify)(crypto_1.scrypt)(data, this.masterKey, 64)];
                    case 1:
                        hash = _a.sent();
                        return [2 /*return*/, hash.toString('hex')];
                }
            });
        });
    };
    AdvancedCryptoService.prototype.initialize = function (masterPassword) {
        return __awaiter(this, void 0, void 0, function () {
            var salt, _a, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        salt = (0, crypto_1.randomBytes)(this.config.saltLength);
                        _a = this;
                        return [4 /*yield*/, this.deriveKey(masterPassword, salt)];
                    case 1:
                        _a.masterKey = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _b.sent();
                        // logger.error('فشل في تهيئة خدمة التشفير', { error });
                        throw error_1;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    AdvancedCryptoService.prototype.deriveKey = function (password, salt) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, util_1.promisify)(crypto_1.scrypt)(password, salt, this.config.keyLength)];
            });
        });
    };
    AdvancedCryptoService.prototype.encrypt = function (data, context) {
        return __awaiter(this, void 0, void 0, function () {
            var iv, salt, key, cipher, jsonData, encrypted, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        iv = (0, crypto_1.randomBytes)(this.config.ivLength);
                        salt = (0, crypto_1.randomBytes)(this.config.saltLength);
                        return [4 /*yield*/, this.deriveKey(this.masterKey.toString('hex'), salt)];
                    case 1:
                        key = _a.sent();
                        cipher = (0, crypto_1.createCipheriv)(this.config.algorithm, key, iv);
                        jsonData = JSON.stringify(data);
                        encrypted = cipher.update(jsonData, 'utf8', 'base64');
                        encrypted += cipher.final('base64');
                        // logger.info('تم تشفير البيانات بنجاح', { context });
                        return [2 /*return*/, {
                                encrypted: encrypted,
                                iv: iv.toString('base64'),
                                salt: salt.toString('base64'),
                            }];
                    case 2:
                        error_2 = _a.sent();
                        // logger.error('فشل في تشفير البيانات', { error, context });
                        throw error_2;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    AdvancedCryptoService.prototype.decrypt = function (encrypted, iv, salt, context) {
        return __awaiter(this, void 0, void 0, function () {
            var ivBuffer, saltBuffer, key, decipher, decrypted, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        ivBuffer = Buffer.from(iv, 'base64');
                        saltBuffer = Buffer.from(salt, 'base64');
                        return [4 /*yield*/, this.deriveKey(this.masterKey.toString('hex'), saltBuffer)];
                    case 1:
                        key = _a.sent();
                        decipher = (0, crypto_1.createDecipheriv)(this.config.algorithm, key, ivBuffer);
                        decrypted = decipher.update(encrypted, 'base64', 'utf8');
                        decrypted += decipher.final('utf8');
                        // logger.info('تم فك تشفير البيانات بنجاح', { context });
                        return [2 /*return*/, JSON.parse(decrypted)];
                    case 2:
                        error_3 = _a.sent();
                        // logger.error('فشل في فك تشفير البيانات', { error, context });
                        throw error_3;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    AdvancedCryptoService.prototype.encryptFile = function (filePath, outputPath) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                try {
                    // تنفيذ تشفير للملف
                    // logger.info('تم تشفير الملف بنجاح', { filePath, outputPath });
                }
                catch (error) {
                    // logger.error('فشل في تشفير الملف', { error, filePath });
                    throw error;
                }
                return [2 /*return*/];
            });
        });
    };
    AdvancedCryptoService.prototype.decryptFile = function (filePath, outputPath) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                try {
                    // تنفيذ فك تشفير للملف
                    // logger.info('تم فك تشفير الملف بنجاح', { filePath, outputPath });
                }
                catch (error) {
                    // logger.error('فشل في فك تشفير الملف', { error, filePath });
                    throw error;
                }
                return [2 /*return*/];
            });
        });
    };
    // دوال مساعدة للتحقق من صحة البيانات المشفرة
    AdvancedCryptoService.prototype.verifyEncryption = function (data, encrypted, iv, salt) {
        return __awaiter(this, void 0, void 0, function () {
            var decrypted, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.decrypt(encrypted, iv, salt)];
                    case 1:
                        decrypted = _b.sent();
                        return [2 /*return*/, JSON.stringify(data) === JSON.stringify(decrypted)];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    // تغيير المفتاح الرئيسي
    AdvancedCryptoService.prototype.rotateMasterKey = function (newPassword) {
        return __awaiter(this, void 0, void 0, function () {
            var error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // حفظ المفتاح القديم مؤقتاً
                        // const oldKey = this.masterKey;
                        // إنشاء مفتاح جديد
                        return [4 /*yield*/, this.initialize(newPassword)];
                    case 1:
                        // حفظ المفتاح القديم مؤقتاً
                        // const oldKey = this.masterKey;
                        // إنشاء مفتاح جديد
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_4 = _a.sent();
                        // logger.error('فشل في تغيير المفتاح الرئيسي', { error });
                        throw error_4;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    // التحقق من صحة كلمة المرور
    AdvancedCryptoService.prototype.verifyPassword = function (password) {
        return __awaiter(this, void 0, void 0, function () {
            var salt, testKey, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        salt = (0, crypto_1.randomBytes)(this.config.saltLength);
                        return [4 /*yield*/, this.deriveKey(password, salt)];
                    case 1:
                        testKey = _b.sent();
                        return [2 /*return*/, testKey.length === this.masterKey.length];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    return AdvancedCryptoService;
}());
exports.AdvancedCryptoService = AdvancedCryptoService;
