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
exports.DataTransferService = void 0;
var logger_1 = require("../../config/logger");
var XLSX = require("xlsx");
var csv = require("fast-csv");
var fs = require("fs");
var fs_1 = require("fs");
var CryptoService_1 = require("../security/CryptoService");
var DataTransferService = /** @class */ (function () {
    function DataTransferService(dbService) {
        this.dbService = dbService;
    }
    DataTransferService.prototype.exportToCSV = function (_data, path) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: 
                    // Stub implementation for CSV export
                    // You can implement actual CSV writing logic here
                    return [4 /*yield*/, fs.promises.writeFile(path, '')];
                    case 1:
                        // Stub implementation for CSV export
                        // You can implement actual CSV writing logic here
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    DataTransferService.prototype.importData = function (config) {
        return __awaiter(this, void 0, void 0, function () {
            var importedData, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.readImportFile(config)];
                    case 1:
                        importedData = _a.sent();
                        logger_1.default.info('تم استيراد البيانات بنجاح', {
                            format: config.format,
                            source: config.source
                        });
                        return [2 /*return*/, importedData];
                    case 2:
                        error_1 = _a.sent();
                        logger_1.default.error('فشل في استيراد البيانات', { error: error_1 });
                        throw error_1;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    DataTransferService.prototype.exportData = function (config) {
        return __awaiter(this, void 0, void 0, function () {
            var data, outputPath, entities, _a, workbook, _i, entities_1, entity, worksheet, buffer, _b, entities_2, entity, entityPath, _c, entities_3, entity, entityPath, error_2;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 18, , 19]);
                        return [4 /*yield*/, this.dbService.getAllData()];
                    case 1:
                        data = _d.sent();
                        outputPath = this.getOutputPath(config);
                        entities = Object.keys(data);
                        _a = config.format;
                        switch (_a) {
                            case 'excel': return [3 /*break*/, 2];
                            case 'csv': return [3 /*break*/, 6];
                            case 'json': return [3 /*break*/, 11];
                        }
                        return [3 /*break*/, 16];
                    case 2:
                        workbook = XLSX.utils.book_new();
                        for (_i = 0, entities_1 = entities; _i < entities_1.length; _i++) {
                            entity = entities_1[_i];
                            worksheet = XLSX.utils.json_to_sheet(data[entity]);
                            XLSX.utils.book_append_sheet(workbook, worksheet, entity);
                        }
                        buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
                        if (!config.encryption) return [3 /*break*/, 4];
                        return [4 /*yield*/, (0, CryptoService_1.encrypt)(buffer)];
                    case 3:
                        buffer = _d.sent();
                        _d.label = 4;
                    case 4: return [4 /*yield*/, fs.promises.writeFile(outputPath, buffer)];
                    case 5:
                        _d.sent();
                        logger_1.default.info('تم تصدير البيانات بنجاح', {
                            format: config.format,
                            path: outputPath,
                        });
                        return [2 /*return*/, outputPath];
                    case 6:
                        _b = 0, entities_2 = entities;
                        _d.label = 7;
                    case 7:
                        if (!(_b < entities_2.length)) return [3 /*break*/, 10];
                        entity = entities_2[_b];
                        entityPath = outputPath.replace(/(\.csv)?$/, "_".concat(entity, ".csv"));
                        return [4 /*yield*/, this.exportToCSV(data[entity], entityPath)];
                    case 8:
                        _d.sent();
                        _d.label = 9;
                    case 9:
                        _b++;
                        return [3 /*break*/, 7];
                    case 10:
                        logger_1.default.info('تم تصدير البيانات بنجاح', {
                            format: config.format,
                            path: outputPath,
                        });
                        return [2 /*return*/, outputPath];
                    case 11:
                        _c = 0, entities_3 = entities;
                        _d.label = 12;
                    case 12:
                        if (!(_c < entities_3.length)) return [3 /*break*/, 15];
                        entity = entities_3[_c];
                        entityPath = outputPath.replace(/(\.json)?$/, "_".concat(entity, ".json"));
                        return [4 /*yield*/, this.exportToJSON(data[entity], entityPath, config.encryption)];
                    case 13:
                        _d.sent();
                        _d.label = 14;
                    case 14:
                        _c++;
                        return [3 /*break*/, 12];
                    case 15:
                        logger_1.default.info('تم تصدير البيانات بنجاح', {
                            format: config.format,
                            path: outputPath,
                        });
                        return [2 /*return*/, outputPath];
                    case 16: throw new Error('تنسيق غير مدعوم');
                    case 17: return [3 /*break*/, 19];
                    case 18:
                        error_2 = _d.sent();
                        logger_1.default.error('فشل في تصدير البيانات', { error: error_2 });
                        throw error_2;
                    case 19: return [2 /*return*/];
                }
            });
        });
    };
    DataTransferService.prototype.exportToJSON = function (data, path, encryption) {
        return __awaiter(this, void 0, void 0, function () {
            var jsonData, encrypted;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        jsonData = JSON.stringify(data, null, 2);
                        if (!encryption) return [3 /*break*/, 2];
                        encrypted = (0, CryptoService_1.encrypt)(jsonData);
                        return [4 /*yield*/, fs.promises.writeFile(path, encrypted.encrypted)];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, fs.promises.writeFile(path, jsonData)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    DataTransferService.prototype.readImportFile = function (_config) {
        return __awaiter(this, void 0, void 0, function () {
            var fileContent, _a, workbook, jsonContent;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, fs.promises.readFile(_config.source)];
                    case 1:
                        fileContent = _b.sent();
                        _a = _config.format;
                        switch (_a) {
                            case 'excel': return [3 /*break*/, 2];
                            case 'csv': return [3 /*break*/, 3];
                            case 'json': return [3 /*break*/, 5];
                        }
                        return [3 /*break*/, 7];
                    case 2:
                        {
                            workbook = XLSX.read(fileContent);
                            return [2 /*return*/, XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]])];
                        }
                        _b.label = 3;
                    case 3: return [4 /*yield*/, new Promise(function (resolve, reject) {
                            var rows = [];
                            (0, fs_1.createReadStream)(_config.source)
                                .pipe(csv.parse({ headers: true }))
                                .on('data', function (row) { return rows.push(row); })
                                .on('end', function () { return resolve(rows); })
                                .on('error', reject);
                        })];
                    case 4: return [2 /*return*/, _b.sent()];
                    case 5: return [4 /*yield*/, fs.promises.readFile(_config.source, 'utf8')];
                    case 6:
                        jsonContent = _b.sent();
                        return [2 /*return*/, JSON.parse(jsonContent)];
                    case 7: throw new Error('تنسيق غير مدعوم');
                }
            });
        });
    };
    DataTransferService.prototype.getOutputPath = function (config) {
        var timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        var extension = this.getFileExtension(config.format);
        return "".concat(config.destination, "/export-").concat(timestamp).concat(extension);
    };
    DataTransferService.prototype.getFileExtension = function (format) {
        switch (format) {
            case 'excel':
                return '.xlsx';
            case 'csv':
                return '.csv';
            case 'json':
                return '.json';
            default:
                return '';
        }
    };
    return DataTransferService;
}());
exports.DataTransferService = DataTransferService;
