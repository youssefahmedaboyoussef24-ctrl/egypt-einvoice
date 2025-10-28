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
exports.TokenManager = void 0;
var axios_1 = require("axios");
var logger_1 = require("../config/logger");
var TokenManager = /** @class */ (function () {
    function TokenManager() {
        this.REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes in milliseconds
        this.tokenCache = new Map();
        this.refreshPromises = new Map();
    }
    TokenManager.getInstance = function () {
        if (!TokenManager.instance) {
            TokenManager.instance = new TokenManager();
        }
        return TokenManager.instance;
    };
    /**
     * Get a valid token, refreshing if necessary
     * الحصول على رمز صالح، مع التجديد إذا لزم الأمر
     */
    TokenManager.prototype.getValidToken = function (prisma) {
        return __awaiter(this, void 0, void 0, function () {
            var settings, currentToken, existingRefresh, refreshPromise, newToken;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, prisma.settings.findFirst()];
                    case 1:
                        settings = _a.sent();
                        if (!settings || settings.apiVersion !== 'v1.0') {
                            return [2 /*return*/, null];
                        }
                        currentToken = settings.clientId ? this.tokenCache.get(settings.clientId) : undefined;
                        if (currentToken && this.isTokenValid(currentToken)) {
                            return [2 /*return*/, currentToken.token];
                        }
                        existingRefresh = settings.clientId ? this.refreshPromises.get(settings.clientId) : undefined;
                        if (!existingRefresh) return [3 /*break*/, 3];
                        return [4 /*yield*/, existingRefresh];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        refreshPromise = this.refreshToken(settings, prisma);
                        if (settings.clientId) {
                            this.refreshPromises.set(settings.clientId, refreshPromise);
                        }
                        _a.label = 4;
                    case 4:
                        _a.trys.push([4, , 6, 7]);
                        return [4 /*yield*/, refreshPromise];
                    case 5:
                        newToken = _a.sent();
                        return [2 /*return*/, newToken];
                    case 6:
                        if (settings.clientId) {
                            this.refreshPromises.delete(settings.clientId);
                        }
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Check if a token needs refresh
     * التحقق مما إذا كان الرمز يحتاج إلى تجديد
     */
    TokenManager.prototype.isTokenValid = function (tokenInfo) {
        var now = new Date();
        return tokenInfo.expiresAt.getTime() - now.getTime() > this.REFRESH_THRESHOLD;
    };
    /**
     * Refresh the token
     * تجديد الرمز المميز
     */
    TokenManager.prototype.refreshToken = function (settings, prisma) {
        return __awaiter(this, void 0, void 0, function () {
            var params, response, _a, access_token, expires_in, expiresAt, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 3, , 4]);
                        params = new URLSearchParams();
                        params.append('grant_type', 'client_credentials');
                        if (settings.clientId) {
                            params.append('client_id', settings.clientId);
                        }
                        if (settings.clientSecret) {
                            params.append('client_secret', settings.clientSecret);
                        }
                        return [4 /*yield*/, axios_1.default.post('https://api.invoicing.eta.gov.eg/api/v1/token', params, {
                                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                                validateStatus: function (status) { return status === 200; }
                            })];
                    case 1:
                        response = _b.sent();
                        _a = response.data, access_token = _a.access_token, expires_in = _a.expires_in;
                        expiresAt = new Date(Date.now() + expires_in * 1000);
                        // Update cache
                        if (settings.clientId) {
                            this.tokenCache.set(settings.clientId, {
                                token: access_token,
                                expiresAt: expiresAt,
                            });
                        }
                        // Update database
                        return [4 /*yield*/, prisma.settings.update({
                                where: { id: settings.id },
                                data: {
                                    token: access_token,
                                    tokenExpiry: expiresAt
                                }
                            })];
                    case 2:
                        // Update database
                        _b.sent();
                        logger_1.default.info('Token refreshed successfully', { clientId: settings.clientId });
                        return [2 /*return*/, access_token];
                    case 3:
                        error_1 = _b.sent();
                        logger_1.default.error('Failed to refresh token', {
                            error: error_1.message,
                            clientId: settings.clientId
                        });
                        throw new Error('Failed to refresh token: ' + error_1.message);
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Clear token cache for a specific client
     * مسح ذاكرة التخزين المؤقت للرمز لعميل محدد
     */
    TokenManager.prototype.clearCache = function (clientId) {
        this.tokenCache.delete(clientId);
        this.refreshPromises.delete(clientId);
    };
    /**
     * Clear all token caches
     * مسح جميع ذاكرات التخزين المؤقت للرموز
     */
    TokenManager.prototype.clearAllCaches = function () {
        this.tokenCache.clear();
        this.refreshPromises.clear();
    };
    return TokenManager;
}());
exports.TokenManager = TokenManager;
