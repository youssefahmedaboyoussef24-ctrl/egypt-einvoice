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
exports.SessionManagementService = void 0;
var events_1 = require("events");
var SessionManagementService = /** @class */ (function (_super) {
    __extends(SessionManagementService, _super);
    // private static readonly CLEANUP_INTERVAL = 60 * 60 * 1000; // كل ساعة
    // private static readonly MAX_CONCURRENT_SESSIONS = 5;
    function SessionManagementService(
    // private db: DatabaseService,
    // private storage: SecureLocalStorageService,
    // _logger: any,
    // private activityTracker: ActivityTrackingService,
    // private twoFactorAuth: TwoFactorAuthService
    ) {
        var _this = _super.call(this) || this;
        _this.initializeService();
        return _this;
    }
    SessionManagementService.prototype.initializeService = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                try {
                    // تنظيف دوري للجلسات منتهية الصلاحية
                    // setInterval(() => this.cleanupExpiredSessions(), SessionManagementService.CLEANUP_INTERVAL);
                }
                catch (error) {
                }
                return [2 /*return*/];
            });
        });
    };
    // إنشاء جلسة جديدة
    SessionManagementService.prototype.createSession = function (userId, deviceInfo) {
        return __awaiter(this, void 0, void 0, function () {
            var now, session, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        now = new Date();
                        session = {
                            id: this.generateSessionId(),
                            userId: userId,
                            deviceInfo: deviceInfo,
                            startTime: now,
                            lastActivity: now,
                            expiresAt: new Date(now.getTime() + SessionManagementService.SESSION_DURATION),
                            twoFactorVerified: false,
                            status: 'active',
                            refreshToken: this.generateRefreshToken()
                        };
                        return [4 /*yield*/, this.saveSession()];
                    case 1:
                        _a.sent();
                        this.emit('session_created', session);
                        return [2 /*return*/, session];
                    case 2:
                        error_1 = _a.sent();
                        throw error_1;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    // تحديث حالة المصادقة الثنائية للجلسة
    SessionManagementService.prototype.updateTwoFactorStatus = function () {
        return __awaiter(this, void 0, void 0, function () {
            var session, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.getSession()];
                    case 1:
                        session = _a.sent();
                        if (!session || session.status !== 'active') {
                            throw new Error('الجلسة غير صالحة');
                        }
                        // const isValid = await this.twoFactorAuth.verifyToken(
                        //   session.userId,
                        //   token
                        // );
                        //
                        // if (isValid) {
                        //   session.twoFactorVerified = true;
                        //   await this.saveSession(session);
                        // }
                        // return isValid;
                        return [2 /*return*/, false];
                    case 2:
                        error_2 = _a.sent();
                        throw error_2;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    // تجديد الجلسة
    SessionManagementService.prototype.refreshSession = function (refreshToken) {
        return __awaiter(this, void 0, void 0, function () {
            var session, now, newSession, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, this.findSessionByRefreshToken(refreshToken)];
                    case 1:
                        session = _a.sent();
                        if (!session) {
                            throw new Error('رمز التجديد غير صالح');
                        }
                        if (session.status !== 'active') {
                            throw new Error('الجلسة غير نشطة');
                        }
                        now = new Date();
                        if (now > new Date(session.startTime.getTime() + SessionManagementService.REFRESH_TOKEN_DURATION)) {
                            throw new Error('رمز التجديد منتهي الصلاحية');
                        }
                        newSession = __assign(__assign({}, session), { id: this.generateSessionId(), startTime: now, lastActivity: now, expiresAt: new Date(now.getTime() + SessionManagementService.SESSION_DURATION), refreshToken: this.generateRefreshToken() });
                        return [4 /*yield*/, this.saveSession()];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, this.terminateSession()];
                    case 3:
                        _a.sent();
                        this.emit('session_refreshed', newSession);
                        return [2 /*return*/, newSession];
                    case 4:
                        error_3 = _a.sent();
                        throw error_3;
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    // إنهاء جلسة
    SessionManagementService.prototype.terminateSession = function () {
        return __awaiter(this, void 0, void 0, function () {
            var session, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.getSession()];
                    case 1:
                        session = _a.sent();
                        if (!session) {
                            throw new Error('الجلسة غير موجودة');
                        }
                        session.status = 'terminated';
                        return [4 /*yield*/, this.saveSession()];
                    case 2:
                        _a.sent();
                        this.emit('session_terminated', session);
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        throw error_4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    // البحث عن الجلسات
    SessionManagementService.prototype.getSessions = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // DB not available; stub implementation
                return [2 /*return*/, []];
            });
        });
    };
    SessionManagementService.prototype.saveSession = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // Storage not available; stub implementation
                return [2 /*return*/];
            });
        });
    };
    SessionManagementService.prototype.getSession = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // Storage not available; stub implementation
                return [2 /*return*/, null];
            });
        });
    };
    SessionManagementService.prototype.findSessionByRefreshToken = function (refreshToken) {
        return __awaiter(this, void 0, void 0, function () {
            var sessions, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.getSessions()];
                    case 1:
                        sessions = _b.sent();
                        return [2 /*return*/, sessions.find(function (s) { return s.refreshToken === refreshToken; }) || null];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    SessionManagementService.prototype.generateSessionId = function () {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };
    SessionManagementService.prototype.generateRefreshToken = function () {
        return Math.random().toString(36).substr(2) +
            Math.random().toString(36).substr(2) +
            Math.random().toString(36).substr(2);
    };
    SessionManagementService.SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 ساعة
    SessionManagementService.REFRESH_TOKEN_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 يوم
    return SessionManagementService;
}(events_1.EventEmitter));
exports.SessionManagementService = SessionManagementService;
