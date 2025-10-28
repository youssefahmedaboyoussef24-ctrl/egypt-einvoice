"use strict";
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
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
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionsController = void 0;
var inversify_1 = require("inversify");
var PermissionsController = function () {
    var _classDecorators = [(0, inversify_1.injectable)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var PermissionsController = _classThis = /** @class */ (function () {
        function PermissionsController_1(permissionsService) {
            this.permissionsService = permissionsService;
        }
        // إدارة الأدوار
        PermissionsController_1.prototype.createRole = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var roleData, role, error_1;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            roleData = req.body;
                            return [4 /*yield*/, this.permissionsService.createRole(roleData)];
                        case 1:
                            role = _a.sent();
                            res.status(201).json(role);
                            return [3 /*break*/, 3];
                        case 2:
                            error_1 = _a.sent();
                            if (error_1 instanceof Error) {
                                res.status(400).json({ message: error_1.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.updateRole = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var id, updates, role, error_2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            id = Number(req.params.id);
                            updates = req.body;
                            return [4 /*yield*/, this.permissionsService.updateRole(id, updates)];
                        case 1:
                            role = _a.sent();
                            res.json(role);
                            return [3 /*break*/, 3];
                        case 2:
                            error_2 = _a.sent();
                            if (error_2 instanceof Error) {
                                res.status(400).json({ message: error_2.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.deleteRole = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var id, error_3;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            id = Number(req.params.id);
                            return [4 /*yield*/, this.permissionsService.deleteRole(id)];
                        case 1:
                            _a.sent();
                            res.status(204).send();
                            return [3 /*break*/, 3];
                        case 2:
                            error_3 = _a.sent();
                            if (error_3 instanceof Error) {
                                res.status(400).json({ message: error_3.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        // إدارة مجموعات المستخدمين
        PermissionsController_1.prototype.createUserGroup = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var groupData, group, error_4;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            groupData = req.body;
                            return [4 /*yield*/, this.permissionsService.createUserGroup(groupData)];
                        case 1:
                            group = _a.sent();
                            res.status(201).json(group);
                            return [3 /*break*/, 3];
                        case 2:
                            error_4 = _a.sent();
                            if (error_4 instanceof Error) {
                                res.status(400).json({ message: error_4.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.updateUserGroup = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var id, updates, group, error_5;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            id = Number(req.params.id);
                            updates = req.body;
                            return [4 /*yield*/, this.permissionsService.updateUserGroup(id, updates)];
                        case 1:
                            group = _a.sent();
                            res.json(group);
                            return [3 /*break*/, 3];
                        case 2:
                            error_5 = _a.sent();
                            if (error_5 instanceof Error) {
                                res.status(400).json({ message: error_5.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.deleteUserGroup = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var id, error_6;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            id = Number(req.params.id);
                            return [4 /*yield*/, this.permissionsService.deleteUserGroup(id)];
                        case 1:
                            _a.sent();
                            res.status(204).send();
                            return [3 /*break*/, 3];
                        case 2:
                            error_6 = _a.sent();
                            if (error_6 instanceof Error) {
                                res.status(400).json({ message: error_6.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        // إدارة صلاحيات المستخدمين
        PermissionsController_1.prototype.assignRoleToUser = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, userId, roleId, error_7;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 2, , 3]);
                            _a = req.body, userId = _a.userId, roleId = _a.roleId;
                            return [4 /*yield*/, this.permissionsService.assignRoleToUser(Number(userId), Number(roleId))];
                        case 1:
                            _b.sent();
                            res.status(204).send();
                            return [3 /*break*/, 3];
                        case 2:
                            error_7 = _b.sent();
                            if (error_7 instanceof Error) {
                                res.status(400).json({ message: error_7.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.removeRoleFromUser = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, userId, roleId, error_8;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 2, , 3]);
                            _a = req.body, userId = _a.userId, roleId = _a.roleId;
                            return [4 /*yield*/, this.permissionsService.removeRoleFromUser(Number(userId), Number(roleId))];
                        case 1:
                            _b.sent();
                            res.status(204).send();
                            return [3 /*break*/, 3];
                        case 2:
                            error_8 = _b.sent();
                            if (error_8 instanceof Error) {
                                res.status(400).json({ message: error_8.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.checkPermission = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, userId, permission, hasPermission, error_9;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 2, , 3]);
                            _a = req.query, userId = _a.userId, permission = _a.permission;
                            return [4 /*yield*/, this.permissionsService.hasPermission(Number(userId), permission)];
                        case 1:
                            hasPermission = _b.sent();
                            res.json({ hasPermission: hasPermission });
                            return [3 /*break*/, 3];
                        case 2:
                            error_9 = _b.sent();
                            if (error_9 instanceof Error) {
                                res.status(400).json({ message: error_9.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        PermissionsController_1.prototype.getUserPermissions = function (req, res) {
            return __awaiter(this, void 0, void 0, function () {
                var userId, permissions, error_10;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            userId = Number(req.params.userId);
                            return [4 /*yield*/, this.permissionsService.getUserPermissions(userId)];
                        case 1:
                            permissions = _a.sent();
                            res.json(permissions);
                            return [3 /*break*/, 3];
                        case 2:
                            error_10 = _a.sent();
                            if (error_10 instanceof Error) {
                                res.status(400).json({ message: error_10.message });
                            }
                            else {
                                res.status(500).json({ message: 'حدث خطأ داخلي' });
                            }
                            return [3 /*break*/, 3];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        return PermissionsController_1;
    }());
    __setFunctionName(_classThis, "PermissionsController");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        PermissionsController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return PermissionsController = _classThis;
}();
exports.PermissionsController = PermissionsController;
