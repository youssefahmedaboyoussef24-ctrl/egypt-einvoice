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
exports.BatchProcessor = void 0;
var rxjs_1 = require("rxjs");
var operators_1 = require("rxjs/operators");
var apiService_1 = require("./apiService");
var validationService_1 = require("./validationService");
var logger_1 = require("../config/logger");
var dbManager_1 = require("../config/dbManager");
/**
 * خدمة لمعالجة الفواتير المجمعة بكفاءة عالية
 */
var BatchProcessor = /** @class */ (function () {
    function BatchProcessor() {
        this.concurrentLimit = 5; // عدد العمليات المتزامنة
        this.apiService = apiService_1.APIService.getInstance();
        this.validationService = validationService_1.ValidationService.getInstance();
        this.progressSubject = new rxjs_1.Subject();
    }
    BatchProcessor.getInstance = function () {
        if (!BatchProcessor.instance) {
            BatchProcessor.instance = new BatchProcessor();
        }
        return BatchProcessor.instance;
    };
    /**
     * معالجة مجموعة من الفواتير مع تتبع التقدم
     */
    BatchProcessor.prototype.processBatch = function (documents, onProgress) {
        return __awaiter(this, void 0, void 0, function () {
            var startTime, total, processed, successful, failed, errors, successfulSubmissions, progress;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        startTime = Date.now();
                        total = documents.length;
                        processed = 0;
                        successful = 0;
                        failed = 0;
                        errors = [];
                        successfulSubmissions = [];
                        progress = {
                            total: total,
                            processed: 0,
                            successful: 0,
                            failed: 0,
                            errors: []
                        };
                        // الاشتراك في تحديثات التقدم
                        if (onProgress) {
                            this.progressSubject.subscribe(onProgress);
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 3, 4]);
                        // معالجة المستندات باستخدام rxjs للتحكم في التزامن
                        return [4 /*yield*/, (0, rxjs_1.from)(documents).pipe((0, operators_1.mergeMap)(function (doc) { return __awaiter(_this, void 0, void 0, function () {
                                var validation, result, error_1;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            _a.trys.push([0, 3, 4, 5]);
                                            progress.currentItem = doc.id;
                                            this.emitProgress(progress);
                                            validation = this.validationService.validate(doc, 'document');
                                            if (!validation.isValid) {
                                                throw new Error("Validation failed: ".concat(validation.errors.join(', ')));
                                            }
                                            return [4 /*yield*/, this.apiService.executeRequest('documents', 'submit', {}, {
                                                    documents: [doc]
                                                })];
                                        case 1:
                                            result = _a.sent();
                                            // تحديث قاعدة البيانات
                                            return [4 /*yield*/, this.updateDatabase(doc, result.submissionId)];
                                        case 2:
                                            // تحديث قاعدة البيانات
                                            _a.sent();
                                            successful++;
                                            successfulSubmissions.push({
                                                id: doc.id,
                                                submissionId: result.submissionId
                                            });
                                            return [3 /*break*/, 5];
                                        case 3:
                                            error_1 = _a.sent();
                                            failed++;
                                            errors.push({
                                                id: doc.id,
                                                error: error_1.message
                                            });
                                            logger_1.default.error('Failed to process document', {
                                                documentId: doc.id,
                                                error: error_1.message
                                            });
                                            return [3 /*break*/, 5];
                                        case 4:
                                            processed++;
                                            progress.processed = processed;
                                            progress.successful = successful;
                                            progress.failed = failed;
                                            progress.errors = errors;
                                            this.emitProgress(progress);
                                            return [7 /*endfinally*/];
                                        case 5: return [2 /*return*/];
                                    }
                                });
                            }); }, this.concurrentLimit), (0, operators_1.catchError)(function (error) {
                                logger_1.default.error('Batch processing error', { error: error });
                                throw error;
                            })).toPromise()];
                    case 2:
                        // معالجة المستندات باستخدام rxjs للتحكم في التزامن
                        _a.sent();
                        return [2 /*return*/, {
                                successful: successfulSubmissions,
                                failed: errors,
                                summary: {
                                    total: total,
                                    successful: successful,
                                    failed: failed,
                                    processingTime: Date.now() - startTime
                                }
                            }];
                    case 3:
                        // تنظيف الموارد
                        this.progressSubject.complete();
                        return [7 /*endfinally*/];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * استئناف معالجة الفواتير من نقطة التوقف
     */
    BatchProcessor.prototype.resumeBatch = function (batchId) {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, batch;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.invoiceBatch.findUnique({
                                where: { id: batchId },
                                include: { documents: true }
                            })];
                    case 1:
                        batch = _a.sent();
                        if (!batch || !batch.documents) {
                            throw new Error('Batch or documents not found');
                        }
                        return [2 /*return*/, this.processBatch(batch.documents)];
                }
            });
        });
    };
    /**
     * إرسال تحديث التقدم للمشتركين
     */
    BatchProcessor.prototype.emitProgress = function (progress) {
        this.progressSubject.next(progress);
    };
    /**
     * تحديث قاعدة البيانات بعد إرسال المستند
     */
    BatchProcessor.prototype.updateDatabase = function (document, submissionId) {
        return __awaiter(this, void 0, void 0, function () {
            var prisma;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.document.update({
                                where: { id: document.id },
                                data: { submissionId: submissionId, status: 'SUBMITTED' }
                            })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return BatchProcessor;
}());
exports.BatchProcessor = BatchProcessor;
