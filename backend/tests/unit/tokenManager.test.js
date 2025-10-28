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
var tokenManager_1 = require("../../src/services/tokenManager");
var axios_1 = require("axios");
var jest_mock_extended_1 = require("jest-mock-extended");
jest.mock('axios');
jest.mock('@prisma/client');
var mockPrismaClient;
var tokenManager;
describe('TokenManager', function () {
    var mockPrismaClient;
    var tokenManager;
    beforeEach(function () {
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        tokenManager = tokenManager_1.TokenManager.getInstance();
        tokenManager.clearAllCaches();
    });
    describe('getValidToken', function () {
        it('should return null for v0.9 API version', function () { return __awaiter(void 0, void 0, void 0, function () {
            var token;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue({
                            id: 1,
                            apiVersion: 'v0.9',
                            clientId: 'test-client',
                            clientSecret: 'test-secret',
                            token: null,
                            tokenExpiry: null,
                            companyId: 1,
                            language: 'en',
                            theme: 'light',
                            currency: 'EGP',
                            lastSync: new Date(),
                            syncedAt: new Date(),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        return [4 /*yield*/, tokenManager.getValidToken(mockPrismaClient)];
                    case 1:
                        token = _a.sent();
                        expect(token).toBeNull();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should refresh token when expired', function () { return __awaiter(void 0, void 0, void 0, function () {
            var expiredDate, token;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        expiredDate = new Date(Date.now() - 3600000);
                        mockPrismaClient.settings.findFirst.mockResolvedValue({
                            id: 1,
                            apiVersion: 'v1.0',
                            clientId: 'test-client',
                            clientSecret: 'test-secret',
                            token: 'old-token',
                            tokenExpiry: expiredDate,
                            companyId: 1,
                            language: 'en',
                            theme: 'light',
                            currency: 'EGP',
                            lastSync: new Date(),
                            syncedAt: new Date(),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        axios_1.default.post.mockResolvedValueOnce({
                            status: 200,
                            data: {
                                access_token: 'new-token',
                                expires_in: 3600
                            }
                        });
                        return [4 /*yield*/, tokenManager.getValidToken(mockPrismaClient)];
                    case 1:
                        token = _a.sent();
                        expect(token).toBe('new-token');
                        expect(mockPrismaClient.settings.update).toHaveBeenCalled();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should reuse valid token from cache', function () { return __awaiter(void 0, void 0, void 0, function () {
            var futureDate, firstToken, secondToken;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        futureDate = new Date(Date.now() + 3600000);
                        mockPrismaClient.settings.findFirst.mockResolvedValue({
                            id: 1,
                            apiVersion: 'v1.0',
                            clientId: 'test-client',
                            clientSecret: 'test-secret',
                            token: 'cached-token',
                            tokenExpiry: futureDate,
                            companyId: 1,
                            language: 'en',
                            theme: 'light',
                            currency: 'EGP',
                            lastSync: new Date(),
                            syncedAt: new Date(),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        axios_1.default.post.mockResolvedValueOnce({
                            status: 200,
                            data: {
                                access_token: 'cached-token',
                                expires_in: 3600
                            }
                        });
                        return [4 /*yield*/, tokenManager.getValidToken(mockPrismaClient)];
                    case 1:
                        firstToken = _a.sent();
                        return [4 /*yield*/, tokenManager.getValidToken(mockPrismaClient)];
                    case 2:
                        secondToken = _a.sent();
                        expect(firstToken).toBe('cached-token');
                        expect(secondToken).toBe('cached-token');
                        expect(axios_1.default.post).toHaveBeenCalledTimes(1);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle refresh errors gracefully', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue({
                            id: 1,
                            apiVersion: 'v1.0',
                            clientId: 'test-client',
                            clientSecret: 'test-secret',
                            token: null,
                            tokenExpiry: null,
                            companyId: 1,
                            language: 'en',
                            theme: 'light',
                            currency: 'EGP',
                            lastSync: new Date(),
                            syncedAt: new Date(),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        axios_1.default.post.mockRejectedValueOnce(new Error('Network error'));
                        return [4 /*yield*/, expect(tokenManager.getValidToken(mockPrismaClient))
                                .rejects
                                .toThrow('Failed to refresh token: Network error')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should prevent concurrent refresh requests', function () { return __awaiter(void 0, void 0, void 0, function () {
            var _a, token1, token2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue({
                            id: 1,
                            apiVersion: 'v1.0',
                            clientId: 'test-client',
                            clientSecret: 'test-secret',
                            token: null,
                            tokenExpiry: null,
                            companyId: 1,
                            language: 'en',
                            theme: 'light',
                            currency: 'EGP',
                            lastSync: new Date(),
                            syncedAt: new Date(),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        axios_1.default.post.mockResolvedValue({
                            status: 200,
                            data: {
                                access_token: 'new-token',
                                expires_in: 3600
                            }
                        });
                        return [4 /*yield*/, Promise.all([
                                tokenManager.getValidToken(mockPrismaClient),
                                tokenManager.getValidToken(mockPrismaClient)
                            ])];
                    case 1:
                        _a = _b.sent(), token1 = _a[0], token2 = _a[1];
                        expect(token1).toBe('new-token');
                        expect(token2).toBe('new-token');
                        expect(axios_1.default.post).toHaveBeenCalled();
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
