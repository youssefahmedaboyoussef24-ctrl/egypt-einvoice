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
var apiService_1 = require("../../src/services/apiService");
var databaseHelper_1 = require("../helpers/databaseHelper");
var etaApiMocks_1 = require("../mocks/etaApiMocks");
var nock_1 = require("nock");
var chai_1 = require("chai");
var mocha_1 = require("mocha");
(0, mocha_1.describe)('API Integration Tests', function () {
    var apiService;
    var baseUrl = 'https://api.invoicing.eta.gov.eg';
    (0, mocha_1.before)(function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: 
                // Setup test database
                return [4 /*yield*/, (0, databaseHelper_1.setupTestDatabase)()];
                case 1:
                    // Setup test database
                    _a.sent();
                    apiService = apiService_1.APIService.getInstance();
                    return [2 /*return*/];
            }
        });
    }); });
    (0, mocha_1.after)(function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: 
                // Clean up test database
                return [4 /*yield*/, (0, databaseHelper_1.cleanupTestDatabase)()];
                case 1:
                    // Clean up test database
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
    (0, mocha_1.beforeEach)(function () {
        // Reset mocks before each test
        nock_1.default.cleanAll();
    });
    (0, mocha_1.describe)('Authentication Endpoints', function () {
        (0, mocha_1.it)('should successfully generate authentication token', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // تجهيز المحاكاة للاستجابة
                        (0, nock_1.default)(baseUrl)
                            .post('/connect/token')
                            .reply(200, etaApiMocks_1.mockEtaResponses.auth.validToken);
                        return [4 /*yield*/, apiService.executeRequest('auth', 'token', {}, {
                                client_id: 'test-client',
                                client_secret: 'test-secret',
                                grant_type: 'client_credentials'
                            })];
                    case 1:
                        result = _a.sent();
                        (0, chai_1.expect)(result).to.have.property('access_token');
                        (0, chai_1.expect)(result).to.have.property('expires_in');
                        (0, chai_1.expect)(result.token_type).to.equal('Bearer');
                        return [2 /*return*/];
                }
            });
        }); });
        (0, mocha_1.it)('should handle invalid credentials', function () { return __awaiter(void 0, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        (0, nock_1.default)(baseUrl)
                            .post('/connect/token')
                            .reply(401, etaApiMocks_1.mockEtaResponses.auth.invalidCredentials);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, apiService.executeRequest('auth', 'token', {}, {
                                client_id: 'invalid',
                                client_secret: 'invalid',
                                grant_type: 'client_credentials'
                            })];
                    case 2:
                        _a.sent();
                        chai_1.expect.fail('Should have thrown an error');
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        (0, chai_1.expect)(error_1.message).to.include('Invalid credentials');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
    });
    (0, mocha_1.describe)('Document Submission Endpoints', function () {
        (0, mocha_1.it)('should successfully submit a valid document', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // تجهيز المحاكاة للمصادقة
                        (0, nock_1.default)(baseUrl)
                            .post('/connect/token')
                            .reply(200, etaApiMocks_1.mockEtaResponses.auth.validToken);
                        // تجهيز المحاكاة لتقديم المستند
                        (0, nock_1.default)(baseUrl)
                            .post('/api/v1.0/documentsubmissions')
                            .reply(200, etaApiMocks_1.mockEtaResponses.documents.validSubmission);
                        return [4 /*yield*/, apiService.executeRequest('documents', 'submit', {}, {
                                documents: [{
                                        // بيانات المستند للاختبار
                                        issuer: {
                                            address: {
                                                branchID: "0",
                                                country: "EG",
                                                governate: "Cairo",
                                                regionCity: "Nasr City",
                                                street: "Test Street",
                                                buildingNumber: "123"
                                            },
                                            type: "B",
                                            id: "123456789",
                                            name: "Test Company"
                                        },
                                        documentType: "I",
                                        documentTypeVersion: "1.0",
                                        dateTimeIssued: new Date().toISOString(),
                                        taxpayerActivityCode: "1234",
                                        internalID: "TEST-001",
                                        invoiceLines: []
                                    }]
                            })];
                    case 1:
                        result = _a.sent();
                        (0, chai_1.expect)(result).to.have.property('submissionId');
                        (0, chai_1.expect)(result.acceptedDocuments).to.be.an('array');
                        (0, chai_1.expect)(result.rejectedDocuments).to.be.an('array');
                        return [2 /*return*/];
                }
            });
        }); });
        (0, mocha_1.it)('should handle validation errors in document submission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        (0, nock_1.default)(baseUrl)
                            .post('/api/v1.0/documentsubmissions')
                            .reply(400, etaApiMocks_1.mockEtaResponses.documents.validationError);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, apiService.executeRequest('documents', 'submit', {}, {
                                documents: [{
                                        // مستند غير صالح للاختبار
                                        issuer: {},
                                        documentType: "I"
                                    }]
                            })];
                    case 2:
                        _a.sent();
                        chai_1.expect.fail('Should have thrown an error');
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        (0, chai_1.expect)(error_2.message).to.include('validation failed');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
    });
    (0, mocha_1.describe)('Document Status Endpoints', function () {
        (0, mocha_1.it)('should successfully retrieve document status', function () { return __awaiter(void 0, void 0, void 0, function () {
            var documentUUID, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        documentUUID = 'test-uuid';
                        (0, nock_1.default)(baseUrl)
                            .get("/api/v1.0/documents/".concat(documentUUID, "/status"))
                            .reply(200, etaApiMocks_1.mockEtaResponses.documents.validStatus);
                        return [4 /*yield*/, apiService.executeRequest('status', 'document', {
                                documentUUID: documentUUID
                            })];
                    case 1:
                        result = _a.sent();
                        (0, chai_1.expect)(result).to.have.property('status');
                        (0, chai_1.expect)(result).to.have.property('documentUUID').equal(documentUUID);
                        return [2 /*return*/];
                }
            });
        }); });
    });
    (0, mocha_1.describe)('Code Types Endpoints', function () {
        (0, mocha_1.it)('should successfully retrieve activity codes', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        (0, nock_1.default)(baseUrl)
                            .get('/api/v1.0/codetypes/activitycodes')
                            .reply(200, etaApiMocks_1.mockEtaResponses.codes.activityCodes);
                        return [4 /*yield*/, apiService.executeRequest('codes', 'activityCodes')];
                    case 1:
                        result = _a.sent();
                        (0, chai_1.expect)(result).to.be.an('array');
                        (0, chai_1.expect)(result[0]).to.have.property('code');
                        (0, chai_1.expect)(result[0]).to.have.property('description');
                        return [2 /*return*/];
                }
            });
        }); });
    });
    (0, mocha_1.describe)('Error Handling', function () {
        (0, mocha_1.it)('should handle network errors gracefully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        (0, nock_1.default)(baseUrl)
                            .get('/api/v1.0/documents/search')
                            .replyWithError('Network error');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, apiService.executeRequest('documents', 'search')];
                    case 2:
                        _a.sent();
                        chai_1.expect.fail('Should have thrown an error');
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _a.sent();
                        (0, chai_1.expect)(error_3.message).to.include('Network error');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
        (0, mocha_1.it)('should handle rate limiting', function () { return __awaiter(void 0, void 0, void 0, function () {
            var error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        (0, nock_1.default)(baseUrl)
                            .get('/api/v1.0/documents/search')
                            .reply(429, etaApiMocks_1.mockEtaResponses.errors.rateLimitExceeded);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, apiService.executeRequest('documents', 'search')];
                    case 2:
                        _a.sent();
                        chai_1.expect.fail('Should have thrown an error');
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        (0, chai_1.expect)(error_4.message).to.include('Rate limit exceeded');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); });
    });
});
