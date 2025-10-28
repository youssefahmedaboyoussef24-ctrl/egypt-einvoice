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
var logger_1 = require("../../config/logger");
var inversify_1 = require("inversify");
var permissions_1 = require("./permissions");
var errorHelper_1 = require("../../utils/errorHelper");
var permissionUtils_1 = require("./permissionUtils");
var AdvancedPermissionsService = function () {
    var _classDecorators = [(0, inversify_1.injectable)()];
    var _classDescriptor;
    var _classExtraInitializers = [];
    var _classThis;
    var AdvancedPermissionsService = _classThis = /** @class */ (function () {
        function AdvancedPermissionsService_1(prismaClient, storage) {
            this.roles = new Map();
            this.userGroups = new Map();
            this.userPermissions = new Map();
            this.prismaClient = prismaClient;
            this.storage = storage;
            if (!AdvancedPermissionsService.instance) {
                AdvancedPermissionsService.setInstance(this);
            }
        }
        AdvancedPermissionsService_1.setInstance = function (instance) {
            AdvancedPermissionsService.instance = instance;
        };
        AdvancedPermissionsService_1.getInstance = function () {
            if (!AdvancedPermissionsService.instance) {
                throw new Error('AdvancedPermissionsService not initialized');
            }
            return AdvancedPermissionsService.instance;
        };
        AdvancedPermissionsService_1.prototype.getPermissionConstraint = function (roleId, permission) {
            return __awaiter(this, void 0, void 0, function () {
                var role, parsedPermissions, error_1, errorMsg;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            return [4 /*yield*/, this.prismaClient.role.findUnique({
                                    where: { id: roleId },
                                    select: {
                                        permissions: true
                                    }
                                })];
                        case 1:
                            role = _a.sent();
                            if (!role)
                                return [2 /*return*/, null];
                            parsedPermissions = JSON.parse(role.permissions);
                            return [2 /*return*/, parsedPermissions[permission] || null];
                        case 2:
                            error_1 = _a.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_1);
                            logger_1.default.error('Failed to parse role constraints', { roleId: roleId, error: errorMsg });
                            return [2 /*return*/, null];
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.initialize = function () {
            return __awaiter(this, void 0, void 0, function () {
                var error_2, errorMsg;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            return [4 /*yield*/, Promise.all([
                                    this.loadRoles(),
                                    this.loadUserGroups()
                                ])];
                        case 1:
                            _a.sent();
                            logger_1.default.info('Permission system initialized successfully');
                            return [3 /*break*/, 3];
                        case 2:
                            error_2 = _a.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_2);
                            logger_1.default.error('Failed to initialize permission system', { error: errorMsg });
                            throw error_2;
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.loadRoles = function () {
            return __awaiter(this, void 0, void 0, function () {
                var roles, _i, roles_1, role, parsedPermissions, errorMsg, error_3, errorMsg;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            return [4 /*yield*/, this.prismaClient.role.findMany({
                                    select: {
                                        id: true,
                                        name: true,
                                        description: true,
                                        permissions: true,
                                        createdAt: true,
                                        updatedAt: true
                                    }
                                })];
                        case 1:
                            roles = _a.sent();
                            this.roles.clear();
                            for (_i = 0, roles_1 = roles; _i < roles_1.length; _i++) {
                                role = roles_1[_i];
                                try {
                                    parsedPermissions = JSON.parse(role.permissions);
                                    this.roles.set(role.id, __assign(__assign({}, role), { parsedPermissions: parsedPermissions, createdAt: role.createdAt, updatedAt: role.updatedAt }));
                                }
                                catch (error) {
                                    errorMsg = (0, errorHelper_1.getErrorMessage)(error);
                                    logger_1.default.error('Failed to parse role permissions', { roleId: role.id, error: errorMsg });
                                }
                            }
                            return [3 /*break*/, 3];
                        case 2:
                            error_3 = _a.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_3);
                            logger_1.default.error('Failed to load roles', { error: errorMsg });
                            throw error_3;
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.loadUserPermissions = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var users, _i, users_1, user, permissions, error_4, errorMsg;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 6, , 7]);
                            // Clear existing permissions
                            this.userPermissions.clear();
                            return [4 /*yield*/, this.prismaClient.user.findMany({
                                    where: { isActive: true },
                                    select: { id: true }
                                })];
                        case 1:
                            users = _a.sent();
                            _i = 0, users_1 = users;
                            _a.label = 2;
                        case 2:
                            if (!(_i < users_1.length)) return [3 /*break*/, 5];
                            user = users_1[_i];
                            return [4 /*yield*/, this.loadPermissionsForUser(user.id)];
                        case 3:
                            permissions = _a.sent();
                            this.userPermissions.set(user.id.toString(), permissions);
                            _a.label = 4;
                        case 4:
                            _i++;
                            return [3 /*break*/, 2];
                        case 5: return [3 /*break*/, 7];
                        case 6:
                            error_4 = _a.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_4);
                            logger_1.default.error('Failed to load user permissions', { error: errorMsg });
                            throw error_4;
                        case 7: return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.validateConstraint = function (constraint, context) {
            // Base case: direct permission without constraints
            if (!constraint || constraint.type === 'direct')
                return true;
            // Group-based permission
            if (constraint.type === 'group') {
                // Additional group-specific validation could be added here
                return true;
            }
            // Check for specific constraints based on context
            if (constraint.resource && context.resource) {
                return constraint.resource === context.resource;
            }
            if (constraint.companyIds && context.companyId) {
                return constraint.companyIds.includes(context.companyId);
            }
            // If constraints are defined but context is missing required values, deny access
            if ((constraint.resource || constraint.companyIds) && !context.resource && !context.companyId) {
                return false;
            }
            // Default to allowing if no constraints matched
            return true;
            if ((constraint.resource || constraint.companyIds) && !context.resource && !context.companyId) {
                return false;
            }
            // Default allow if no specific constraints need to be checked
            return true;
        };
        AdvancedPermissionsService_1.prototype.loadUserGroups = function () {
            return __awaiter(this, void 0, void 0, function () {
                var groups, _i, groups_1, group, errorMsg, error_5, errorMsg;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 2, , 3]);
                            return [4 /*yield*/, this.prismaClient.userGroup.findMany({
                                    include: {
                                        roles: {
                                            select: {
                                                id: true,
                                                name: true,
                                                description: true,
                                                permissions: true,
                                                createdAt: true,
                                                updatedAt: true
                                            }
                                        }
                                    }
                                })];
                        case 1:
                            groups = _a.sent();
                            this.userGroups.clear();
                            for (_i = 0, groups_1 = groups; _i < groups_1.length; _i++) {
                                group = groups_1[_i];
                                try {
                                    this.userGroups.set(group.id, {
                                        id: group.id,
                                        name: group.name,
                                        description: group.description || null,
                                        roles: group.roles.map(function (role) { return (__assign(__assign({}, role), { parsedPermissions: permissionUtils_1.PermissionUtils.parsePermissions(role.permissions) })); }),
                                        createdAt: group.createdAt,
                                        updatedAt: group.updatedAt
                                    });
                                }
                                catch (error) {
                                    errorMsg = (0, errorHelper_1.getErrorMessage)(error);
                                    logger_1.default.error('Failed to process user group', { groupId: group.id, error: errorMsg });
                                }
                            }
                            return [3 /*break*/, 3];
                        case 2:
                            error_5 = _a.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_5);
                            logger_1.default.error('Failed to load user groups', { error: errorMsg });
                            throw error_5;
                        case 3: return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.loadPermissionsForUser = function (userId) {
            return __awaiter(this, void 0, void 0, function () {
                var user, permissionMap, _i, _a, role, rolePermissions, _b, rolePermissions_1, permission, constraint, existing, error_6, errorMsg, _c, _d, group, _e, _f, role, rolePermissions, _g, rolePermissions_2, permission, constraint, existing, error_7, errorMsg, error_8, errorMsg;
                return __generator(this, function (_h) {
                    switch (_h.label) {
                        case 0:
                            _h.trys.push([0, 22, , 23]);
                            return [4 /*yield*/, this.prismaClient.user.findUnique({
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
                            user = _h.sent();
                            if (!user) {
                                logger_1.default.warn('User not found while loading permissions', { userId: userId });
                                return [2 /*return*/, new Map()];
                            }
                            permissionMap = new Map();
                            // Add base permissions based on user role if applicable
                            if (user.role === 'USER' && permissions_1.Permission.USER) {
                                permissionMap.set(permissions_1.Permission.USER, { type: 'direct' });
                            }
                            _i = 0, _a = user.userRoles;
                            _h.label = 2;
                        case 2:
                            if (!(_i < _a.length)) return [3 /*break*/, 10];
                            role = _a[_i];
                            _h.label = 3;
                        case 3:
                            _h.trys.push([3, 8, , 9]);
                            rolePermissions = permissionUtils_1.PermissionUtils.parsePermissions(role.permissions);
                            _b = 0, rolePermissions_1 = rolePermissions;
                            _h.label = 4;
                        case 4:
                            if (!(_b < rolePermissions_1.length)) return [3 /*break*/, 7];
                            permission = rolePermissions_1[_b];
                            return [4 /*yield*/, this.getPermissionConstraint(role.id, permission)];
                        case 5:
                            constraint = _h.sent();
                            if (constraint) {
                                if (!permissionMap.has(permission)) {
                                    permissionMap.set(permission, __assign(__assign({}, constraint), { type: 'direct', source: { type: 'role', id: role.id } }));
                                }
                                else {
                                    existing = permissionMap.get(permission);
                                    permissionMap.set(permission, this.mergeConstraints(existing, __assign(__assign({}, constraint), { type: 'direct', source: { type: 'role', id: role.id } })));
                                }
                            }
                            _h.label = 6;
                        case 6:
                            _b++;
                            return [3 /*break*/, 4];
                        case 7: return [3 /*break*/, 9];
                        case 8:
                            error_6 = _h.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_6);
                            logger_1.default.error('Failed to process role permissions', { roleId: role.id, error: errorMsg });
                            return [3 /*break*/, 9];
                        case 9:
                            _i++;
                            return [3 /*break*/, 2];
                        case 10:
                            _c = 0, _d = user.userGroups;
                            _h.label = 11;
                        case 11:
                            if (!(_c < _d.length)) return [3 /*break*/, 21];
                            group = _d[_c];
                            _e = 0, _f = group.roles;
                            _h.label = 12;
                        case 12:
                            if (!(_e < _f.length)) return [3 /*break*/, 20];
                            role = _f[_e];
                            _h.label = 13;
                        case 13:
                            _h.trys.push([13, 18, , 19]);
                            rolePermissions = permissionUtils_1.PermissionUtils.parsePermissions(role.permissions);
                            _g = 0, rolePermissions_2 = rolePermissions;
                            _h.label = 14;
                        case 14:
                            if (!(_g < rolePermissions_2.length)) return [3 /*break*/, 17];
                            permission = rolePermissions_2[_g];
                            return [4 /*yield*/, this.getPermissionConstraint(role.id, permission)];
                        case 15:
                            constraint = _h.sent();
                            if (constraint) {
                                if (!permissionMap.has(permission)) {
                                    permissionMap.set(permission, __assign(__assign({}, constraint), { type: 'group', source: { type: 'group', id: group.id } }));
                                }
                                else {
                                    existing = permissionMap.get(permission);
                                    permissionMap.set(permission, this.mergeConstraints(existing, __assign(__assign({}, constraint), { type: 'group', source: { type: 'group', id: group.id } })));
                                }
                            }
                            _h.label = 16;
                        case 16:
                            _g++;
                            return [3 /*break*/, 14];
                        case 17: return [3 /*break*/, 19];
                        case 18:
                            error_7 = _h.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_7);
                            logger_1.default.error('Failed to process group role permissions', {
                                roleId: role.id,
                                groupId: group.id,
                                error: errorMsg
                            });
                            return [3 /*break*/, 19];
                        case 19:
                            _e++;
                            return [3 /*break*/, 12];
                        case 20:
                            _c++;
                            return [3 /*break*/, 11];
                        case 21: return [2 /*return*/, permissionMap];
                        case 22:
                            error_8 = _h.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_8);
                            logger_1.default.error('Failed to load permissions for user', { userId: userId, error: errorMsg });
                            throw error_8;
                        case 23: return [2 /*return*/];
                    }
                });
            });
        };
        AdvancedPermissionsService_1.prototype.mergeConstraints = function (a, b) {
            return {
                type: 'direct',
                resource: a.resource || b.resource,
                action: a.action || b.action,
                maxAmount: Math.max(a.maxAmount || 0, b.maxAmount || 0),
                companyIds: __spreadArray([], new Set(__spreadArray(__spreadArray([], (a.companyIds || []), true), (b.companyIds || []), true)), true),
                timeRestriction: a.timeRestriction || b.timeRestriction,
                condition: __assign(__assign({}, (a.condition || {})), (b.condition || {})),
                source: b.source // Prefer the newest source
            };
        };
        AdvancedPermissionsService_1.prototype.hasPermission = function (userId, permission, context) {
            return __awaiter(this, void 0, void 0, function () {
                var userPermissions, constraint, defaultContext, error_9, errorMsg;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _b.trys.push([0, 3, , 4]);
                            userPermissions = this.userPermissions.get(userId.toString());
                            if (!!userPermissions) return [3 /*break*/, 2];
                            return [4 /*yield*/, this.loadUserPermissions(userId)];
                        case 1:
                            _b.sent();
                            _b.label = 2;
                        case 2:
                            constraint = (_a = this.userPermissions.get(userId.toString())) === null || _a === void 0 ? void 0 : _a.get(permission);
                            if (!constraint) {
                                return [2 /*return*/, false];
                            }
                            defaultContext = { resource: '', companyId: undefined, userId: userId.toString() };
                            return [2 /*return*/, this.validateConstraint(constraint, context || defaultContext)];
                        case 3:
                            error_9 = _b.sent();
                            errorMsg = (0, errorHelper_1.getErrorMessage)(error_9);
                            logger_1.default.error('Error checking permission', { userId: userId, permission: permission, error: errorMsg });
                            return [2 /*return*/, false];
                        case 4: return [2 /*return*/];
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
    })();
    _classThis.instance = null;
    (function () {
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AdvancedPermissionsService = _classThis;
}();
exports.AdvancedPermissionsService = AdvancedPermissionsService;
