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
exports.SecurityService = void 0;
var axios_1 = require("axios");
var crypto_1 = require("crypto");
var logger_1 = require("../config/logger");
var rateLimiter_1 = require("./rateLimiter");
var cryptoService_1 = require("./cryptoService");
/**
 * SecurityService - Manages security aspects of ETA communication
 * خدمة الأمان - تدير جوانب الأمان في الاتصال مع منظومة الضرائب
 */
var SecurityService = /** @class */ (function () {
    function SecurityService() {
        this.maxRetries = 3;
        this.retryDelay = 1000; // 1 second
        this.requestTimeout = 30000; // 30 seconds
        this.rateLimiter = rateLimiter_1.RateLimiter.getInstance();
        this.cryptoService = cryptoService_1.CryptoService.getInstance();
    }
    SecurityService.getInstance = function () {
        if (!SecurityService.instance) {
            SecurityService.instance = new SecurityService();
        }
        return SecurityService.instance;
    };
    /**
     * Create a secure Axios instance with all security measures
     * إنشاء نسخة Axios آمنة مع كافة إجراءات الأمان
     */
    SecurityService.prototype.createSecureAxiosInstance = function () {
        var _this = this;
        var instance = axios_1.default.create({
            timeout: this.requestTimeout,
            headers: {
                'User-Agent': 'EgyptianEInvoice/1.0',
                'Accept-Encoding': 'gzip, deflate, br',
                'Accept-Language': 'ar-EG,en-US;q=0.9',
            },
            validateStatus: function (status) { return status >= 200 && status < 500; }, // Handle 4xx errors manually
        });
        // Add request interceptor for security headers
        instance.interceptors.request.use(function (config) { return __awaiter(_this, void 0, void 0, function () {
            var secureConfig;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.addSecurityHeaders(config)];
                    case 1:
                        secureConfig = _a.sent();
                        return [2 /*return*/, secureConfig];
                }
            });
        }); }, function (error) { return _this.handleRequestError(error); });
        // Add response interceptor for security checks
        instance.interceptors.response.use(function (response) { return _this.validateResponse(response); }, function (error) { return _this.handleResponseError(error); });
        return instance;
    };
    /**
     * Add security headers to requests
     * إضافة ترويسات الأمان للطلبات
     */
    SecurityService.prototype.addSecurityHeaders = function (config) {
        return __awaiter(this, void 0, void 0, function () {
            var clientId, timestamp, requestId, _a, encryptedData, iv, tag, contentHash, signature;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        clientId = ((_b = config.headers) === null || _b === void 0 ? void 0 : _b['X-Client-ID']) || 'default';
                        return [4 /*yield*/, this.rateLimiter.checkRateLimit(clientId)];
                    case 1:
                        if (!(_c.sent())) {
                            throw new Error('Rate limit exceeded');
                        }
                        timestamp = new Date().toISOString();
                        requestId = this.generateRequestId();
                        config.headers = config.headers || {};
                        config.headers['X-Request-ID'] = requestId;
                        config.headers['X-Timestamp'] = timestamp;
                        if (config.data) {
                            // تشفير البيانات الحساسة
                            if (this.containsSensitiveData(config.data)) {
                                _a = this.cryptoService.encrypt(JSON.stringify(config.data)), encryptedData = _a.encryptedData, iv = _a.iv, tag = _a.tag;
                                config.data = { encryptedData: encryptedData, iv: iv, tag: tag };
                                config.headers['X-Encrypted'] = 'true';
                            }
                            contentHash = this.calculateContentHash(config.data);
                            config.headers['X-Content-Hash'] = contentHash;
                            signature = this.cryptoService.sign(JSON.stringify(config.data));
                            config.headers['X-Signature'] = signature;
                        }
                        return [2 /*return*/, config];
                }
            });
        });
    };
    /**
     * Validate response security
     * التحقق من أمان الاستجابة
     */
    SecurityService.prototype.validateResponse = function (response) {
        return __awaiter(this, void 0, void 0, function () {
            var calculatedHash, isValid;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // التحقق من ترويسات الأمان
                        if (!response.headers['x-request-id'] || !response.headers['x-timestamp']) {
                            logger_1.default.warn('Missing security headers in response', {
                                url: response.config.url,
                                status: response.status
                            });
                        }
                        if (!(response.headers['x-encrypted'] === 'true')) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.decryptResponseData(response)];
                    case 1:
                        response = _b.sent();
                        _b.label = 2;
                    case 2:
                        // التحقق من سلامة البيانات
                        if (response.data && response.headers['x-content-hash']) {
                            calculatedHash = this.calculateContentHash(response.data);
                            if (calculatedHash !== response.headers['x-content-hash']) {
                                throw new Error('Response data integrity check failed');
                            }
                        }
                        // التحقق من التوقيع الرقمي
                        if (response.data && response.headers['x-signature']) {
                            isValid = this.cryptoService.verifySignature(JSON.stringify(response.data), response.headers['x-signature']);
                            if (!isValid) {
                                throw new Error('Response signature validation failed');
                            }
                        }
                        // فحوصات إضافية للنقاط النهائية الخاصة
                        if ((_a = response.config.url) === null || _a === void 0 ? void 0 : _a.includes('/token')) {
                            this.validateTokenResponse(response);
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    /**
     * Handle request errors with retry logic
     * معالجة أخطاء الطلبات مع منطق إعادة المحاولة
     */
    SecurityService.prototype.handleRequestError = function (error) {
        return __awaiter(this, void 0, void 0, function () {
            var retries, maxRetries, retryError_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        retries = 0;
                        maxRetries = this.maxRetries;
                        _a.label = 1;
                    case 1:
                        if (!(retries < maxRetries)) return [3 /*break*/, 7];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 5, , 6]);
                        retries++;
                        logger_1.default.info("Retrying request (".concat(retries, "/").concat(maxRetries, ")..."));
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, _this.retryDelay * retries); })];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, (0, axios_1.default)(error.config)];
                    case 4: return [2 /*return*/, _a.sent()];
                    case 5:
                        retryError_1 = _a.sent();
                        if (retries === maxRetries) {
                            throw retryError_1;
                        }
                        return [3 /*break*/, 6];
                    case 6: return [3 /*break*/, 1];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handle response errors with detailed logging
     * معالجة أخطاء الاستجابة مع تسجيل تفصيلي
     */
    SecurityService.prototype.handleResponseError = function (error) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (error.response) {
                    logger_1.default.error('API Response Error', {
                        status: error.response.status,
                        data: error.response.data,
                        headers: error.response.headers,
                        url: error.config.url
                    });
                    // Handle specific error cases
                    switch (error.response.status) {
                        case 401:
                            throw new Error('Authentication failed: Invalid credentials');
                        case 403:
                            throw new Error('Authorization failed: Insufficient permissions');
                        case 429:
                            throw new Error('Rate limit exceeded: Too many requests');
                        default:
                            throw new Error("API Error: ".concat(error.response.status));
                    }
                }
                if (error.request) {
                    logger_1.default.error('API Request Error', {
                        request: error.request,
                        config: error.config
                    });
                    throw new Error('Network Error: No response received');
                }
                throw error;
            });
        });
    };
    /**
     * Generate unique request ID
     * توليد معرف فريد للطلب
     */
    SecurityService.prototype.generateRequestId = function () {
        return "".concat(Date.now(), "-").concat(Math.random().toString(36).substr(2, 9));
    };
    /**
     * Calculate content hash for integrity checking
     * حساب التجزئة للمحتوى للتحقق من السلامة
     */
    SecurityService.prototype.calculateContentHash = function (data) {
        var content = typeof data === 'string' ? data : JSON.stringify(data);
        return (0, crypto_1.createHash)('sha256').update(content).digest('hex');
    };
    /**
     * التحقق مما إذا كانت البيانات تحتوي على معلومات حساسة
     */
    SecurityService.prototype.containsSensitiveData = function (data) {
        var sensitiveKeys = [
            'password', 'token', 'key', 'secret', 'credentials',
            'card', 'ccv', 'pin', 'ssn', 'taxId'
        ];
        var jsonString = JSON.stringify(data).toLowerCase();
        return sensitiveKeys.some(function (key) { return jsonString.includes(key.toLowerCase()); });
    };
    /**
     * فك تشفير البيانات المستلمة إذا كانت مشفرة
     */
    SecurityService.prototype.decryptResponseData = function (response) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, encryptedData, iv, tag, decryptedData;
            return __generator(this, function (_b) {
                if (response.headers['x-encrypted'] === 'true' && response.data) {
                    _a = response.data, encryptedData = _a.encryptedData, iv = _a.iv, tag = _a.tag;
                    decryptedData = this.cryptoService.decrypt(encryptedData, iv, tag);
                    response.data = JSON.parse(decryptedData);
                }
                return [2 /*return*/, response];
            });
        });
    };
    /**
     * Validate token response for additional security
     * التحقق من استجابة الرمز المميز لأمان إضافي
     */
    SecurityService.prototype.validateTokenResponse = function (response) {
        var required = ['access_token', 'expires_in'];
        for (var _i = 0, required_1 = required; _i < required_1.length; _i++) {
            var field = required_1[_i];
            if (!response.data[field]) {
                throw new Error("Invalid token response: missing ".concat(field));
            }
        }
        if (typeof response.data.expires_in !== 'number' || response.data.expires_in <= 0) {
            throw new Error('Invalid token response: invalid expires_in');
        }
    };
    return SecurityService;
}());
exports.SecurityService = SecurityService;
