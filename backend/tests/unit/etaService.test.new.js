"use strict";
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
var globals_1 = require("@jest/globals");
var axios_1 = require("axios");
var dbManager_1 = require("../../src/config/dbManager");
var jest_mock_extended_1 = require("jest-mock-extended");
var mockEtaService_1 = require("../mocks/mockEtaService");
// Mock axios with proper typing
var mockAxios = globals_1.jest.mocked(axios_1.default);
globals_1.jest.mock('axios', function () { return mockAxios; });
// Mock other dependencies
globals_1.jest.mock('../../src/config/logger');
globals_1.jest.mock('../../src/config/dbManager');
describe('ETAService', function () {
    var etaService;
    var mockPrismaClient;
    var mockDbManager;
    // Create complete settings mock
    var mockSettings = {
        id: 1,
        companyId: 1,
        language: 'en',
        theme: 'light',
        currency: 'EGP',
        clientId: 'test-client-id',
        clientSecret: 'test-client-secret',
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000),
        lastSync: new Date(),
        syncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
    };
    // Helper function to create settings object
    var createMockSettings = function (overrides) {
        if (overrides === void 0) { overrides = {}; }
        return (__assign(__assign({}, mockSettings), overrides));
    };
    beforeEach(function () {
        globals_1.jest.clearAllMocks();
        // Initialize mock client
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        mockPrismaClient.settings.findFirst.mockReturnValue({
            then: function (resolve) { return resolve(mockSettings); }
        });
        // Setup DatabaseManager mock
        var mockDbManagerInstance = {
            getPrismaClient: function () { return mockPrismaClient; },
            prisma: mockPrismaClient,
            currentCompany: 1,
            getClient: globals_1.jest.fn().mockReturnValue(mockPrismaClient),
            init: globals_1.jest.fn(),
            createSchema: globals_1.jest.fn(),
            dropSchema: globals_1.jest.fn(),
            resetSchema: globals_1.jest.fn(),
            migrate: globals_1.jest.fn(),
            seed: globals_1.jest.fn(),
            backup: globals_1.jest.fn(),
            restore: globals_1.jest.fn(),
            close: globals_1.jest.fn(),
            disconnect: globals_1.jest.fn(),
            connect: globals_1.jest.fn(),
            createCompanyDB: globals_1.jest.fn(),
            switchCompanyDB: globals_1.jest.fn(),
            getSchemaName: globals_1.jest.fn(),
            getConnectionString: globals_1.jest.fn(),
            getDatabaseName: globals_1.jest.fn(),
            validateConnection: globals_1.jest.fn(),
            isInitialized: globals_1.jest.fn(),
            isConnected: globals_1.jest.fn(),
            isMigrated: globals_1.jest.fn(),
            hasSchema: globals_1.jest.fn()
        };
        dbManager_1.default.getInstance = globals_1.jest.fn().mockReturnValue(mockDbManagerInstance);
        // Initialize service
        etaService = mockEtaService_1.TestableETAService.getInstance();
    });
    describe('fetchInvoicesFromETA', function () {
        it('should fetch invoices successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockResponse, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockResponse = {
                            data: {
                                documents: [{ id: '123', status: 'Valid' }],
                                totalCount: 1
                            },
                            status: 200,
                            statusText: 'OK',
                            headers: {},
                            config: {}
                        };
                        mockAxios.get.mockResolvedValue(mockResponse);
                        return [4 /*yield*/, etaService.fetchInvoicesFromETA({
                                startDate: '2025-10-01',
                                endDate: '2025-10-14'
                            })];
                    case 1:
                        result = _a.sent();
                        expect(result.documents).toHaveLength(1);
                        expect(result.metadata.totalCount).toBe(1);
                        expect(mockAxios.get).toHaveBeenCalledWith(expect.stringContaining('/api/v1.0/documentsubmissions'), expect.any(Object));
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle API errors', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockAxios.get.mockRejectedValue(new Error('API Error'));
                        return [4 /*yield*/, expect(etaService.fetchInvoicesFromETA({}))
                                .rejects
                                .toThrow('Failed to fetch invoices: API Error')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('downloadInvoicePDF', function () {
        it('should download PDF successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockPdfBuffer, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPdfBuffer = Buffer.from('fake pdf content');
                        mockAxios.get.mockResolvedValue({ data: mockPdfBuffer });
                        return [4 /*yield*/, etaService.downloadInvoicePDF('123')];
                    case 1:
                        result = _a.sent();
                        expect(Buffer.isBuffer(result)).toBe(true);
                        expect(mockAxios.get).toHaveBeenCalledWith(expect.stringContaining('/documents/123/pdf'), expect.any(Object));
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('submitDocument', function () {
        var testDoc = {
            issuerId: '123',
            receiverId: '456',
            documentId: 'DOC-123'
        };
        it('should submit document successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockResponse, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                        mockResponse = {
                            data: {
                                submissionId: '123',
                                status: 'VALID',
                                validationResults: []
                            },
                            status: 200,
                            statusText: 'OK',
                            headers: {},
                            config: {}
                        };
                        mockAxios.post.mockResolvedValue(mockResponse);
                        return [4 /*yield*/, etaService.submitDocument(testDoc)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual(mockResponse.data);
                        expect(mockAxios.post).toHaveBeenCalledWith(expect.stringContaining('/api/v1.0/documentsubmissions'), testDoc, expect.any(Object));
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle submission errors', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                        mockAxios.post.mockRejectedValue(new Error('Submission failed'));
                        return [4 /*yield*/, expect(etaService.submitDocument(testDoc))
                                .rejects
                                .toThrow('Failed to submit document to ETA')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
