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
exports.ActivityTrackingService = exports.ActivityType = void 0;
var events_1 = require("events");
var ActivityType;
(function (ActivityType) {
    // أنشطة المستخدم
    ActivityType["USER_LOGIN"] = "user_login";
    ActivityType["USER_LOGOUT"] = "user_logout";
    ActivityType["USER_CREATED"] = "user_created";
    ActivityType["USER_UPDATED"] = "user_updated";
    ActivityType["USER_DELETED"] = "user_deleted";
    ActivityType["PASSWORD_CHANGED"] = "password_changed";
    ActivityType["PERMISSION_CHANGED"] = "permission_changed";
    // أنشطة الفواتير
    ActivityType["INVOICE_CREATED"] = "invoice_created";
    ActivityType["INVOICE_UPDATED"] = "invoice_updated";
    ActivityType["INVOICE_DELETED"] = "invoice_deleted";
    ActivityType["INVOICE_SUBMITTED"] = "invoice_submitted";
    ActivityType["INVOICE_CANCELLED"] = "invoice_cancelled";
    ActivityType["INVOICE_VIEWED"] = "invoice_viewed";
    // أنشطة النظام
    ActivityType["SYSTEM_SETTINGS_UPDATED"] = "system_settings_updated";
    ActivityType["BACKUP_CREATED"] = "backup_created";
    ActivityType["BACKUP_RESTORED"] = "backup_restored";
    ActivityType["DATA_EXPORTED"] = "data_exported";
    ActivityType["DATA_IMPORTED"] = "data_imported";
    // أنشطة الأمان
    ActivityType["SECURITY_ALERT"] = "security_alert";
    ActivityType["ACCESS_DENIED"] = "access_denied";
    ActivityType["SUSPICIOUS_ACTIVITY"] = "suspicious_activity";
})(ActivityType || (exports.ActivityType = ActivityType = {}));
var ActivityTrackingService = /** @class */ (function (_super) {
    __extends(ActivityTrackingService, _super);
    // private static readonly RETENTION_PERIOD = 90; // أيام الاحتفاظ بالنشاط
    function ActivityTrackingService(
    // private db: DatabaseService
    ) {
        var _this = _super.call(this) || this;
        _this.initializeService();
        return _this;
    }
    ActivityTrackingService.prototype.initializeService = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.cleanupOldActivities()];
                    case 1:
                        _a.sent();
                        // جدولة تنظيف دوري للأنشطة القديمة
                        setInterval(function () { return _this.cleanupOldActivities(); }, 24 * 60 * 60 * 1000);
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _a.sent();
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    // public async trackActivity(activity: Omit<ActivityData, 'id' | 'timestamp'>): Promise<void> {
    //   // تم تعطيل تتبع النشاط مؤقتًا لعدم وجود موديل activity في قاعدة البيانات
    //   // إذا أردت تفعيل التتبع، أضف موديل Activity للـ Prisma schema
    //   return;
    // }
    // public async getActivities(filter: ActivityFilter): Promise<ActivityData[]> {
    //   // تم تعطيل استرجاع الأنشطة مؤقتًا لعدم وجود موديل activity في قاعدة البيانات
    //   // إذا أردت تفعيل التتبع، أضف موديل Activity للـ Prisma schema
    //   return [];
    // }
    ActivityTrackingService.prototype.getActivityStats = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // Stub: activity tracking is disabled
                return [2 /*return*/, {
                        totalActivities: 0,
                        successCount: 0,
                        failureCount: 0,
                        warningCount: 0,
                        activeUsers: 0,
                        topActivities: [],
                        activityTrend: []
                    }];
            });
        });
    };
    ActivityTrackingService.prototype.cleanupOldActivities = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // Stub: activity cleanup is disabled
                return [2 /*return*/];
            });
        });
    };
    return ActivityTrackingService;
}(events_1.EventEmitter));
exports.ActivityTrackingService = ActivityTrackingService;
