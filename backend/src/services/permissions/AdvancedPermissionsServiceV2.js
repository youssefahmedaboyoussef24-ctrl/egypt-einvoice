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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdvancedPermissionsService = void 0;
var inversify_1 = require("inversify");
var logger_1 = require("../../config/logger");
var permissions_1 = require("./permissions");
var permissionUtils_1 = require("./permissionUtils");
var AdvancedPermissionsService = function () {
    var _classDecorators = [(0, inversify_1.injectable)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var AdvancedPermissionsService = _classThis = /** @class */ (function () {
        function AdvancedPermissionsService_1(prismaClient) {
            this.prismaClient = prismaClient;
        }
        /**
         * يقوم بإنشاء دور جديد مع الصلاحيات المحددة
         */
        AdvancedPermissionsService_1.prototype.createRole = function (roleData) {
            return __awaiter(this, void 0, void 0, function () {
                var role;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.validateRole(roleData)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.prismaClient.role.create({
                                    data: {
                                        name: roleData.name,
                                        description: roleData.description,
                                        permissions: permissionUtils_1.PermissionUtils.stringifyPermissions(roleData.permissions)
                                    }
                                })];
                        case 2:
                            role = _a.sent();
                            logger_1.default.info('تم إنشاء دور جديد', { roleId: role.id });
                            return [2 /*return*/, __assign(__assign({}, role), { parsedPermissions: roleData.permissions })];
                    }
                });
            });
        };
        /**
         * يقوم بتحديث دور موجود
         */
        AdvancedPermissionsService_1.prototype.updateRole = function (id, updates) {
            return __awaiter(this, void 0, void 0, function () {
                var data, role;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            data = {};
                            if (!updates.name) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.validateRoleName(updates.name, id)];
                        case 1:
                            _a.sent();
                            data.name = updates.name;
                            _a.label = 2;
                        case 2:
                            if (updates.description) {
                                data.description = updates.description;
                            }
                            if (updates.permissions) {
                                data.permissions = permissionUtils_1.PermissionUtils.stringifyPermissions(updates.permissions);
                            }
                            return [4 /*yield*/, this.prismaClient.role.update({
                                    where: { id: id },
                                    data: data
                                })];
                        case 3:
                            role = _a.sent();
                            logger_1.default.info('تم تحديث الدور', { roleId: id });
                            return [2 /*return*/, __assign(__assign({}, role), { parsedPermissions: updates.permissions || permissionUtils_1.PermissionUtils.parsePermissions(role.permissions) })];
                    }
                });
            });
        };
        /**
         * يقوم بحذف دور
         */
        AdvancedPermissionsService_1.prototype.deleteRole = function (id) {
            return __awaiter(this, void 0, void 0, function () {
                var role;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.role.findUnique({
                                where: { id: id },
                                include: {
                                    users: true,
                                    groups: true
                                }
                            })];
                        case 1:
                            role = _a.sent();
                            if (!role) {
                                throw new Error('الدور غير موجود');
                            }
                            if (role.users.length > 0 || role.groups.length > 0) {
                                throw new Error('لا يمكن حذف الدور لأنه مستخدم');
                            }
                            return [4 /*yield*/, this.prismaClient.role.delete({
                                    where: { id: id }
                                })];
                        case 2:
                            _a.sent();
                            logger_1.default.info('تم حذف الدور', { roleId: id });
                            return [2 /*return*/];
                    }
                });
            });
        };
        /**
         * إنشاء مجموعة مستخدمين جديدة
         */
        AdvancedPermissionsService_1.prototype.createUserGroup = function (groupData) {
            return __awaiter(this, void 0, void 0, function () {
                var group;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.validateUserGroup(groupData)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.prismaClient.userGroup.create({
                                    data: {
                                        name: groupData.name,
                                        description: groupData.description,
                                        roles: {
                                            connect: groupData.roleIds.map(function (id) { return ({ id: id }); })
                                        }
                                    },
                                    include: {
                                        roles: true
                                    }
                                })];
                        case 2:
                            group = _a.sent();
                            logger_1.default.info('تم إنشاء مجموعة جديدة', { groupId: group.id });
                            return [2 /*return*/, __assign(__assign({}, group), { roles: group.roles.map(function (role) { return (__assign(__assign({}, role), { parsedPermissions: permissionUtils_1.PermissionUtils.parsePermissions(role.permissions) })); }) })];
                    }
                });
            });
        };
        /**
         * تحديث مجموعة مستخدمين
         */
        AdvancedPermissionsService_1.prototype.updateUserGroup = function (id, updates) {
            return __awaiter(this, void 0, void 0, function () {
                var data, group;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            data = {};
                            if (!updates.name) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.validateGroupName(updates.name, id)];
                        case 1:
                            _a.sent();
                            data.name = updates.name;
                            _a.label = 2;
                        case 2:
                            if (updates.description !== undefined) {
                                data.description = updates.description;
                            }
                            if (!updates.roleIds) return [3 /*break*/, 4];
                            return [4 /*yield*/, this.validateRoleIds(updates.roleIds)];
                        case 3:
                            _a.sent();
                            data.roles = {
                                set: updates.roleIds.map(function (roleId) { return ({ id: roleId }); })
                            };
                            _a.label = 4;
                        case 4: return [4 /*yield*/, this.prismaClient.userGroup.update({
                                where: { id: id },
                                data: data,
                                include: {
                                    roles: true
                                }
                            })];
                        case 5:
                            group = _a.sent();
                            logger_1.default.info('تم تحديث المجموعة', { groupId: id });
                            return [2 /*return*/, __assign(__assign({}, group), { roles: group.roles.map(function (role) { return (__assign(__assign({}, role), { parsedPermissions: permissionUtils_1.PermissionUtils.parsePermissions(role.permissions) })); }) })];
                    }
                });
            });
        };
        /**
         * حذف مجموعة مستخدمين
         */
        AdvancedPermissionsService_1.prototype.deleteUserGroup = function (id) {
            return __awaiter(this, void 0, void 0, function () {
                var group;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.userGroup.findUnique({
                                where: { id: id }
                            })];
                        case 1:
                            group = _a.sent();
                            if (!group) {
                                throw new Error('المجموعة غير موجودة');
                            }
                            return [4 /*yield*/, this.prismaClient.userGroup.delete({
                                    where: { id: id }
                                })];
                        case 2:
                            _a.sent();
                            logger_1.default.info('تم حذف المجموعة', { groupId: id });
                            return [2 /*return*/];
                    }
                });
            });
        };
        /**
         * إضافة صلاحيات للمستخدم
         */
        AdvancedPermissionsService_1.prototype.assignRoleToUser = function (userId, roleId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.user.update({
                                where: { id: userId },
                                data: {
                                    userRoles: {
                                        connect: { id: roleId }
                                    }
                                }
                            })];
                        case 1:
                            _a.sent();
                            logger_1.default.info('تم إضافة دور للمستخدم', { userId: userId, roleId: roleId });
                            return [2 /*return*/];
                    }
                });
            });
        };
        /**
         * إزالة صلاحيات من المستخدم
         */
        AdvancedPermissionsService_1.prototype.removeRoleFromUser = function (userId, roleId) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.user.update({
                                where: { id: userId },
                                data: {
                                    userRoles: {
                                        disconnect: { id: roleId }
                                    }
                                }
                            })];
                        case 1:
                            _a.sent();
                            logger_1.default.info('تم إزالة دور من المستخدم', { userId: userId, roleId: roleId });
                            return [2 /*return*/];
                    }
                });
            });
        };
        /**
         * التحقق من صلاحيات المستخدم
         */
        AdvancedPermissionsService_1.prototype.hasPermission = function (userId, permission, context) {
            return __awaiter(this, void 0, void 0, function () {
                var user, _i, _a, role, permissions, error_1;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 2, , 3]);
                            return [4 /*yield*/, this.prismaClient.user.findUnique({
                                    where: { id: userId },
                                    include: {
                                        userRoles: true
                                    }
                                })];
                        case 1:
                            user = _b.sent();
                            if (!user) {
                                return [2 /*return*/, false];
                            }
                            for (_i = 0, _a = user.userRoles; _i < _a.length; _i++) {
                                role = _a[_i];
                                permissions = permissionUtils_1.PermissionUtils.parsePermissions(role.permissions);
                                if (permissions.includes(permission)) {
                                    if (!context) {
                                        return [2 /*return*/, true];
                                    }
                                    // إضافة المزيد من التحقق من السياق إذا لزم الأمر
                                    return [2 /*return*/, true];
                                }
                            }
                            return [2 /*return*/, false];
                        case 2:
                            error_1 = _b.sent();
                            logger_1.default.error('خطأ في التحقق من الصلاحيات', { userId: userId, permission: permission, error: error_1 });
                            return [2 /*return*/, false];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        /**
         * الحصول على جميع صلاحيات المستخدم
         */
        AdvancedPermissionsService_1.prototype.getUserPermissions = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var user, allPermissions, rolePermissions, groupPermissions;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.user.findUnique({
                                where: { id: userId },
                                include: {
                                    userRoles: true,
                                    userGroups: {
                                        include: {
                                            roles: true
                                        }
                                    }
                                }
                            })];
                        case 1:
                            user = _c.sent();
                            if (!user) {
                                return [2 /*return*/, []];
                            }
                            allPermissions = new Set();
                            rolePermissions = ((_a = user.userRoles) === null || _a === void 0 ? void 0 : _a.map(function (role) {
                                return permissionUtils_1.PermissionUtils.parsePermissions(role.permissions);
                            }).flat()) || [];
                            groupPermissions = ((_b = user.userGroups) === null || _b === void 0 ? void 0 : _b.map(function (group) {
                                return group.roles.map(function (role) { return permissionUtils_1.PermissionUtils.parsePermissions(role.permissions); });
                            }).flat(2)) || [];
                            __spreadArray(__spreadArray([], rolePermissions, true), groupPermissions, true).forEach(function (p) { return allPermissions.add(p); });
                            return [2 /*return*/, Array.from(allPermissions)];
                    }
                });
            });
        };
        // Validation methods
        AdvancedPermissionsService_1.prototype.validateRole = function (roleData) {
            return __awaiter(this, void 0, void 0, function () {
                var _i, _a, permission;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!roleData.name || roleData.name.length < 3) {
                                throw new Error('اسم الدور يجب أن يكون 3 أحرف على الأقل');
                            }
                            if (roleData.permissions.length === 0) {
                                throw new Error('يجب تحديد صلاحية واحدة على الأقل');
                            }
                            for (_i = 0, _a = roleData.permissions; _i < _a.length; _i++) {
                                permission = _a[_i];
                                if (!Object.values(permissions_1.Permission).includes(permission)) {
                                    throw new Error("\u0635\u0644\u0627\u062D\u064A\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629: ".concat(permission));
                                }
                            }
                            return [4 /*yield*/, this.validateRoleName(roleData.name)];
                        case 1:
                            _b.sent();
                            return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.validateRoleName = function (name, excludeId) {
            return __awaiter(this, void 0, void 0, function () {
                var existingRole;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.role.findFirst({
                                where: {
                                    name: name,
                                    id: excludeId ? { not: excludeId } : undefined
                                }
                            })];
                        case 1:
                            existingRole = _a.sent();
                            if (existingRole) {
                                throw new Error('يوجد دور بنفس الاسم');
                            }
                            return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.validateUserGroup = function (groupData) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!groupData.name || groupData.name.length < 3) {
                                throw new Error('اسم المجموعة يجب أن يكون 3 أحرف على الأقل');
                            }
                            return [4 /*yield*/, this.validateGroupName(groupData.name)];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, this.validateRoleIds(groupData.roleIds)];
                        case 2:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.validateGroupName = function (name, excludeId) {
            return __awaiter(this, void 0, void 0, function () {
                var existingGroup;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.userGroup.findFirst({
                                where: {
                                    name: name,
                                    id: excludeId ? { not: excludeId } : undefined
                                }
                            })];
                        case 1:
                            existingGroup = _a.sent();
                            if (existingGroup) {
                                throw new Error('يوجد مجموعة بنفس الاسم');
                            }
                            return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.validateRoleIds = function (roleIds) {
            return __awaiter(this, void 0, void 0, function () {
                var roles;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.prismaClient.role.findMany({
                                where: {
                                    id: {
                                        in: roleIds
                                    }
                                }
                            })];
                        case 1:
                            roles = _a.sent();
                            if (roles.length !== roleIds.length) {
                                throw new Error('بعض الأدوار المحددة غير موجودة');
                            }
                            return [2 /*return*/];
                    }
                });
            });
        };
        return AdvancedPermissionsService_1;
    }());
    __setFunctionName(_classThis, "AdvancedPermissionsService");
    (function () {
        var _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AdvancedPermissionsService = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AdvancedPermissionsService = _classThis;
}();
exports.AdvancedPermissionsService = AdvancedPermissionsService;
