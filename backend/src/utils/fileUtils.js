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
exports.FileUtils = void 0;
var fs_1 = require("fs");
var path_1 = require("path");
var util_1 = require("util");
var crypto_1 = require("crypto");
var mkdir = (0, util_1.promisify)(fs_1.default.mkdir);
var writeFile = (0, util_1.promisify)(fs_1.default.writeFile);
var readFile = (0, util_1.promisify)(fs_1.default.readFile);
/**
 * File handling utilities
 * أدوات التعامل مع الملفات
 */
var FileUtils = /** @class */ (function () {
    function FileUtils() {
    }
    /**
     * Create directory if not exists
     * إنشاء المجلد إذا لم يكن موجوداً
     */
    FileUtils.ensureDir = function (dirPath) {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, mkdir(dirPath, { recursive: true })];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _a.sent();
                        if (error_1.code !== 'EEXIST') {
                            throw error_1;
                        }
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Generate unique filename
     * توليد اسم فريد للملف
     */
    FileUtils.generateUniqueFileName = function (originalName) {
        var timestamp = Date.now();
        var hash = crypto_1.default.randomBytes(8).toString('hex');
        var ext = path_1.default.extname(originalName);
        var safeName = path_1.default.basename(originalName, ext)
            .replace(/[^a-zA-Z0-9]/g, '-')
            .toLowerCase();
        return "".concat(safeName, "-").concat(timestamp, "-").concat(hash).concat(ext);
    };
    /**
     * Get company archive path
     * الحصول على مسار أرشيف الشركة
     */
    FileUtils.getCompanyArchivePath = function (companyName) {
        return path_1.default.join(process.cwd(), 'archive', companyName.toLowerCase().replace(/\s+/g, '-'));
    };
    /**
     * Save file to company archive
     * حفظ الملف في أرشيف الشركة
     */
    FileUtils.saveToArchive = function (companyName_1, fileBuffer_1, originalName_1) {
        return __awaiter(this, arguments, void 0, function (companyName, fileBuffer, originalName, category) {
            var archivePath, categoryPath, uniqueFilename, filePath;
            if (category === void 0) { category = 'general'; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        archivePath = this.getCompanyArchivePath(companyName);
                        categoryPath = path_1.default.join(archivePath, category);
                        uniqueFilename = this.generateUniqueFileName(originalName);
                        filePath = path_1.default.join(categoryPath, uniqueFilename);
                        return [4 /*yield*/, this.ensureDir(categoryPath)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, writeFile(filePath, fileBuffer)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, {
                                filename: uniqueFilename,
                                path: filePath
                            }];
                }
            });
        });
    };
    /**
     * Get file from archive
     * استرجاع الملف من الأرشيف
     */
    FileUtils.getFromArchive = function (filePath) {
        return __awaiter(this, void 0, void 0, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, readFile(filePath)];
                    case 1: return [2 /*return*/, _a.sent()];
                    case 2:
                        error_2 = _a.sent();
                        if (error_2.code === 'ENOENT') {
                            throw new Error('File not found in archive');
                        }
                        throw error_2;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get mime type from filename
     * الحصول على نوع الملف من اسمه
     */
    FileUtils.getMimeType = function (filename) {
        var ext = path_1.default.extname(filename).toLowerCase();
        var mimeTypes = {
            '.pdf': 'application/pdf',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.doc': 'application/msword',
            '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            '.xls': 'application/vnd.ms-excel',
            '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        };
        return mimeTypes[ext] || 'application/octet-stream';
    };
    return FileUtils;
}());
exports.FileUtils = FileUtils;
