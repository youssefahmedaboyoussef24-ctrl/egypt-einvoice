"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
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
exports.SystemSyncService = void 0;
var events_1 = require("events");
var logger_1 = require("../../config/logger");
var ws_1 = require("ws");
var SystemSyncService = /** @class */ (function (_super) {
    __extends(SystemSyncService, _super);
    // logger موحد
    // private apiServer: APIServer;
    function SystemSyncService(dbService, _logger, apiServer) {
        var _this = _super.call(this) || this;
        _this.dbService = dbService;
        _this.targets = new Map();
        _this.syncIntervals = new Map();
        _this.apiServer = apiServer; // Type assertion to fix property does not exist
        _this.setupWebSocket();
        return _this;
    }
    SystemSyncService.prototype.setupWebSocket = function () {
        var _this = this;
        this.wsServer = new ws_1.default.Server({ port: 8080 });
        this.wsServer.on('connection', function (ws) {
            ws.on('message', function (message) { return __awaiter(_this, void 0, void 0, function () {
                var data, _a, error_1;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 7, , 8]);
                            data = JSON.parse(message.toString());
                            _a = data.type;
                            switch (_a) {
                                case 'sync_request': return [3 /*break*/, 1];
                                case 'sync_response': return [3 /*break*/, 3];
                                case 'status_update': return [3 /*break*/, 5];
                            }
                            return [3 /*break*/, 6];
                        case 1: return [4 /*yield*/, this.handleSyncRequest(data.targetId, ws)];
                        case 2:
                            _b.sent();
                            return [3 /*break*/, 6];
                        case 3: return [4 /*yield*/, this.handleSyncResponse(data.targetId, data.data)];
                        case 4:
                            _b.sent();
                            return [3 /*break*/, 6];
                        case 5:
                            this.handleStatusUpdate(data.targetId, data.status);
                            return [3 /*break*/, 6];
                        case 6: return [3 /*break*/, 8];
                        case 7:
                            error_1 = _b.sent();
                            logger_1.default.error('خطأ في معالجة رسالة WebSocket', { error: error_1 });
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/];
                    }
                });
            }); });
        });
    };
    SystemSyncService.prototype.addSyncTarget = function (target) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        this.targets.set(target.id, target);
                        if (!target.enabled) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.startSync(target.id)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2:
                        this.emit('target_added', target);
                        logger_1.default.info('تمت إضافة هدف المزامنة', { targetId: target.id });
                        return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.removeSyncTarget = function (targetId) {
        return __awaiter(this, void 0, void 0, function () {
            var target;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        target = this.targets.get(targetId);
                        if (!target) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.stopSync(targetId)];
                    case 1:
                        _a.sent();
                        this.targets.delete(targetId);
                        this.emit('target_removed', target);
                        logger_1.default.info('تمت إزالة هدف المزامنة', { targetId: targetId });
                        _a.label = 2;
                    case 2: return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.startSync = function (targetId) {
        return __awaiter(this, void 0, void 0, function () {
            var target, interval;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        target = this.targets.get(targetId);
                        if (!target)
                            return [2 /*return*/];
                        // إيقاف المزامنة القائمة إن وجدت
                        return [4 /*yield*/, this.stopSync(targetId)];
                    case 1:
                        // إيقاف المزامنة القائمة إن وجدت
                        _a.sent();
                        interval = setInterval(function () { return _this.syncWithTarget(targetId); }, target.syncInterval * 60 * 1000);
                        this.syncIntervals.set(targetId, interval);
                        // مزامنة فورية
                        return [4 /*yield*/, this.syncWithTarget(targetId)];
                    case 2:
                        // مزامنة فورية
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.stopSync = function (targetId) {
        return __awaiter(this, void 0, void 0, function () {
            var interval;
            return __generator(this, function (_a) {
                interval = this.syncIntervals.get(targetId);
                if (interval) {
                    clearInterval(interval);
                    this.syncIntervals.delete(targetId);
                }
                return [2 /*return*/];
            });
        });
    };
    SystemSyncService.prototype.syncWithTarget = function (targetId) {
        return __awaiter(this, void 0, void 0, function () {
            var target, localChanges, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        target = this.targets.get(targetId);
                        if (!target)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 7, , 8]);
                        target.status = 'syncing';
                        this.emit('sync_started', target);
                        return [4 /*yield*/, this.dbService.getUnsynced()];
                    case 2:
                        localChanges = _a.sent();
                        if (!(target.type === 'remote')) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.syncWithRemoteSystem(target, localChanges)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, this.syncWithLocalSystem(target, localChanges)];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6:
                        target.lastSync = new Date();
                        target.status = 'idle';
                        target.error = undefined;
                        this.emit('sync_completed', target);
                        logger_1.default.info('تمت المزامنة بنجاح', { targetId: targetId });
                        return [3 /*break*/, 8];
                    case 7:
                        error_2 = _a.sent();
                        target.status = 'error';
                        target.error = error_2 instanceof Error ? error_2.message : String(error_2);
                        this.emit('sync_error', { target: target, error: error_2 });
                        logger_1.default.error('فشل في المزامنة', {
                            targetId: target.id,
                            error: error_2 instanceof Error ? error_2.message : String(error_2)
                        });
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.syncWithRemoteSystem = function (target, changes) {
        return __awaiter(this, void 0, void 0, function () {
            var ws;
            return __generator(this, function (_a) {
                ws = new ws_1.default(target.url);
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        ws.on('open', function () {
                            ws.send(JSON.stringify({
                                type: 'sync_request',
                                data: changes,
                                targetId: target.id,
                            }));
                        });
                        ws.on('message', function (data) {
                            var response = JSON.parse(data);
                            if (response.type === 'sync_complete') {
                                ws.close();
                                resolve();
                            }
                        });
                        ws.on('error', function (error) {
                            reject(error);
                        });
                    })];
            });
        });
    };
    SystemSyncService.prototype.syncWithLocalSystem = function (target, changes) {
        return __awaiter(this, void 0, void 0, function () {
            var error_3, errorMsg;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // تطبيق التغييرات المحلية
                        return [4 /*yield*/, this.dbService.applyLocalChanges(changes)];
                    case 1:
                        // تطبيق التغييرات المحلية
                        _a.sent();
                        // تحديث حالة المزامنة
                        target.lastSync = new Date();
                        target.status = 'idle';
                        target.error = undefined;
                        this.emit('sync_completed', target);
                        logger_1.default.info('تمت المزامنة المحلية بنجاح', { targetId: target.id });
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        errorMsg = error_3 instanceof Error ? error_3.message : String(error_3);
                        logger_1.default.error('فشل في المزامنة المحلية', {
                            targetId: target.id,
                            error: errorMsg
                        });
                        throw error_3; // إعادة رمي الخطأ ليتم معالجته في المستوى الأعلى
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.handleSyncRequest = function (targetId, ws) {
        return __awaiter(this, void 0, void 0, function () {
            var target, localChanges, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        target = this.targets.get(targetId);
                        if (!target)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.dbService.getUnsynced()];
                    case 2:
                        localChanges = _a.sent();
                        ws.send(JSON.stringify({
                            type: 'sync_response',
                            targetId: targetId,
                            data: localChanges
                        }));
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        logger_1.default.error('خطأ في معالجة طلب المزامنة', {
                            error: error_4 instanceof Error ? error_4.message : String(error_4),
                            targetId: targetId
                        });
                        ws.send(JSON.stringify({
                            type: 'sync_error',
                            targetId: targetId,
                            error: error_4 instanceof Error ? error_4.message : 'خطأ غير معروف'
                        }));
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.handleSyncResponse = function (targetId, data) {
        return __awaiter(this, void 0, void 0, function () {
            var target, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        target = this.targets.get(targetId);
                        if (!target)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.dbService.applyRemoteChanges(data)];
                    case 2:
                        _a.sent();
                        target.lastSync = new Date();
                        target.status = 'idle';
                        target.error = undefined;
                        this.emit('sync_completed', target);
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _a.sent();
                        target.status = 'error';
                        target.error = error_5 instanceof Error ? error_5.message : String(error_5);
                        this.emit('sync_error', { target: target, error: error_5 });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.handleStatusUpdate = function (targetId, status) {
        var target = this.targets.get(targetId);
        if (target) {
            target.status = status;
            this.emit('status_updated', target);
        }
    };
    SystemSyncService.prototype.getSyncStatus = function (targetId) {
        return this.targets.get(targetId);
    };
    SystemSyncService.prototype.pauseAllSync = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _i, _a, targetId;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _i = 0, _a = this.targets.keys();
                        _b.label = 1;
                    case 1:
                        if (!(_i < _a.length)) return [3 /*break*/, 4];
                        targetId = _a[_i];
                        return [4 /*yield*/, this.stopSync(targetId)];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    SystemSyncService.prototype.resumeAllSync = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _i, _a, _b, targetId, target;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _i = 0, _a = this.targets.entries();
                        _c.label = 1;
                    case 1:
                        if (!(_i < _a.length)) return [3 /*break*/, 4];
                        _b = _a[_i], targetId = _b[0], target = _b[1];
                        if (!target.enabled) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.startSync(targetId)];
                    case 2:
                        _c.sent();
                        _c.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    return SystemSyncService;
}(events_1.EventEmitter));
exports.SystemSyncService = SystemSyncService;
