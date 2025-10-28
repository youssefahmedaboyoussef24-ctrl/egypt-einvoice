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
var globals_1 = require("@jest/globals");
var axios_1 = require("axios");
var jest_mock_extended_1 = require("jest-mock-extended");
var etaService_1 = require("../../src/services/etaService");
var mockedAxios = axios_1.default;
// Mock axios
globals_1.jest.mock('axios');
// Mock Logger
globals_1.jest.mock('../../src/config/logger', function () { return ({
    error: globals_1.jest.fn(),
    info: globals_1.jest.fn(),
    debug: globals_1.jest.fn()
}); });
// Create mock settings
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
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSync: null,
    syncedAt: null
};
// Create mock Prisma client
var mockPrismaClient = (0, jest_mock_extended_1.mockDeep)();
mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
// Mock DatabaseManager
var mockDbManager = {
    getPrismaClient: globals_1.jest.fn().mockReturnValue(mockPrismaClient)
};
globals_1.jest.mock('../../src/config/dbManager', function () { return ({
    getInstance: globals_1.jest.fn().mockReturnValue(mockDbManager)
}); });
describe('ETAService', function () {
    var etaService;
    beforeEach(function () {
        // Reset all mocks before each test
        globals_1.jest.clearAllMocks();
        etaService = (0, jest_mock_extended_1.mockDeep)();
        globals_1.jest.spyOn(etaService_1.default, 'getInstance').mockReturnValue(etaService);
    });
    describe('fetchInvoicesFromETA', function () {
        it('should fetch invoices successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockApiResponse, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockApiResponse = {
                            status: 'success',
                            validationResults: [],
                            documents: [
                                {
                                    id: '123',
                                    status: 'accepted'
                                }
                            ],
                            totalCount: 1
                        };
                        // Mock axios response
                        mockedAxios.get.mockResolvedValue({ data: mockApiResponse });
                        return [4 /*yield*/, etaService.fetchInvoicesFromETA({
                                startDate: '2025-10-01',
                                endDate: '2025-10-14'
                            })];
                    case 1:
                        result = _a.sent();
                        expect(result.documents).toHaveLength(1);
                        expect(result.metadata.totalCount).toBe(1);
                        expect(mockedAxios.get).toHaveBeenCalledTimes(1);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle errors gracefully', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Mock error response
                        mockedAxios.get.mockRejectedValue(new Error('API Error'));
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
                        mockedAxios.get.mockResolvedValue({ data: mockPdfBuffer });
                        return [4 /*yield*/, etaService.downloadInvoicePDF('123')];
                    case 1:
                        result = _a.sent();
                        expect(Buffer.isBuffer(result)).toBe(true);
                        expect(axios_1.default.get).toHaveBeenCalledWith(expect.stringContaining('/documents/123/pdf'), expect.any(Object));
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('downloadMultipleInvoices', function () {
        it('should download and zip multiple PDFs', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockPdfBuffer, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockPdfBuffer = Buffer.from('fake pdf content');
                        mockedAxios.get.mockResolvedValue({ data: mockPdfBuffer });
                        return [4 /*yield*/, etaService.downloadMultipleInvoices(['123', '456'])];
                    case 1:
                        result = _a.sent();
                        expect(Buffer.isBuffer(result)).toBe(true);
                        expect(axios_1.default.get).toHaveBeenCalledTimes(2);
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('validateCompany', function () {
        it('should validate company credentials successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockAuthResponse, mockCompanyInfo, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockAuthResponse = {
                            data: {
                                access_token: 'test-token',
                                token_type: 'Bearer',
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
                                taxId: '12345',
                                address: 'Test Address'
                            },
                            status: 200,
                            statusText: 'OK',
                            headers: {},
                            config: {}
                        };
                        // Setup mock responses
                        mockedAxios.post.mockResolvedValueOnce(mockAuthResponse);
                        mockedAxios.get.mockResolvedValueOnce(mockCompanyInfo);
                        return [4 /*yield*/, etaService.validateCompany('test-client-id', 'test-client-secret')];
                    case 1:
                        result = _a.sent();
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
                        mockedAxios.post.mockRejectedValue(new Error('Invalid credentials'));
                        return [4 /*yield*/, etaService.validateCompany('invalid-id', 'invalid-secret')];
                    case 1:
                        result = _a.sent();
                        expect(result.success).toBe(false);
                        expect(result.error).toBe('Invalid credentials');
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
