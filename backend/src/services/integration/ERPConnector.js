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
exports.ERPConnector = void 0;
var integration_1 = require("../../types/integration");
var logger_1 = require("../../config/logger");
var ERPConnector = /** @class */ (function () {
    function ERPConnector(dbService) {
        this.dbService = dbService;
    }
    ERPConnector.prototype.configure = function (config) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                this.erpConfig = config;
                logger_1.default.info('تم تكوين الاتصال بنظام ERP', { provider: config.provider });
                return [2 /*return*/];
            });
        });
    };
    ERPConnector.prototype.connect = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 9, , 10]);
                        _a = this.erpConfig.provider;
                        switch (_a) {
                            case integration_1.ERPProvider.SAP: return [3 /*break*/, 1];
                            case integration_1.ERPProvider.ORACLE: return [3 /*break*/, 3];
                            case integration_1.ERPProvider.DYNAMICS: return [3 /*break*/, 5];
                        }
                        return [3 /*break*/, 7];
                    case 1: return [4 /*yield*/, this.connectToSAP()];
                    case 2: return [2 /*return*/, _b.sent()];
                    case 3: return [4 /*yield*/, this.connectToOracle()];
                    case 4: return [2 /*return*/, _b.sent()];
                    case 5: return [4 /*yield*/, this.connectToDynamics()];
                    case 6: return [2 /*return*/, _b.sent()];
                    case 7: throw new Error('نظام ERP غير مدعوم');
                    case 8: return [3 /*break*/, 10];
                    case 9:
                        error_1 = _b.sent();
                        logger_1.default.error('فشل الاتصال بنظام ERP', { error: error_1 });
                        return [2 /*return*/, false];
                    case 10: return [2 /*return*/];
                }
            });
        });
    };
    ERPConnector.prototype.connectToSAP = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // تنفيذ الاتصال مع SAP
                return [2 /*return*/, true];
            });
        });
    };
    ERPConnector.prototype.connectToOracle = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // تنفيذ الاتصال مع Oracle
                return [2 /*return*/, true];
            });
        });
    };
    ERPConnector.prototype.connectToDynamics = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // تنفيذ الاتصال مع Dynamics
                return [2 /*return*/, true];
            });
        });
    };
    ERPConnector.prototype.syncInvoices = function () {
        return __awaiter(this, void 0, void 0, function () {
            var invoices, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.fetchInvoicesFromERP()];
                    case 1:
                        invoices = _a.sent();
                        return [4 /*yield*/, this.dbService.insertInvoices(invoices)];
                    case 2:
                        _a.sent();
                        logger_1.default.info('تمت مزامنة الفواتير بنجاح', { count: invoices.length });
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        logger_1.default.error('فشل في مزامنة الفواتير', { error: error_2 });
                        throw error_2;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    ERPConnector.prototype.syncCustomers = function () {
        return __awaiter(this, void 0, void 0, function () {
            var customers, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.fetchCustomersFromERP()];
                    case 1:
                        customers = _a.sent();
                        return [4 /*yield*/, this.dbService.insertCustomers(customers)];
                    case 2:
                        _a.sent();
                        logger_1.default.info('تمت مزامنة العملاء بنجاح', { count: customers.length });
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _a.sent();
                        logger_1.default.error('فشل في مزامنة العملاء', { error: error_3 });
                        throw error_3;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    ERPConnector.prototype.fetchInvoicesFromERP = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // تنفيذ جلب الفواتير من نظام ERP
                return [2 /*return*/, []];
            });
        });
    };
    ERPConnector.prototype.fetchCustomersFromERP = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // تنفيذ جلب العملاء من نظام ERP
                return [2 /*return*/, []];
            });
        });
    };
    return ERPConnector;
}());
exports.ERPConnector = ERPConnector;
