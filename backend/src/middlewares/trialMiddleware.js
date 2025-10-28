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
exports.checkTrialLimit = void 0;
var dbManager_1 = require("../config/dbManager");
/**
 * Trial mode middleware
 * وسيط وضع التجربة للتحقق من عدد الفواتير المسموح بها
 */
var checkTrialLimit = function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var prisma, company, error_1;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                if (!((_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId)) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'Company ID not found'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.company.findUnique({
                        where: { id: req.user.companyId }
                    })];
            case 1:
                company = _b.sent();
                if (!company) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Company not found'
                        })];
                }
                // Trial mode logic removed: no isTrialMode or trialInvoices in schema
                return [2 /*return*/, next()];
            case 2:
                error_1 = _b.sent();
                return [2 /*return*/, res.status(500).json({
                        success: false,
                        message: 'Error checking trial limit'
                    })];
            case 3: return [2 /*return*/, null];
        }
    });
}); };
exports.checkTrialLimit = checkTrialLimit;
/**
 * Increment trial invoice count
 * زيادة عداد فواتير النسخة التجريبية
 */
// export const incrementTrialCount = async (companyId: number) => {
//   const prisma = DatabaseManager.getInstance().getPrismaClient();
// trialInvoices field does not exist in schema, so this logic is removed or should be updated to match your schema
// await prisma.company.update({
//   where: { id: companyId },
//   data: {
//     trialInvoices: {
//       increment: 1
//     }
//   }
// });
// };
