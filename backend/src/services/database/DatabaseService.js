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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
// ...existing code...
// DatabaseService.ts
var client_1 = require("@prisma/client");
var DatabaseService = /** @class */ (function () {
    function DatabaseService() {
        this.methods = {
            'find': ['findMany', 'findFirst', 'findUnique'],
            'create': ['create', 'createMany'],
            'update': ['update', 'updateMany'],
            'delete': ['delete', 'deleteMany'],
            'upsert': ['upsert']
        };
        this.prisma = new client_1.PrismaClient();
    }
    DatabaseService.getInstance = function () {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    };
    DatabaseService.prototype.connect = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.prisma.$connect()];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _a.sent();
                        // logger.error('Failed to connect to database', { error });
                        throw error_1;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    DatabaseService.prototype.disconnect = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.prisma.$disconnect()];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _a.sent();
                        // logger.error('Failed to disconnect from database', { error });
                        throw error_2;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    DatabaseService.prototype.getPrismaClient = function () {
        return this.prisma;
    };
    DatabaseService.prototype.transaction = function (fn) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.$transaction(fn)];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    // type and interface should be outside the class, already defined above
    DatabaseService.prototype.applyLocalChanges = function (changes) {
        return __awaiter(this, void 0, void 0, function () {
            var error_3;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.prisma.$transaction(function (prisma) { return __awaiter(_this, void 0, void 0, function () {
                                var _i, changes_1, change, model, _a;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            _i = 0, changes_1 = changes;
                                            _b.label = 1;
                                        case 1:
                                            if (!(_i < changes_1.length)) return [3 /*break*/, 9];
                                            change = changes_1[_i];
                                            model = prisma[change.model];
                                            _a = change.type;
                                            switch (_a) {
                                                case 'CREATE': return [3 /*break*/, 2];
                                                case 'UPDATE': return [3 /*break*/, 4];
                                                case 'DELETE': return [3 /*break*/, 6];
                                            }
                                            return [3 /*break*/, 8];
                                        case 2: return [4 /*yield*/, model.create({ data: change.data })];
                                        case 3:
                                            _b.sent();
                                            return [3 /*break*/, 8];
                                        case 4: return [4 /*yield*/, model.update({ where: change.where, data: change.data })];
                                        case 5:
                                            _b.sent();
                                            return [3 /*break*/, 8];
                                        case 6: return [4 /*yield*/, model.delete({ where: change.where })];
                                        case 7:
                                            _b.sent();
                                            return [3 /*break*/, 8];
                                        case 8:
                                            _i++;
                                            return [3 /*break*/, 1];
                                        case 9: return [2 /*return*/];
                                    }
                                });
                            }); })];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        throw new Error("Failed to apply local changes: ".concat(error_3 instanceof Error ? error_3.message : String(error_3)));
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    DatabaseService.prototype.applyRemoteChanges = function (changes) {
        return __awaiter(this, void 0, void 0, function () {
            var error_4;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.prisma.$transaction(function (prisma) { return __awaiter(_this, void 0, void 0, function () {
                                var _i, changes_2, change, model, _a;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            _i = 0, changes_2 = changes;
                                            _b.label = 1;
                                        case 1:
                                            if (!(_i < changes_2.length)) return [3 /*break*/, 9];
                                            change = changes_2[_i];
                                            model = prisma[change.model];
                                            _a = change.type;
                                            switch (_a) {
                                                case 'CREATE': return [3 /*break*/, 2];
                                                case 'UPDATE': return [3 /*break*/, 4];
                                                case 'DELETE': return [3 /*break*/, 6];
                                            }
                                            return [3 /*break*/, 8];
                                        case 2: return [4 /*yield*/, model.create({ data: change.data })];
                                        case 3:
                                            _b.sent();
                                            return [3 /*break*/, 8];
                                        case 4: return [4 /*yield*/, model.update({ where: change.where, data: change.data })];
                                        case 5:
                                            _b.sent();
                                            return [3 /*break*/, 8];
                                        case 6: return [4 /*yield*/, model.delete({ where: change.where })];
                                        case 7:
                                            _b.sent();
                                            return [3 /*break*/, 8];
                                        case 8:
                                            _i++;
                                            return [3 /*break*/, 1];
                                        case 9: return [2 /*return*/];
                                    }
                                });
                            }); })];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_4 = _a.sent();
                        throw new Error("Failed to apply remote changes: ".concat(error_4 instanceof Error ? error_4.message : String(error_4)));
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    DatabaseService.prototype.find = function (model, where) {
        return __awaiter(this, void 0, void 0, function () {
            var client;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        return [4 /*yield*/, client.findMany({ where: where })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.upsert = function (model, data) {
        return __awaiter(this, void 0, void 0, function () {
            var id, updateData, client;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        id = data.id, updateData = __rest(data, ["id"]);
                        client = this.prisma[model];
                        return [4 /*yield*/, client.upsert({
                                where: { id: id || -1 },
                                update: updateData,
                                create: data,
                            })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.update = function (model, where, data) {
        return __awaiter(this, void 0, void 0, function () {
            var client;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        return [4 /*yield*/, client.update({ where: where, data: data })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.delete = function (model, where) {
        return __awaiter(this, void 0, void 0, function () {
            var client;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        return [4 /*yield*/, client.delete({ where: where })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.exists = function (model, where) {
        return __awaiter(this, void 0, void 0, function () {
            var client, count;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        return [4 /*yield*/, client.count({ where: where })];
                    case 1:
                        count = _a.sent();
                        return [2 /*return*/, count > 0];
                }
            });
        });
    };
    DatabaseService.prototype.insertInvoices = function (invoices) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.createMany({
                            data: invoices,
                        })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    DatabaseService.prototype.insertCustomers = function (customers) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.customer.createMany({
                            data: customers,
                        })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    DatabaseService.prototype.getUnsynced = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.document.findMany({
                            where: {
                                OR: [
                                    { syncedAt: null },
                                    {
                                        AND: [
                                            { syncedAt: { not: null } },
                                            { updatedAt: { gt: "syncedAt" } }
                                        ]
                                    }
                                ]
                            }
                        })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.exportAllData = function () {
        return __awaiter(this, void 0, void 0, function () {
            var data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.$transaction([
                            this.prisma.user.findMany(),
                            this.prisma.account.findMany(),
                            this.prisma.product.findMany(),
                            this.prisma.customer.findMany(),
                            this.prisma.supplier.findMany(),
                            this.prisma.transaction.findMany(),
                            this.prisma.journal.findMany(),
                            this.prisma.settings.findMany(),
                            this.prisma.document.findMany()
                        ])];
                    case 1:
                        data = _a.sent();
                        return [2 /*return*/, {
                                users: data[0],
                                accounts: data[1],
                                products: data[2],
                                customers: data[3],
                                suppliers: data[4],
                                transactions: data[5],
                                journals: data[6],
                                settings: data[7],
                                documents: data[8]
                            }];
                }
            });
        });
    };
    DatabaseService.prototype.getAllData = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.exportAllData()];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.insertManySkipDuplicates = function (model, data) {
        return __awaiter(this, void 0, void 0, function () {
            var client;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        return [4 /*yield*/, client.createMany({
                                data: data,
                                skipDuplicates: true
                            })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.checkDuplicates = function (model, data) {
        return __awaiter(this, void 0, void 0, function () {
            var client, where, existing;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        where = data.map(function (item) { return ({
                            OR: Object.entries(item)
                                .filter(function (_a) {
                                var key = _a[0];
                                return !['id', 'createdAt', 'updatedAt'].includes(key);
                            })
                                .map(function (_a) {
                                var _b;
                                var key = _a[0], value = _a[1];
                                return (_b = {}, _b[key] = value, _b);
                            })
                        }); });
                        return [4 /*yield*/, client.findMany({
                                where: { OR: where }
                            })];
                    case 1:
                        existing = _a.sent();
                        return [2 /*return*/, existing];
                }
            });
        });
    };
    DatabaseService.prototype.upsertMany = function (model, data) {
        return __awaiter(this, void 0, void 0, function () {
            var client, upserts;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = this.prisma[model];
                        upserts = data.map(function (item) {
                            var id = item.id, updateData = __rest(item, ["id"]);
                            return client.upsert({
                                where: { id: id || -1 },
                                update: updateData,
                                create: item
                            });
                        });
                        return [4 /*yield*/, this.prisma.$transaction(upserts)];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    // ========== Invoice Methods ========== //
    DatabaseService.prototype.getInvoices = function () {
        return __awaiter(this, arguments, void 0, function (filters) {
            if (filters === void 0) { filters = {}; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.findMany({
                            where: filters,
                            include: { documents: true, company: true }
                        })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.createInvoice = function (data) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.create({
                            data: data,
                            include: { documents: true, company: true }
                        })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.getInvoiceById = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.findUnique({
                            where: { id: typeof id === 'string' ? parseInt(id) : id },
                            include: { documents: true, company: true }
                        })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.updateInvoice = function (id, updates) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.update({
                            where: { id: typeof id === 'string' ? parseInt(id) : id },
                            data: updates,
                            include: { documents: true, company: true }
                        })];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.cancelInvoice = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.update({
                            where: { id: typeof id === 'string' ? parseInt(id) : id },
                            data: { status: 'CANCELLED' }
                        })];
                    case 1: 
                    // Soft delete: set status to 'CANCELLED'
                    return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    DatabaseService.prototype.getInvoiceStatus = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var invoice;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.prisma.invoice.findUnique({
                            where: { id: typeof id === 'string' ? parseInt(id) : id },
                            select: { status: true }
                        })];
                    case 1:
                        invoice = _a.sent();
                        return [2 /*return*/, (invoice === null || invoice === void 0 ? void 0 : invoice.status) || null];
                }
            });
        });
    };
    DatabaseService.prototype.resendInvoice = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getInvoiceById(id)];
                    case 1: 
                    // Dummy implementation: just return the invoice for now
                    return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    return DatabaseService;
}());
exports.DatabaseService = DatabaseService;
exports.default = DatabaseService;
