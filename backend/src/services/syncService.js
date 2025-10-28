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
exports.SyncService = void 0;
var cron_1 = require("cron");
var apiService_1 = require("./apiService");
var dbManager_1 = require("../config/dbManager");
var logger_1 = require("../config/logger");
var rxjs_1 = require("rxjs");
/**
 * خدمة لإدارة المزامنة التلقائية مع ETA
 */
var SyncService = /** @class */ (function () {
    function SyncService() {
        this.isRunning = false;
        this.defaultSchedule = '0 */2 * * *'; // كل ساعتين افتراضياً
        this.apiService = apiService_1.APIService.getInstance();
        this.progressSubject = new rxjs_1.Subject();
    }
    SyncService.getInstance = function () {
        if (!SyncService.instance) {
            SyncService.instance = new SyncService();
        }
        return SyncService.instance;
    };
    /**
     * بدء جدولة المزامنة التلقائية
     */
    SyncService.prototype.startScheduledSync = function (cronExpression) {
        var _this = this;
        if (cronExpression === void 0) { cronExpression = this.defaultSchedule; }
        if (this.syncJob) {
            this.syncJob.stop();
        }
        this.syncJob = new cron_1.CronJob(cronExpression, function () { return __awaiter(_this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.performSync()];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _a.sent();
                        logger_1.default.error('Scheduled sync failed', { error: error_1 });
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        }); });
        this.syncJob.start();
        logger_1.default.info('Sync scheduler started', { schedule: cronExpression });
    };
    /**
     * إيقاف جدولة المزامنة
     */
    SyncService.prototype.stopScheduledSync = function () {
        if (this.syncJob) {
            this.syncJob.stop();
            this.syncJob = undefined;
            logger_1.default.info('Sync scheduler stopped');
        }
    };
    /**
     * تنفيذ عملية المزامنة
     */
    SyncService.prototype.performSync = function (onProgress) {
        return __awaiter(this, void 0, void 0, function () {
            var startTime, progress, prisma, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.isRunning) {
                            throw new Error('Sync is already running');
                        }
                        this.isRunning = true;
                        startTime = new Date();
                        progress = {
                            status: 'running',
                            currentOperation: 'Starting sync...',
                            totalItems: 0,
                            processedItems: 0
                        };
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, 7, 8]);
                        // الاشتراك في تحديثات التقدم
                        if (onProgress) {
                            this.progressSubject.subscribe(onProgress);
                        }
                        // المزامنة على مراحل
                        return [4 /*yield*/, this.syncDocuments(progress)];
                    case 2:
                        // المزامنة على مراحل
                        _a.sent();
                        return [4 /*yield*/, this.syncStatuses(progress)];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, this.syncResponses(progress)];
                    case 4:
                        _a.sent();
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.updateMany({
                                data: {
                                    lastSync: startTime
                                }
                            })];
                    case 5:
                        _a.sent();
                        progress = __assign(__assign({}, progress), { status: 'completed', lastSyncTime: startTime });
                        this.progressSubject.next(progress);
                        logger_1.default.info('Sync completed successfully', {
                            duration: Date.now() - startTime.getTime(),
                            itemsProcessed: progress.processedItems
                        });
                        return [3 /*break*/, 8];
                    case 6:
                        error_2 = _a.sent();
                        progress = __assign(__assign({}, progress), { status: 'error', error: error_2.message });
                        this.progressSubject.next(progress);
                        logger_1.default.error('Sync failed', { error: error_2 });
                        throw error_2;
                    case 7:
                        this.isRunning = false;
                        this.progressSubject.complete();
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * مزامنة المستندات
     */
    SyncService.prototype.syncDocuments = function (progress) {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, settings, response, _i, _a, doc, createData;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        progress.currentOperation = 'Syncing documents';
                        this.progressSubject.next(progress);
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 1:
                        settings = _b.sent();
                        if (!(settings === null || settings === void 0 ? void 0 : settings.lastSync)) {
                            return [2 /*return*/]; // لا توجد مزامنة سابقة
                        }
                        return [4 /*yield*/, this.apiService.executeRequest('documents', 'search', {
                                dateFrom: settings.lastSync.toISOString()
                            })];
                    case 2:
                        response = _b.sent();
                        progress.totalItems += response.totalDocuments || 0;
                        _i = 0, _a = response.documents;
                        _b.label = 3;
                    case 3:
                        if (!(_i < _a.length)) return [3 /*break*/, 6];
                        doc = _a[_i];
                        createData = {
                            uuid: doc.uuid,
                            filename: doc.filename || 'document.json',
                            path: "/documents/".concat(doc.uuid),
                            type: 'json',
                            size: doc.content ? Buffer.from(doc.content).length : 0,
                            status: doc.status,
                            submissionUUID: doc.submissionUUID || null,
                            issuerId: doc.issuerId || null,
                            content: doc.content || null,
                            companyId: doc.companyId,
                            items: doc.items ? JSON.stringify(doc.items) : null,
                            dateTimeIssued: doc.dateTimeIssued ? new Date(doc.dateTimeIssued) : null,
                            dateTimeReceived: doc.dateTimeReceived ? new Date(doc.dateTimeReceived) : null
                        };
                        return [4 /*yield*/, prisma.document.upsert({
                                where: { uuid: doc.uuid },
                                create: createData,
                                update: {
                                    status: doc.status,
                                    content: doc.content || null,
                                    items: doc.items ? JSON.stringify(doc.items) : null,
                                    dateTimeReceived: doc.dateTimeReceived ? new Date(doc.dateTimeReceived) : null
                                }
                            })];
                    case 4:
                        _b.sent();
                        progress.processedItems++;
                        this.progressSubject.next(progress);
                        _b.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 3];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * مزامنة حالات المستندات
     */
    SyncService.prototype.syncStatuses = function (progress) {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, pendingDocuments, _i, pendingDocuments_1, doc, status_1, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        progress.currentOperation = 'Syncing document statuses';
                        this.progressSubject.next(progress);
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.document.findMany({
                                where: {
                                    status: {
                                        in: ['SUBMITTED', 'PENDING']
                                    }
                                }
                            })];
                    case 1:
                        pendingDocuments = _a.sent();
                        progress.totalItems += pendingDocuments.length;
                        _i = 0, pendingDocuments_1 = pendingDocuments;
                        _a.label = 2;
                    case 2:
                        if (!(_i < pendingDocuments_1.length)) return [3 /*break*/, 8];
                        doc = pendingDocuments_1[_i];
                        _a.label = 3;
                    case 3:
                        _a.trys.push([3, 6, , 7]);
                        return [4 /*yield*/, this.apiService.executeRequest('status', 'document', {
                                documentUUID: doc.uuid
                            })];
                    case 4:
                        status_1 = _a.sent();
                        return [4 /*yield*/, prisma.document.update({
                                where: { uuid: doc.uuid },
                                data: {
                                    status: status_1.status,
                                    lastStatusUpdate: new Date()
                                }
                            })];
                    case 5:
                        _a.sent();
                        progress.processedItems++;
                        this.progressSubject.next(progress);
                        return [3 /*break*/, 7];
                    case 6:
                        error_3 = _a.sent();
                        logger_1.default.warn('Failed to sync document status', {
                            documentUUID: doc.uuid,
                            error: error_3
                        });
                        return [3 /*break*/, 7];
                    case 7:
                        _i++;
                        return [3 /*break*/, 2];
                    case 8: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * مزامنة الردود والملاحظات
     */
    SyncService.prototype.syncResponses = function (progress) {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, documents, _loop_1, this_1, _i, documents_1, doc;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        progress.currentOperation = 'Syncing responses';
                        this.progressSubject.next(progress);
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.document.findMany({
                                where: {
                                    status: {
                                        in: ['REJECTED', 'INVALID']
                                    },
                                    lastResponseSync: {
                                        lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // آخر 24 ساعة
                                    }
                                }
                            })];
                    case 1:
                        documents = _a.sent();
                        progress.totalItems += documents.length;
                        _loop_1 = function (doc) {
                            var responses, error_4;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        _b.trys.push([0, 4, , 5]);
                                        return [4 /*yield*/, this_1.apiService.executeRequest('documents', 'responses', {
                                                documentUUID: doc.uuid
                                            })];
                                    case 1:
                                        responses = _b.sent();
                                        return [4 /*yield*/, prisma.documentResponse.createMany({
                                                data: responses.map(function (response) { return ({
                                                    documentUUID: doc.uuid,
                                                    responseType: response.type,
                                                    message: response.message,
                                                    code: response.code,
                                                    timestamp: response.timestamp
                                                }); })
                                                // Remove invalid option 'skipDuplicates'.
                                            })];
                                    case 2:
                                        _b.sent();
                                        return [4 /*yield*/, prisma.document.update({
                                                where: { uuid: doc.uuid },
                                                data: {
                                                    lastResponseSync: new Date()
                                                }
                                            })];
                                    case 3:
                                        _b.sent();
                                        progress.processedItems++;
                                        this_1.progressSubject.next(progress);
                                        return [3 /*break*/, 5];
                                    case 4:
                                        error_4 = _b.sent();
                                        logger_1.default.warn('Failed to sync document responses', {
                                            documentUUID: doc.uuid,
                                            error: error_4
                                        });
                                        return [3 /*break*/, 5];
                                    case 5: return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        _i = 0, documents_1 = documents;
                        _a.label = 2;
                    case 2:
                        if (!(_i < documents_1.length)) return [3 /*break*/, 5];
                        doc = documents_1[_i];
                        return [5 /*yield**/, _loop_1(doc)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    return SyncService;
}());
exports.SyncService = SyncService;
