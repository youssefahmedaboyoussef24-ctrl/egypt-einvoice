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
var axios_1 = require("axios");
var config_1 = require("../config");
var logger_1 = require("../config/logger");
var databaseManager_1 = require("./databaseManager");
/**
 * ETA Service for handling communication with Egyptian Tax Authority
 * خدمة التواصل مع منظومة الضرائب المصرية
 */
var ETAService = /** @class */ (function () {
    function ETAService() {
        this.authenticationInProgress = false;
        this.authenticationPromise = null;
        this.secureAxios = axios_1.default.create({
            baseURL: config_1.default.etaApiUrl,
            timeout: 30000,
        });
    }
    ETAService.getInstance = function () {
        if (!ETAService.instance) {
            ETAService.instance = new ETAService();
        }
        return ETAService.instance;
    };
    ETAService.prototype.testConnection = function () {
        return __awaiter(this, void 0, void 0, function () {
            var token, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        return [4 /*yield*/, this.secureAxios.get('/health', {
                                headers: {
                                    'Authorization': "Bearer ".concat(token)
                                }
                            })];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, true];
                    case 3:
                        error_1 = _a.sent();
                        logger_1.default.error('Connection test failed:', error_1);
                        return [2 /*return*/, false];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.fetchInvoicesFromETA = function () {
        return __awaiter(this, arguments, void 0, function (filters) {
            var startDate, endDate, token, prisma, settings, apiUrl, params, url, response, error_2;
            if (filters === void 0) { filters = {}; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        // Validate date range if both dates are provided
                        if (filters.startDate && filters.endDate) {
                            startDate = new Date(filters.startDate);
                            endDate = new Date(filters.endDate);
                            if (endDate < startDate) {
                                throw new Error('End date cannot be before start date');
                            }
                        }
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 2:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('ETA settings not found');
                        }
                        apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.preprod.eta.gov.eg' : 'https://api.eta.gov.eg';
                        params = new URLSearchParams();
                        // إضافة معايير الفلترة
                        if (filters.startDate)
                            params.append('dateFrom', filters.startDate);
                        if (filters.endDate)
                            params.append('dateTo', filters.endDate);
                        if (filters.status)
                            params.append('status', filters.status);
                        if (filters.documentType)
                            params.append('documentType', filters.documentType);
                        if (filters.issuerId)
                            params.append('issuerId', filters.issuerId);
                        if (filters.receiverId)
                            params.append('receiverId', filters.receiverId);
                        if (filters.documentNumber)
                            params.append('documentNumber', filters.documentNumber);
                        // إضافة الترقيم الصفحي
                        params.append('pageSize', String(filters.pageSize || 50));
                        params.append('pageNumber', String(filters.page || 1));
                        url = "".concat(apiUrl, "/api/").concat(settings.apiVersion, "/documentsubmissions?").concat(params.toString());
                        return [4 /*yield*/, this.secureAxios.get(url, {
                                headers: {
                                    Authorization: "Bearer ".concat(token),
                                    'Content-Type': 'application/json'
                                }
                            })];
                    case 3:
                        response = _a.sent();
                        // التحقق من نجاح الاستجابة وتنسيق البيانات
                        if (response.data) {
                            return [2 /*return*/, {
                                    documents: response.data.acceptedDocuments || response.data.documents || [],
                                    metadata: {
                                        totalCount: response.data.totalCount || 0,
                                        pageSize: filters.pageSize || 50,
                                        currentPage: filters.page || 1,
                                        totalPages: Math.ceil((response.data.totalCount || 0) / (filters.pageSize || 50))
                                    }
                                }];
                        }
                        return [2 /*return*/, {
                                documents: [],
                                metadata: {
                                    totalCount: 0,
                                    pageSize: filters.pageSize || 50,
                                    currentPage: filters.page || 1,
                                    totalPages: 0
                                }
                            }];
                    case 4:
                        error_2 = _a.sent();
                        logger_1.default.error('Failed to fetch invoices from ETA:', error_2);
                        if (error_2.response) {
                            logger_1.default.error('ETA API Error:', {
                                status: error_2.response.status,
                                data: error_2.response.data
                            });
                        }
                        throw new Error("Failed to fetch invoices: ".concat(error_2.message));
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.authenticate = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                if (this.authenticationInProgress && this.authenticationPromise) {
                    return [2 /*return*/, this.authenticationPromise];
                }
                this.authenticationInProgress = true;
                this.authenticationPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                    var prisma, settings, isV09, apiUrl, params, response, _a, access_token, expires_in, expiryDate, error_3;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _b.trys.push([0, 4, 5, 6]);
                                prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                                return [4 /*yield*/, prisma.settings.findFirst()];
                            case 1:
                                settings = _b.sent();
                                if (!settings || !settings.clientId || !settings.clientSecret) {
                                    throw new Error('ETA credentials are not set');
                                }
                                isV09 = settings.apiVersion === 'v0.9';
                                apiUrl = isV09 ? 'https://api.preprod.eta.gov.eg/identity' : 'https://id.eta.gov.eg';
                                params = new URLSearchParams();
                                params.append('client_id', settings.clientId);
                                params.append('client_secret', settings.clientSecret);
                                params.append('grant_type', 'client_credentials');
                                if (isV09) {
                                    params.append('scope', 'InvoicingAPI');
                                }
                                return [4 /*yield*/, axios_1.default.post("".concat(apiUrl, "/connect/token"), params, {
                                        headers: {
                                            'Content-Type': 'application/x-www-form-urlencoded'
                                        }
                                    })];
                            case 2:
                                response = _b.sent();
                                if (!response.data || !response.data.access_token) {
                                    throw new Error('Failed to authenticate with ETA');
                                }
                                _a = response.data, access_token = _a.access_token, expires_in = _a.expires_in;
                                expiryDate = new Date(Date.now() + expires_in * 1000);
                                return [4 /*yield*/, prisma.settings.update({
                                        where: { id: settings.id },
                                        data: {
                                            token: access_token,
                                            tokenExpiry: expiryDate
                                        }
                                    })];
                            case 3:
                                _b.sent();
                                return [2 /*return*/, access_token];
                            case 4:
                                error_3 = _b.sent();
                                logger_1.default.error('Authentication failed:', error_3);
                                throw new Error('Failed to authenticate with ETA');
                            case 5:
                                this.authenticationInProgress = false;
                                this.authenticationPromise = null;
                                return [7 /*endfinally*/];
                            case 6: return [2 /*return*/];
                        }
                    });
                }); })();
                return [2 /*return*/, this.authenticationPromise];
            });
        });
    };
    ETAService.prototype.getValidToken = function () {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, settings, expiryDate;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 1:
                        settings = _a.sent();
                        if (!settings || !settings.apiVersion) {
                            throw new Error('ETA settings not found');
                        }
                        if (settings.apiVersion === 'v0.9') {
                            return [2 /*return*/, 'NO_TOKEN_REQUIRED_V0.9'];
                        }
                        if (!settings.clientId || !settings.clientSecret) {
                            throw new Error('ETA credentials are not set');
                        }
                        if (settings.token && settings.tokenExpiry) {
                            expiryDate = new Date(settings.tokenExpiry);
                            if (expiryDate > new Date()) {
                                return [2 /*return*/, settings.token];
                            }
                        }
                        return [4 /*yield*/, this.authenticate()];
                    case 2: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    ETAService.prototype.submitDocument = function (document) {
        return __awaiter(this, void 0, void 0, function () {
            var token, prisma, settings, apiUrl, response, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 2:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('ETA settings not found');
                        }
                        apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
                        return [4 /*yield*/, axios_1.default.post("".concat(apiUrl, "/api/v1.0/documentsubmissions"), document, {
                                headers: {
                                    Authorization: "Bearer ".concat(token),
                                    'Content-Type': 'application/json'
                                }
                            })];
                    case 3:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                    case 4:
                        error_4 = _a.sent();
                        logger_1.default.error('Document submission failed:', error_4);
                        throw new Error('Failed to submit document to ETA');
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.getDocumentStatus = function (submissionId) {
        return __awaiter(this, void 0, void 0, function () {
            var token, prisma, settings, apiUrl, response, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 2:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('ETA settings not found');
                        }
                        apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
                        return [4 /*yield*/, axios_1.default.get("".concat(apiUrl, "/api/v1.0/documentsubmissions/").concat(submissionId), {
                                headers: {
                                    Authorization: "Bearer ".concat(token)
                                }
                            })];
                    case 3:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                    case 4:
                        error_5 = _a.sent();
                        logger_1.default.error('Failed to get document status:', error_5);
                        throw new Error('Failed to get document status from ETA');
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.cancelDocument = function (submissionId, reason) {
        return __awaiter(this, void 0, void 0, function () {
            var token, prisma, settings, apiUrl, response, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 2:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('ETA settings not found');
                        }
                        apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
                        return [4 /*yield*/, axios_1.default.post("".concat(apiUrl, "/api/v1.0/documents/state/").concat(submissionId, "/cancel"), { reason: reason }, {
                                headers: {
                                    Authorization: "Bearer ".concat(token),
                                    'Content-Type': 'application/json'
                                }
                            })];
                    case 3:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                    case 4:
                        error_6 = _a.sent();
                        logger_1.default.error('Document cancellation failed:', error_6);
                        throw new Error('Failed to cancel document in ETA');
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.getInvoiceDetails = function (submissionId) {
        return __awaiter(this, void 0, void 0, function () {
            var token, prisma, settings, apiUrl, response, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 2:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('ETA settings not found');
                        }
                        apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
                        return [4 /*yield*/, axios_1.default.get("".concat(apiUrl, "/api/v1.0/documents/").concat(submissionId, "/details"), {
                                headers: {
                                    Authorization: "Bearer ".concat(token),
                                    'Content-Type': 'application/json'
                                }
                            })];
                    case 3:
                        response = _a.sent();
                        return [2 /*return*/, response.data];
                    case 4:
                        error_7 = _a.sent();
                        logger_1.default.error('Failed to fetch invoice details:', error_7);
                        if (error_7.response) {
                            logger_1.default.error('ETA API Error:', {
                                status: error_7.response.status,
                                data: error_7.response.data
                            });
                        }
                        throw new Error("Failed to fetch invoice details: ".concat(error_7.message));
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.downloadInvoicePDF = function (submissionId) {
        return __awaiter(this, void 0, void 0, function () {
            var token, prisma, settings, apiUrl, response, error_8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.getValidToken()];
                    case 1:
                        token = _a.sent();
                        prisma = databaseManager_1.DatabaseManager.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 2:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('ETA settings not found');
                        }
                        apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
                        return [4 /*yield*/, axios_1.default.get("".concat(apiUrl, "/api/v1.0/documents/").concat(submissionId, "/pdf"), {
                                headers: {
                                    Authorization: "Bearer ".concat(token),
                                    'Accept': 'application/pdf'
                                },
                                responseType: 'arraybuffer'
                            })];
                    case 3:
                        response = _a.sent();
                        return [2 /*return*/, Buffer.from(response.data)];
                    case 4:
                        error_8 = _a.sent();
                        logger_1.default.error('Failed to download invoice PDF:', error_8);
                        if (error_8.response) {
                            logger_1.default.error('ETA API Error:', {
                                status: error_8.response.status,
                                data: error_8.response.data
                            });
                        }
                        throw new Error("Failed to download invoice PDF: ".concat(error_8.message));
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.downloadMultipleInvoices = function (submissionIds) {
        return __awaiter(this, void 0, void 0, function () {
            var pdfPromises, pdfs_1, JSZip, zip_1, zipBuffer, error_9;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        pdfPromises = submissionIds.map(function (id) { return _this.downloadInvoicePDF(id); });
                        return [4 /*yield*/, Promise.all(pdfPromises)];
                    case 1:
                        pdfs_1 = _a.sent();
                        JSZip = require('jszip');
                        zip_1 = new JSZip();
                        // إضافة كل ملف PDF إلى الـ ZIP
                        submissionIds.forEach(function (id, index) {
                            zip_1.file("invoice_".concat(id, ".pdf"), pdfs_1[index]);
                        });
                        return [4 /*yield*/, zip_1.generateAsync({ type: 'nodebuffer' })];
                    case 2:
                        zipBuffer = _a.sent();
                        return [2 /*return*/, zipBuffer];
                    case 3:
                        error_9 = _a.sent();
                        logger_1.default.error('Failed to download multiple invoices:', error_9);
                        throw new Error("Failed to download multiple invoices: ".concat(error_9.message));
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.prototype.validateCompany = function (clientId, clientSecret) {
        return __awaiter(this, void 0, void 0, function () {
            var apiUrl, params, response, companyInfoResponse, error_10;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        apiUrl = 'https://id.eta.gov.eg';
                        params = new URLSearchParams();
                        params.append('client_id', clientId);
                        params.append('client_secret', clientSecret);
                        params.append('grant_type', 'client_credentials');
                        return [4 /*yield*/, axios_1.default.post("".concat(apiUrl, "/connect/token"), params, {
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded'
                                }
                            })];
                    case 1:
                        response = _a.sent();
                        if (!response.data.access_token) return [3 /*break*/, 3];
                        return [4 /*yield*/, axios_1.default.get('https://api.eta.gov.eg/api/v1.0/companies/info', {
                                headers: {
                                    Authorization: "Bearer ".concat(response.data.access_token),
                                    'Content-Type': 'application/json'
                                }
                            })];
                    case 2:
                        companyInfoResponse = _a.sent();
                        return [2 /*return*/, {
                                success: true,
                                token: response.data.access_token,
                                tokenExpiry: new Date(Date.now() + response.data.expires_in * 1000),
                                companyInfo: companyInfoResponse.data
                            }];
                    case 3: return [2 /*return*/, {
                            success: false,
                            error: 'Invalid response from ETA'
                        }];
                    case 4:
                        error_10 = _a.sent();
                        logger_1.default.error('Company validation failed:', error_10);
                        if (error_10.response) {
                            logger_1.default.error('ETA API Error:', {
                                status: error_10.response.status,
                                data: error_10.response.data
                            });
                        }
                        return [2 /*return*/, {
                                success: false,
                                error: error_10.message || 'Failed to validate company with ETA'
                            }];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ETAService.instance = null;
    return ETAService;
}());
exports.default = ETAService;
