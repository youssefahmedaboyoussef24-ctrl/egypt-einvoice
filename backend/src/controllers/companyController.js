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
exports.activateCompany = exports.updateCompany = exports.getCompanyDetails = exports.createCompany = void 0;
var zod_1 = require("zod");
var dbManager_1 = require("../config/dbManager");
var logger_1 = require("../config/logger");
// Validation schemas
var createCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(3),
    taxNumber: zod_1.z.string().min(5),
    address: zod_1.z.string().min(5),
    phone: zod_1.z.string().optional(),
    email: zod_1.z.string().email().optional()
});
/**
 * Create new company controller
 * تحكم إنشاء شركة جديدة
 */
var createCompany = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var data, dbManager, prisma, existingCompany, dbCreated, company, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 6, , 7]);
                data = createCompanySchema.parse(req.body);
                dbManager = dbManager_1.default.getInstance();
                prisma = dbManager.getPrismaClient();
                return [4 /*yield*/, prisma.company.findFirst({
                        where: {
                            OR: [
                                { name: data.name },
                                { taxNumber: data.taxNumber }
                            ]
                        }
                    })];
            case 1:
                existingCompany = _a.sent();
                if (existingCompany) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'Company with this name or tax number already exists'
                        })];
                }
                return [4 /*yield*/, dbManager.createCompanyDB(data.name)];
            case 2:
                dbCreated = _a.sent();
                if (!dbCreated) {
                    return [2 /*return*/, res.status(500).json({
                            success: false,
                            message: 'Failed to create company database'
                        })];
                }
                return [4 /*yield*/, prisma.company.create({
                        data: __assign({}, data)
                    })];
            case 3:
                company = _a.sent();
                if (!(req.user && !req.user.companyId)) return [3 /*break*/, 5];
                return [4 /*yield*/, prisma.user.update({
                        where: { id: req.user.id },
                        data: { companyId: company.id }
                    })];
            case 4:
                _a.sent();
                _a.label = 5;
            case 5:
                res.status(201).json({
                    success: true,
                    message: 'Company created successfully',
                    data: company
                });
                return [3 /*break*/, 7];
            case 6:
                error_1 = _a.sent();
                logger_1.default.error('Error creating company:', error_1);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error creating company' })];
            case 7: return [2 /*return*/, null];
        }
    });
}); };
exports.createCompany = createCompany;
/**
 * Get company details controller
 * تحكم الحصول على تفاصيل الشركة
 */
var getCompanyDetails = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, prisma, company, error_2;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.company.findUnique({
                        where: { id: companyId }
                    })];
            case 1:
                company = _b.sent();
                if (!company) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Company not found'
                        })];
                }
                res.json({
                    success: true,
                    data: company
                });
                return [3 /*break*/, 3];
            case 2:
                error_2 = _b.sent();
                logger_1.default.error('Error getting company details:', error_2);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error getting company details' })];
            case 3: return [2 /*return*/, null];
        }
    });
}); };
exports.getCompanyDetails = getCompanyDetails;
/**
 * Update company details controller
 * تحكم تحديث بيانات الشركة
 */
var updateCompany = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, data, prisma, company, error_3;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                data = createCompanySchema.partial().parse(req.body);
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.company.update({
                        where: { id: companyId },
                        data: data
                    })];
            case 1:
                company = _b.sent();
                res.json({
                    success: true,
                    message: 'Company updated successfully',
                    data: company
                });
                return [3 /*break*/, 3];
            case 2:
                error_3 = _b.sent();
                logger_1.default.error('Error updating company:', error_3);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error updating company' })];
            case 3: return [2 /*return*/, null];
        }
    });
}); };
exports.updateCompany = updateCompany;
/**
 * Activate company (disable trial mode) controller
 * تحكم تفعيل الشركة (إيقاف الوضع التجريبي)
 */
var activateCompany = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, prisma, company, error_4;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.company.update({
                        where: { id: companyId },
                        data: {}
                    })];
            case 1:
                company = _b.sent();
                res.json({
                    success: true,
                    message: 'Company activated successfully',
                    data: company
                });
                return [3 /*break*/, 3];
            case 2:
                error_4 = _b.sent();
                logger_1.default.error('Error activating company:', error_4);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error activating company' })];
            case 3: return [2 /*return*/, null];
        }
    });
}); };
exports.activateCompany = activateCompany;
