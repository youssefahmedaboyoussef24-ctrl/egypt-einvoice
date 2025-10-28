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
exports.listDocuments = exports.downloadFile = exports.uploadFile = void 0;
var fileUtils_1 = require("../utils/fileUtils");
var dbManager_1 = require("../config/dbManager");
var logger_1 = require("../config/logger");
var zod_1 = require("zod");
// Validation schema for file metadata
var fileMetadataSchema = zod_1.z.object({
    category: zod_1.z.enum(['invoice', 'receipt', 'contract', 'other']).default('other'),
    description: zod_1.z.string().optional()
});
/**
 * Upload file controller
 * تحكم رفع الملف
 */
var uploadFile = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, metadata, prisma, company, _a, filename, filePath, document_1, error_1;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _c.trys.push([0, 4, , 5]);
                companyId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                if (!req.file) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No file uploaded'
                        })];
                }
                metadata = fileMetadataSchema.parse(req.body);
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.company.findUnique({
                        where: { id: companyId }
                    })];
            case 1:
                company = _c.sent();
                if (!company) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Company not found'
                        })];
                }
                return [4 /*yield*/, fileUtils_1.FileUtils.saveToArchive(company.name, req.file.buffer, req.file.originalname, metadata.category)];
            case 2:
                _a = _c.sent(), filename = _a.filename, filePath = _a.path;
                return [4 /*yield*/, prisma.document.create({
                        data: {
                            filename: filename,
                            path: filePath,
                            type: fileUtils_1.FileUtils.getMimeType(req.file.originalname),
                            size: req.file.size,
                            companyId: companyId
                            // If you need to store extra data, use 'content' or another schema field
                        }
                    })];
            case 3:
                document_1 = _c.sent();
                res.status(201).json({
                    success: true,
                    message: 'File uploaded successfully',
                    data: document_1
                });
                return [3 /*break*/, 5];
            case 4:
                error_1 = _c.sent();
                logger_1.default.error('Error uploading file:', error_1);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error uploading file' })];
            case 5: return [2 /*return*/, null];
        }
    });
}); };
exports.uploadFile = uploadFile;
/**
 * Download file controller
 * تحكم تحميل الملف
 */
var downloadFile = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var documentId, companyId, prisma, document_2, fileBuffer, error_2;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 3, , 4]);
                documentId = req.params.documentId;
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.document.findFirst({
                        where: {
                            id: Number(documentId),
                            companyId: companyId
                        }
                    })];
            case 1:
                document_2 = _b.sent();
                if (!document_2) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Document not found'
                        })];
                }
                return [4 /*yield*/, fileUtils_1.FileUtils.getFromArchive(document_2.path)];
            case 2:
                fileBuffer = _b.sent();
                // Set response headers
                res.setHeader('Content-Type', document_2.type);
                res.setHeader('Content-Disposition', "attachment; filename=\"".concat(document_2.filename, "\""));
                res.setHeader('Content-Length', document_2.size);
                // Send file
                res.send(fileBuffer);
                return [3 /*break*/, 4];
            case 3:
                error_2 = _b.sent();
                logger_1.default.error('Error downloading file:', error_2);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error downloading file' })];
            case 4: return [2 /*return*/, null];
        }
    });
}); };
exports.downloadFile = downloadFile;
/**
 * List company documents controller
 * تحكم عرض قائمة مستندات الشركة
 */
var listDocuments = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, prisma, documents, error_3;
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
                return [4 /*yield*/, prisma.document.findMany({
                        where: { companyId: companyId },
                        orderBy: { createdAt: 'desc' }
                    })];
            case 1:
                documents = _b.sent();
                res.json({
                    success: true,
                    data: documents
                });
                return [3 /*break*/, 3];
            case 2:
                error_3 = _b.sent();
                logger_1.default.error('Error listing documents:', error_3);
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Error listing documents' })];
            case 3: return [2 /*return*/, null];
        }
    });
}); };
exports.listDocuments = listDocuments;
