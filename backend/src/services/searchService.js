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
exports.SearchService = void 0;
var dbManager_1 = require("../config/dbManager");
var date_fns_1 = require("date-fns");
var logger_1 = require("../config/logger");
/**
 * خدمة البحث المتقدم في الفواتير والمستندات
 */
var SearchService = /** @class */ (function () {
    function SearchService() {
        this.prisma = dbManager_1.default.getInstance().getPrismaClient();
    }
    SearchService.getInstance = function () {
        if (!SearchService.instance) {
            SearchService.instance = new SearchService();
        }
        return SearchService.instance;
    };
    /**
     * تنفيذ بحث متقدم باستخدام الفلاتر
     */
    SearchService.prototype.search = function (filters) {
        return __awaiter(this, void 0, void 0, function () {
            var where, page, pageSize, skip, _a, items, total, totalPages, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        where = this.buildWhereClause(filters);
                        page = filters.page || 1;
                        pageSize = filters.pageSize || 20;
                        skip = (page - 1) * pageSize;
                        return [4 /*yield*/, Promise.all([
                                this.prisma.document.findMany({
                                    where: where,
                                    orderBy: this.buildOrderBy(filters),
                                    skip: skip,
                                    take: pageSize,
                                    include: {
                                        responses: true,
                                        // items: true
                                    }
                                }),
                                this.prisma.document.count({ where: where })
                            ])];
                    case 1:
                        _a = _b.sent(), items = _a[0], total = _a[1];
                        totalPages = Math.ceil(total / pageSize);
                        logger_1.default.debug('Search executed', {
                            filters: filters,
                            totalResults: total,
                            page: page,
                            pageSize: pageSize
                        });
                        return [2 /*return*/, {
                                items: items,
                                total: total,
                                page: page,
                                pageSize: pageSize,
                                totalPages: totalPages
                            }];
                    case 2:
                        error_1 = _b.sent();
                        logger_1.default.error('Search failed', { filters: filters, error: error_1 });
                        throw error_1;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * بناء شروط البحث
     */
    SearchService.prototype.buildWhereClause = function (filters) {
        var _a, _b, _c, _d, _e;
        var where = {};
        var conditions = [];
        // معالجة الكلمة المفتاحية
        if (filters.keyword) {
            conditions.push({
                OR: [
                    { internalId: { contains: filters.keyword, mode: 'insensitive' } },
                    { receiverId: { contains: filters.keyword, mode: 'insensitive' } },
                    { issuerId: { contains: filters.keyword, mode: 'insensitive' } },
                    {
                        items: {
                            some: {
                                description: { contains: filters.keyword, mode: 'insensitive' }
                            }
                        }
                    }
                ]
            });
        }
        // معالجة نطاق التاريخ
        var dateRange = this.parseDateRange(filters);
        if (dateRange) {
            conditions.push({
                dateTimeIssued: {
                    gte: dateRange.from,
                    lte: dateRange.to
                }
            });
        }
        // فلاتر المستندات
        if ((_a = filters.documentTypes) === null || _a === void 0 ? void 0 : _a.length) {
            conditions.push({ documentType: { in: filters.documentTypes } });
        }
        if ((_b = filters.statuses) === null || _b === void 0 ? void 0 : _b.length) {
            conditions.push({ status: { in: filters.statuses } });
        }
        if ((_c = filters.internalIds) === null || _c === void 0 ? void 0 : _c.length) {
            conditions.push({ internalId: { in: filters.internalIds } });
        }
        // فلاتر الأطراف
        if (filters.issuerId) {
            conditions.push({ issuerId: filters.issuerId });
        }
        if (filters.receiverId) {
            conditions.push({ receiverId: filters.receiverId });
        }
        // فلاتر القيم المالية
        if (filters.amountMin !== undefined || filters.amountMax !== undefined) {
            var amountCondition = {};
            if (filters.amountMin !== undefined) {
                amountCondition.gte = filters.amountMin;
            }
            if (filters.amountMax !== undefined) {
                amountCondition.lte = filters.amountMax;
            }
            conditions.push({ totalAmount: amountCondition });
        }
        // فلاتر التصنيف
        if ((_d = filters.taxTypes) === null || _d === void 0 ? void 0 : _d.length) {
            conditions.push({
                items: {
                    some: {
                        taxType: { in: filters.taxTypes }
                    }
                }
            });
        }
        if ((_e = filters.activityCodes) === null || _e === void 0 ? void 0 : _e.length) {
            conditions.push({ taxpayerActivityCode: { in: filters.activityCodes } });
        }
        // دمج جميع الشروط
        if (conditions.length > 0) {
            where.AND = conditions;
        }
        return where;
    };
    /**
     * بناء خيارات الترتيب
     */
    SearchService.prototype.buildOrderBy = function (filters) {
        var _a;
        var defaultSort = { dateTimeIssued: 'desc' };
        if (!filters.sortBy) {
            return defaultSort;
        }
        // تعيين حقول الترتيب المسموح بها
        var allowedSortFields = new Set([
            'dateTimeIssued',
            'totalAmount',
            'status',
            'documentType',
            'internalId'
        ]);
        if (!allowedSortFields.has(filters.sortBy)) {
            return defaultSort;
        }
        return _a = {},
            _a[filters.sortBy] = filters.sortOrder || 'desc',
            _a;
    };
    /**
     * معالجة نطاق التاريخ
     */
    SearchService.prototype.parseDateRange = function (filters) {
        var now = new Date();
        now.setHours(23, 59, 59, 999);
        // معالجة التواريخ المحددة
        if (filters.dateFrom || filters.dateTo) {
            var from = filters.dateFrom ? new Date(filters.dateFrom) : new Date(0);
            var to = filters.dateTo ? new Date(filters.dateTo) : now;
            if ((0, date_fns_1.isValid)(from) && (0, date_fns_1.isValid)(to)) {
                return { from: from, to: to };
            }
        }
        // معالجة النطاق النسبي
        if (filters.dateRange) {
            var to = now;
            var from = void 0;
            switch (filters.dateRange) {
                case 'today':
                    from = new Date(now.setHours(0, 0, 0, 0));
                    break;
                case 'week':
                    from = (0, date_fns_1.subDays)(now, 7);
                    break;
                case 'month':
                    from = (0, date_fns_1.subMonths)(now, 1);
                    break;
                case 'year':
                    from = (0, date_fns_1.subYears)(now, 1);
                    break;
                default:
                    return null;
            }
            return { from: from, to: to };
        }
        return null;
    };
    /**
     * الحصول على الإحصائيات المجمعة للبحث
     */
    SearchService.prototype.getSearchStats = function (filters) {
        return __awaiter(this, void 0, void 0, function () {
            var where, stats;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        where = this.buildWhereClause(filters);
                        return [4 /*yield*/, this.prisma.document.aggregate({
                                where: where,
                                _count: {
                                    _all: true
                                },
                                _sum: {
                                    totalAmount: true,
                                    totalSales: true,
                                    totalDiscount: true
                                },
                                _avg: {
                                    totalAmount: true
                                }
                            })];
                    case 1:
                        stats = _a.sent();
                        return [2 /*return*/, {
                                totalDocuments: stats._count._all,
                                totalAmount: stats._sum.totalAmount,
                                totalSales: stats._sum.totalSales,
                                totalDiscount: stats._sum.totalDiscount,
                                averageAmount: stats._avg.totalAmount
                            }];
                }
            });
        });
    };
    return SearchService;
}());
exports.SearchService = SearchService;
