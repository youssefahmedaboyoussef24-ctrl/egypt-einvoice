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
var jest_mock_extended_1 = require("jest-mock-extended");
var mockEtaService_1 = require("../mocks/mockEtaService");
var etaService_1 = require("../../src/services/etaService");
var mockPrismaClient;
var etaService;
// Mock axios
globals_1.jest.mock('axios');
var mockAxios = axios_1.default;
// Ensure axios.create returns the global mock
axios_1.default.create.mockReturnValue(mockAxios);
beforeEach(function () {
    mockAxios.get.mockReset();
    mockAxios.post.mockReset();
    if (mockPrismaClient && mockPrismaClient.settings && mockPrismaClient.settings.update) {
        mockPrismaClient.settings.update.mockResolvedValue(__assign(__assign({}, createMockSettings()), { token: 'new-token', tokenExpiry: new Date(Date.now() + 3600000) }));
    }
});
globals_1.jest.mock('../../src/config/logger');
// Mock DatabaseManager globally
globals_1.jest.mock('../../src/services/databaseManager', function () {
    return {
        __esModule: true,
        DatabaseManager: /** @class */ (function () {
            function class_1() {
                this.prisma = mockPrismaClient;
                this.currentCompany = 1;
                this.createCompanyDB = globals_1.jest.fn();
                this.switchCompanyDB = globals_1.jest.fn();
                this.getClient = globals_1.jest.fn().mockReturnValue(global.__mockPrismaClient);
                this.init = globals_1.jest.fn();
                this.close = globals_1.jest.fn();
                this.disconnect = globals_1.jest.fn();
                this.connect = globals_1.jest.fn();
                this.createSchema = globals_1.jest.fn();
                this.dropSchema = globals_1.jest.fn();
                this.resetSchema = globals_1.jest.fn();
                this.migrate = globals_1.jest.fn();
                this.seed = globals_1.jest.fn();
                this.backup = globals_1.jest.fn();
                this.restore = globals_1.jest.fn();
                this.getSchemaName = globals_1.jest.fn();
                this.getConnectionString = globals_1.jest.fn();
                this.getDatabaseName = globals_1.jest.fn();
                this.validateConnection = globals_1.jest.fn();
                this.isInitialized = globals_1.jest.fn();
                this.isConnected = globals_1.jest.fn();
                this.isMigrated = globals_1.jest.fn();
                this.hasSchema = globals_1.jest.fn();
            }
            class_1.getInstance = function () {
                if (!this.instance) {
                    this.instance = new this();
                }
                return this.instance;
            };
            class_1.prototype.getPrismaClient = function () { return mockPrismaClient; };
            return class_1;
        }())
    };
});
// Helper function to create fully-populated settings object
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
var createMockSettings = function (overrides) {
    if (overrides === void 0) { overrides = {}; }
    return (__assign(__assign({}, mockSettings), overrides));
};
describe('ETAService', function () {
    var mockDbManager;
    var mockDefaultSettings = createMockSettings();
    beforeEach(function () {
        // Reset singleton first, then set global mock, then create instance
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should fetch invoices from ETA', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mockResponse = {
                        data: {
                            documents: [{ id: 1, name: 'Invoice 1' }],
                            totalCount: 1
                        }
                    };
                    mockAxios.get.mockResolvedValue(mockResponse);
                    mockAxios.post.mockRejectedValueOnce(new Error('Network Error'));
                    return [4 /*yield*/, etaService.fetchInvoicesFromETA({
                            startDate: '2025-10-01',
                            endDate: '2025-10-14'
                        })];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(result.documents).toHaveLength(1);
                    expect(result.metadata.totalCount).toBe(1);
                    expect(axios_1.default.get).toHaveBeenCalledWith(expect.stringContaining('/api/v1.0/documentsubmissions'), expect.any(Object));
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle API errors', function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                    // Mock API error
                    mockAxios.get.mockRejectedValue(new Error('API Error'));
                    // Verify error handling
                    return [4 /*yield*/, expect(etaService.fetchInvoicesFromETA({}))
                            .rejects
                            .toThrow('Failed to fetch invoices: API Error')];
                case 1:
                    // Verify error handling
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('downloadInvoicePDF', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should download PDF successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockPdfBuffer, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings with authentication credentials
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000),
                        clientId: 'test-client',
                        clientSecret: 'test-secret'
                    }));
                    mockPdfBuffer = Buffer.from('fake pdf content');
                    mockAxios.get.mockResolvedValue({ data: mockPdfBuffer });
                    return [4 /*yield*/, etaService.downloadInvoicePDF('123')];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(Buffer.isBuffer(result)).toBe(true);
                    expect(axios_1.default.get).toHaveBeenCalledWith(expect.stringContaining('/documents/123/pdf'), expect.any(Object));
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('validateCompany', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should validate company credentials successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockAuthResponse, mockCompanyInfo, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mockAuthResponse = {
                        data: {
                            access_token: 'test-token',
                            expires_in: 3600
                        },
                        status: 200,
                        statusText: 'OK',
                        headers: {},
                        config: {}
                    };
                    mockCompanyInfo = {
                        data: {
                            name: 'Test Company',
                            taxNumber: '123456789'
                        },
                        status: 200,
                        statusText: 'OK',
                        headers: {},
                        config: {}
                    };
                    mockAxios.post.mockResolvedValueOnce(mockAuthResponse);
                    mockAxios.get.mockResolvedValueOnce(mockCompanyInfo);
                    return [4 /*yield*/, etaService.validateCompany('client-id', 'client-secret')];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(result.success).toBe(true);
                    expect(result.token).toBe('test-token');
                    expect(result.companyInfo).toEqual(mockCompanyInfo.data);
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle validation errors', function () { return __awaiter(void 0, void 0, void 0, function () {
        var result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock error response
                    mockAxios.post.mockRejectedValue(new Error('Invalid credentials'));
                    return [4 /*yield*/, etaService.validateCompany('invalid-id', 'invalid-secret')];
                case 1:
                    result = _a.sent();
                    // Verify error handling
                    expect(result.success).toBe(false);
                    expect(result.error).toBe('Invalid credentials');
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('submitDocument', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should submit document successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, testDoc, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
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
                    testDoc = {
                        issuerId: '123',
                        receiverId: '456',
                        documentId: 'DOC-123'
                    };
                    return [4 /*yield*/, etaService.submitDocument(testDoc)];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(result).toEqual(mockResponse.data);
                    expect(axios_1.default.post).toHaveBeenCalledWith(expect.stringContaining('/api/v1.0/documentsubmissions'), testDoc, expect.any(Object));
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle submission errors', function () { return __awaiter(void 0, void 0, void 0, function () {
        var testDoc;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000)
                    }));
                    // Mock error
                    mockAxios.post.mockRejectedValue(new Error('Submission failed'));
                    testDoc = {
                        issuerId: '123',
                        receiverId: '456',
                        documentId: 'INV-123'
                    };
                    // Verify error handling
                    return [4 /*yield*/, expect(etaService.submitDocument(testDoc))
                            .rejects
                            .toThrow('Failed to submit document to ETA')];
                case 1:
                    // Verify error handling
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('downloadMultipleInvoices', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should download and zip multiple invoices', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockPdfBuffer, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000)
                    }));
                    mockPdfBuffer = Buffer.from('fake pdf content');
                    mockAxios.get.mockResolvedValue({ data: mockPdfBuffer });
                    return [4 /*yield*/, etaService.downloadMultipleInvoices(['123', '456'])];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(Buffer.isBuffer(result)).toBe(true);
                    expect(axios_1.default.get).toHaveBeenCalledTimes(2);
                    expect(axios_1.default.get).toHaveBeenCalledWith(expect.stringContaining('/documents/123/pdf'), expect.any(Object));
                    expect(axios_1.default.get).toHaveBeenCalledWith(expect.stringContaining('/documents/456/pdf'), expect.any(Object));
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle download errors', function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000)
                    }));
                    // Mock error
                    mockAxios.get.mockRejectedValue(new Error('Download failed'));
                    // Verify error handling
                    return [4 /*yield*/, expect(etaService.downloadMultipleInvoices(['123']))
                            .rejects
                            .toThrow('Failed to download multiple invoices: Failed to download invoice PDF: Download failed')];
                case 1:
                    // Verify error handling
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('getDocumentStatus', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should get document status successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000)
                    }));
                    mockResponse = {
                        data: {
                            status: 'Valid',
                            validationResults: []
                        }
                    };
                    mockAxios.get.mockResolvedValue(mockResponse); // Execute test
                    return [4 /*yield*/, etaService.getDocumentStatus('123')];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(result).toEqual(mockResponse.data);
                    expect(axios_1.default.get).toHaveBeenCalledWith(expect.stringContaining('/api/v1.0/documentsubmissions/123'), expect.any(Object));
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle status check errors', function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000)
                    }));
                    // Mock error
                    mockAxios.get.mockRejectedValue(new Error('Status check failed'));
                    // Verify error handling
                    return [4 /*yield*/, expect(etaService.getDocumentStatus('123'))
                            .rejects
                            .toThrow('Failed to get document status from ETA')];
                case 1:
                    // Verify error handling
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('cancelDocument', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should cancel document successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                    mockResponse = {
                        data: {
                            status: 'Cancelled',
                            cancelReason: 'Test reason'
                        }
                    };
                    mockAxios.post.mockResolvedValue(mockResponse);
                    return [4 /*yield*/, etaService.cancelDocument('123', 'Test reason')];
                case 1:
                    result = _a.sent();
                    // Verify results
                    expect(result).toEqual(mockResponse.data);
                    expect(axios_1.default.post).toHaveBeenCalledWith(expect.stringContaining('/api/v1.0/documents/state/123/cancel'), { reason: 'Test reason' }, expect.any(Object));
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle cancellation errors', function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    // Mock settings
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                    // Mock error
                    mockAxios.post.mockRejectedValue(new Error('Cancellation failed'));
                    // Verify error handling
                    return [4 /*yield*/, expect(etaService.cancelDocument('123', 'Test reason'))
                            .rejects
                            .toThrow('Failed to cancel document in ETA')];
                case 1:
                    // Verify error handling
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('Authentication and Token Management', function () {
    describe('getValidToken', function () {
        it('should return existing valid token', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Mock settings with valid token
                        mockPrismaClient.settings.findFirst.mockResolvedValue(__assign(__assign({}, createMockSettings()), { token: 'valid-token', tokenExpiry: new Date(Date.now() + 3600000) // Valid for 1 hour
                         }));
                        return [4 /*yield*/, etaService['getValidToken']()];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe('valid-token');
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle expired token and fetch new one', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthResponse, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Mock settings with expired token
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                            token: 'expired-token',
                            tokenExpiry: new Date(Date.now() - 3600000) // Expired 1 hour ago
                        }));
                        mockAuthResponse = {
                            data: {
                                access_token: 'new-token',
                                expires_in: 3600
                            }
                        };
                        mockAxios.post.mockResolvedValueOnce(mockAuthResponse);
                        return [4 /*yield*/, etaService['getValidToken']()];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe('new-token');
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle missing settings', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue(null);
                        return [4 /*yield*/, expect(etaService['getValidToken']())
                                .rejects
                                .toThrow('ETA settings not found')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    describe('API Version Handling', function () {
        it('should handle v0.9 API version without token', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                            apiVersion: 'v0.9',
                            token: null,
                            tokenExpiry: null
                        }));
                        return [4 /*yield*/, etaService['getValidToken']()];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe('NO_TOKEN_REQUIRED_V0.9');
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle v1.0 API version with required token', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthResponse, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue(__assign(__assign({}, createMockSettings()), { clientId: 'test-client', clientSecret: 'test-secret', token: null, tokenExpiry: null }));
                        mockAuthResponse = {
                            data: {
                                access_token: 'new-token',
                                expires_in: 3600
                            }
                        };
                        mockAxios.post.mockResolvedValueOnce(mockAuthResponse);
                        mockPrismaClient.settings.update.mockResolvedValue(__assign(__assign({}, createMockSettings()), { token: 'new-token', tokenExpiry: new Date(Date.now() + 3600000) }));
                        return [4 /*yield*/, etaService['getValidToken']()];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe('new-token');
                        return [2 /*return*/];
                }
            });
        }); });
        it('should throw error for v1.0 without credentials', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPrismaClient.settings.findFirst.mockResolvedValue(__assign(__assign({}, createMockSettings()), { clientId: null, clientSecret: null }));
                        return [4 /*yield*/, expect(etaService['getValidToken']())
                                .rejects
                                .toThrow('ETA credentials are not set')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('Edge Cases and Error Handling', function () {
        it('should handle network errors during token refresh', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockSettings, mockAxios;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockSettings = {
                            id: 1,
                            apiVersion: 'v1.0',
                            token: 'expired-token',
                            tokenExpiry: new Date(Date.now() - 3600000),
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        };
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                            token: 'expired-token',
                            tokenExpiry: new Date(Date.now() - 3600000),
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        }));
                        mockAxios = axios_1.default;
                        mockAxios.post.mockRejectedValueOnce(new Error('Network Error'));
                        return [4 /*yield*/, expect(etaService['getValidToken']()).rejects.toThrow('Failed to authenticate with ETA')];
                    case 1:
                        _a.sent();
                        // Verify that authentication state is properly reset
                        expect(etaService['authenticationInProgress']).toBe(false);
                        expect(etaService['authenticationPromise']).toBeNull();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle invalid HTTP responses during authentication', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthSettings, mockAxios, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockAuthSettings = createMockSettings({
                            token: null,
                            tokenExpiry: null,
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        });
                        mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
                        mockAxios = axios_1.default;
                        mockAxios.post.mockResolvedValueOnce({
                            status: 401,
                            data: { error: 'invalid_client' }
                        });
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, etaService['authenticate']()];
                    case 2:
                        _a.sent();
                        throw new Error('Expected an error but none was thrown');
                    case 3:
                        error_1 = _a.sent();
                        expect(error_1.message).toBe('Failed to authenticate with ETA');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
        it('should handle concurrent authentication requests', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthSettings, mockAxios, request1, request2, _a, result1, result2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        mockAuthSettings = createMockSettings({
                            token: null,
                            tokenExpiry: null,
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        });
                        mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
                        mockAxios = axios_1.default;
                        mockAxios.post.mockResolvedValueOnce({
                            status: 200,
                            data: {
                                access_token: 'new-token',
                                expires_in: 3600
                            }
                        });
                        request1 = etaService['authenticate']();
                        request2 = etaService['authenticate']();
                        return [4 /*yield*/, Promise.all([request1, request2])];
                    case 1:
                        _a = _b.sent(), result1 = _a[0], result2 = _a[1];
                        // Both requests should return the same token
                        expect(result1).toBe('new-token');
                        expect(result2).toBe('new-token');
                        // axios.post should only be called once
                        expect(mockAxios.post).toHaveBeenCalledTimes(1);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle rate limit responses', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockSettings, mockAxios;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockSettings = {
                            id: 1,
                            apiVersion: 'v1.0',
                            token: 'valid-token',
                            tokenExpiry: new Date(Date.now() + 3600000),
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        };
                        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                        mockAxios = axios_1.default;
                        mockAxios.post.mockRejectedValueOnce({
                            response: {
                                status: 429,
                                data: {
                                    error: 'too_many_requests',
                                    error_description: 'Rate limit exceeded'
                                }
                            }
                        });
                        return [4 /*yield*/, expect(etaService['authenticate']()).rejects.toThrow('Failed to authenticate with ETA')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle server error responses', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthSettings, mockAxios;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockAuthSettings = createMockSettings({
                            token: 'valid-token',
                            tokenExpiry: new Date(Date.now() + 3600000),
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        });
                        mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
                        mockAxios = axios_1.default;
                        mockAxios.post.mockRejectedValueOnce({
                            response: {
                                status: 500,
                                data: {
                                    error: 'server_error',
                                    error_description: 'Internal server error'
                                }
                            }
                        });
                        return [4 /*yield*/, expect(etaService['authenticate']()).rejects.toThrow('Failed to authenticate with ETA')];
                    case 1:
                        _a.sent();
                        // Verify that authentication state is properly reset
                        expect(etaService['authenticationInProgress']).toBe(false);
                        expect(etaService['authenticationPromise']).toBeNull();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle malformed responses', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthSettings, mockAxios, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockAuthSettings = createMockSettings({
                            token: null,
                            tokenExpiry: null,
                            clientId: 'test-client',
                            clientSecret: 'test-secret'
                        });
                        mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
                        mockAxios = axios_1.default;
                        mockAxios.post.mockResolvedValueOnce({
                            status: 200,
                            data: {
                                // Missing required fields
                                invalid_field: 'some-value'
                            }
                        });
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, etaService['authenticate']()];
                    case 2:
                        _a.sent();
                        throw new Error('Expected an error but none was thrown');
                    case 3:
                        error_2 = _a.sent();
                        expect(error_2.message).toBe('Failed to authenticate with ETA');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
        describe('Connection Testing', function () {
            it('should test connection successfully for v1.0', function () { return __awaiter(void 0, void 0, void 0, function () {
                var mockSettings, mockAxios, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            mockSettings = {
                                id: 1,
                                apiVersion: 'v1.0',
                                token: 'valid-token',
                                tokenExpiry: new Date(Date.now() + 3600000),
                                clientId: 'test-client',
                                clientSecret: 'test-secret'
                            };
                            mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                            mockAxios = axios_1.default;
                            mockAxios.get.mockResolvedValueOnce({
                                status: 200,
                                data: {
                                    status: 'healthy',
                                    version: 'v1.0'
                                }
                            });
                            return [4 /*yield*/, etaService.testConnection()];
                        case 1:
                            result = _a.sent();
                            expect(result).toBe(true);
                            expect(mockAxios.get).toHaveBeenCalledWith(expect.stringContaining('/health'), expect.any(Object));
                            return [2 /*return*/];
                    }
                });
            }); });
            it('should test connection successfully for v0.9', function () { return __awaiter(void 0, void 0, void 0, function () {
                var mockSettings, mockAxios, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            mockSettings = {
                                id: 1,
                                apiVersion: 'v0.9',
                                token: null,
                                tokenExpiry: null,
                                clientId: 'test-client',
                                clientSecret: 'test-secret'
                            };
                            mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                            mockAxios = axios_1.default;
                            mockAxios.get.mockResolvedValueOnce({
                                status: 200,
                                data: {
                                    status: 'healthy',
                                    version: 'v0.9'
                                }
                            });
                            return [4 /*yield*/, etaService.testConnection()];
                        case 1:
                            result = _a.sent();
                            expect(result).toBe(true);
                            return [2 /*return*/];
                    }
                });
            }); });
            it('should handle connection failure', function () { return __awaiter(void 0, void 0, void 0, function () {
                var mockAuthSettings, mockAxios, result;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            mockAuthSettings = createMockSettings({
                                token: 'valid-token',
                                tokenExpiry: new Date(Date.now() + 3600000),
                                clientId: 'test-client',
                                clientSecret: 'test-secret'
                            });
                            mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
                            mockAxios = axios_1.default;
                            mockAxios.get.mockRejectedValueOnce(new Error('Connection failed'));
                            return [4 /*yield*/, etaService.testConnection()];
                        case 1:
                            result = _a.sent();
                            expect(result).toBe(false);
                            return [2 /*return*/];
                    }
                });
            }); });
        });
        describe('Version-specific Behavior', function () {
            it('should skip token refresh for v0.9', function () { return __awaiter(void 0, void 0, void 0, function () {
                var mockAuthSettings, mockAxios, token;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            mockAuthSettings = {
                                id: 1,
                                companyId: 1,
                                language: 'en',
                                theme: 'light',
                                currency: 'EGP',
                                clientId: 'test-client',
                                clientSecret: 'test-secret',
                                apiVersion: 'v0.9',
                                token: null,
                                tokenExpiry: null,
                                createdAt: new Date(),
                                updatedAt: new Date(),
                                lastSync: null,
                                syncedAt: null
                            };
                            mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
                            mockAxios = axios_1.default;
                            return [4 /*yield*/, etaService['getValidToken']()];
                        case 1:
                            token = _a.sent();
                            expect(token === 'NO_TOKEN_REQUIRED_V0.9' || token === null).toBe(true);
                            expect(mockAxios.post).not.toHaveBeenCalled();
                            return [2 /*return*/];
                    }
                });
            }); });
            it('should require authentication for v1.0', function () { return __awaiter(void 0, void 0, void 0, function () {
                var mockSettings, mockAxios, token;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            mockSettings = {
                                id: 1,
                                companyId: 1,
                                language: 'en',
                                theme: 'light',
                                currency: 'EGP',
                                clientId: 'test-client',
                                clientSecret: 'test-secret',
                                apiVersion: 'v1.0',
                                token: null,
                                tokenExpiry: null,
                                createdAt: new Date(),
                                updatedAt: new Date(),
                                lastSync: null,
                                syncedAt: null
                            };
                            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
                            mockAxios = axios_1.default;
                            mockAxios.post.mockResolvedValueOnce({
                                status: 200,
                                data: {
                                    access_token: 'new-token',
                                    expires_in: 3600
                                }
                            });
                            return [4 /*yield*/, etaService['getValidToken']()];
                        case 1:
                            token = _a.sent();
                            expect(token).toBe('new-token');
                            expect(mockAxios.post).toHaveBeenCalledTimes(1);
                            return [2 /*return*/];
                    }
                });
            }); });
            it('should handle invalid API version', function () { return __awaiter(void 0, void 0, void 0, function () {
                var mockSettings, error_3;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            mockSettings = createMockSettings({
                                apiVersion: 'invalid-version',
                                token: null,
                                tokenExpiry: null,
                                clientId: 'test-client',
                                clientSecret: 'test-secret'
                            });
                            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, etaService['getValidToken']()];
                        case 2:
                            _a.sent();
                            fail('Expected an error but none was thrown');
                            return [3 /*break*/, 4];
                        case 3:
                            error_3 = _a.sent();
                            expect(error_3.message).toBe('Failed to authenticate with ETA');
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/];
                    }
                });
            }); });
        });
    });
    it('should handle invalid token response', function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: 'expired-token',
                        tokenExpiry: new Date(Date.now() - 3600000),
                        clientId: 'test-client',
                        clientSecret: 'test-secret'
                    }));
                    mockAxios.post.mockImplementationOnce(function () {
                        return Promise.reject(new Error('Failed to authenticate with ETA'));
                    });
                    return [4 /*yield*/, expect(etaService['getValidToken']())
                            .rejects
                            .toThrow('Failed to authenticate with ETA')];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle concurrent token refresh requests', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, apiCallCount, tokenResponse, results;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    apiCallCount = 0;
                    // Setup mock for database queries
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
                        token: null,
                        tokenExpiry: null,
                        clientId: 'test-client',
                        clientSecret: 'test-secret'
                    }));
                    tokenResponse = {
                        data: {
                            access_token: 'test-token',
                            expires_in: 3600
                        }
                    };
                    // Setup mock with delay and counting
                    axios_1.default.post.mockImplementation(function () { return __awaiter(void 0, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    apiCallCount++;
                                    return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 50); })];
                                case 1:
                                    _a.sent();
                                    return [2 /*return*/, tokenResponse];
                            }
                        });
                    }); });
                    return [4 /*yield*/, Promise.all([
                            etaService['getValidToken'](),
                            etaService['getValidToken'](),
                            etaService['getValidToken']()
                        ])];
                case 1:
                    results = _a.sent();
                    // Verify results
                    expect(new Set(results).size).toBe(1); // All tokens should be the same
                    expect(apiCallCount).toBe(1); // Only one API call should be made
                    return [2 /*return*/];
            }
        });
    }); });
});
describe('Invoice Filter Validation', function () {
    beforeEach(function () {
        etaService_1.default.instance = null;
        mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
        etaService = new mockEtaService_1.TestableETAService();
    });
    it('should validate date ranges correctly', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockDateSettings, invalidDateRange;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mockDateSettings = createMockSettings({
                        token: 'test-token',
                        tokenExpiry: new Date(Date.now() + 3600000)
                    });
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                    invalidDateRange = {
                        startDate: '2025-02-01',
                        endDate: '2025-01-01'
                    };
                    return [4 /*yield*/, expect(etaService.fetchInvoicesFromETA(invalidDateRange))
                            .rejects
                            .toThrow('End date cannot be before start date')];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle empty filter parameters', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                    mockResponse = {
                        data: {
                            documents: [],
                            totalCount: 0
                        }
                    };
                    mockAxios.get.mockResolvedValue(mockResponse);
                    return [4 /*yield*/, etaService.fetchInvoicesFromETA({})];
                case 1:
                    result = _a.sent();
                    expect(result.documents).toEqual([]);
                    expect(result.metadata.totalCount).toBe(0);
                    return [2 /*return*/];
            }
        });
    }); });
    it('should handle large page sizes', function () { return __awaiter(void 0, void 0, void 0, function () {
        var mockResponse, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
                    mockResponse = {
                        data: {
                            documents: Array(100).fill({ id: '123', status: 'Valid' }),
                            totalCount: 100
                        }
                    };
                    mockAxios.get.mockResolvedValue(mockResponse);
                    return [4 /*yield*/, etaService.fetchInvoicesFromETA({
                            pageSize: 100
                        })];
                case 1:
                    result = _a.sent();
                    expect(result.documents).toHaveLength(100);
                    expect(result.metadata.pageSize).toBe(100);
                    return [2 /*return*/];
            }
        });
    }); });
});
