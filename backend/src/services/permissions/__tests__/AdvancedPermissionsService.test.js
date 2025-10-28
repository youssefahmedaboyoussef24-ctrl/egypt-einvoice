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
var jest_mock_extended_1 = require("jest-mock-extended");
var AdvancedPermissionsServiceV2_1 = require("../AdvancedPermissionsServiceV2");
var permissions_1 = require("../permissions");
var service;
var prisma;
beforeEach(function () {
    prisma = (0, jest_mock_extended_1.mockDeep)();
    service = new AdvancedPermissionsServiceV2_1.AdvancedPermissionsService(prisma);
});
describe('AdvancedPermissionsService', function () {
    describe('createRole', function () {
        var roleData = {
            name: 'TestRole',
            description: 'Test Role Description',
            permissions: [permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]
        };
        it('should create a new role successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockRole, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockRole = {
                            id: 1,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: JSON.stringify(roleData.permissions),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        };
                        prisma.role.create.mockResolvedValue(mockRole);
                        return [4 /*yield*/, service.createRole(roleData)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual({
                            id: 1,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: [permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE],
                            createdAt: expect.any(Date),
                            updatedAt: expect.any(Date)
                        });
                        expect(prisma.role.create).toHaveBeenCalledWith({
                            data: {
                                name: roleData.name,
                                description: roleData.description,
                                permissions: JSON.stringify(roleData.permissions)
                            }
                        });
                        return [2 /*return*/];
                }
            });
        }); });
        it('should throw error for duplicate role name', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.role.findFirst.mockResolvedValue({
                            id: 2,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: JSON.stringify(roleData.permissions),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        return [4 /*yield*/, expect(service.createRole(roleData)).rejects.toThrow()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('hasPermission', function () {
        var userId = 1;
        var permission = permissions_1.Permission.VIEW_INVOICE;
        it('should return true when user has permission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [{
                                    role: {
                                        permissions: JSON.stringify([permission])
                                    }
                                }]
                        });
                        return [4 /*yield*/, service.hasPermission(userId, permission)];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe(true);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return false when user does not have permission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [{
                                    role: {
                                        permissions: JSON.stringify([permissions_1.Permission.CREATE_INVOICE])
                                    }
                                }]
                        });
                        return [4 /*yield*/, service.hasPermission(userId, permission)];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe(false);
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('getUserPermissions', function () {
        var userId = 1;
        it('should return all user permissions without duplicates', function () { return __awaiter(void 0, void 0, void 0, function () {
            var permissions, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        permissions = [
                            permissions_1.Permission.VIEW_INVOICE,
                            permissions_1.Permission.CREATE_INVOICE,
                            permissions_1.Permission.VIEW_INVOICE // duplicate
                        ];
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [
                                {
                                    role: {
                                        permissions: JSON.stringify([permissions[0], permissions[1]])
                                    }
                                },
                                {
                                    role: {
                                        permissions: JSON.stringify([permissions[2]])
                                    }
                                }
                            ]
                        });
                        return [4 /*yield*/, service.getUserPermissions(userId)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual([permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]);
                        expect(result.length).toBe(2); // No duplicates
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
beforeEach(function () {
    prisma = (0, jest_mock_extended_1.mockDeep)();
    service = new AdvancedPermissionsServiceV2_1.AdvancedPermissionsService(prisma);
});
describe('AdvancedPermissionsService', function () {
    describe('createRole', function () {
        var roleData = {
            name: 'TestRole',
            description: 'Test Role Description',
            permissions: [permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]
        };
        it('should create a new role successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockRole, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockRole = {
                            id: 1,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: JSON.stringify(roleData.permissions),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        };
                        prisma.role.create.mockResolvedValue(mockRole);
                        return [4 /*yield*/, service.createRole(roleData)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual({
                            id: 1,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: [permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE],
                            createdAt: expect.any(Date),
                            updatedAt: expect.any(Date)
                        });
                        expect(prisma.role.create).toHaveBeenCalledWith({
                            data: {
                                name: roleData.name,
                                description: roleData.description,
                                permissions: JSON.stringify(roleData.permissions)
                            }
                        });
                        return [2 /*return*/];
                }
            });
        }); });
        it('should throw error for duplicate role name', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.role.findFirst.mockResolvedValue({
                            id: 2,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: JSON.stringify(roleData.permissions),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        return [4 /*yield*/, expect(service.createRole(roleData)).rejects.toThrow()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('hasPermission', function () {
        var userId = 1;
        var permission = permissions_1.Permission.VIEW_INVOICE;
        it('should return true when user has permission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [{
                                    role: {
                                        permissions: JSON.stringify([permission])
                                    }
                                }]
                        });
                        return [4 /*yield*/, service.hasPermission(userId, permission)];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe(true);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return false when user does not have permission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [{
                                    role: {
                                        permissions: JSON.stringify([permissions_1.Permission.CREATE_INVOICE])
                                    }
                                }]
                        });
                        return [4 /*yield*/, service.hasPermission(userId, permission)];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe(false);
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('getUserPermissions', function () {
        var userId = 1;
        it('should return all user permissions without duplicates', function () { return __awaiter(void 0, void 0, void 0, function () {
            var permissions, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        permissions = [
                            permissions_1.Permission.VIEW_INVOICE,
                            permissions_1.Permission.CREATE_INVOICE,
                            permissions_1.Permission.VIEW_INVOICE // duplicate
                        ];
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [
                                {
                                    role: {
                                        permissions: JSON.stringify([permissions[0], permissions[1]])
                                    }
                                },
                                {
                                    role: {
                                        permissions: JSON.stringify([permissions[2]])
                                    }
                                }
                            ]
                        });
                        return [4 /*yield*/, service.getUserPermissions(userId)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual([permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]);
                        expect(result.length).toBe(2); // No duplicates
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
beforeEach(function () {
    prisma = (0, jest_mock_extended_1.mockDeep)();
    service = new AdvancedPermissionsServiceV2_1.AdvancedPermissionsService(prisma);
});
describe('AdvancedPermissionsService', function () {
    describe('createRole', function () {
        var roleData = {
            name: 'TestRole',
            description: 'Test Role Description',
            permissions: [permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]
        };
        it('should create a new role successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var mockRole, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockRole = {
                            id: 1,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: JSON.stringify(roleData.permissions),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        };
                        prisma.role.create.mockResolvedValue(mockRole);
                        return [4 /*yield*/, service.createRole(roleData)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual({
                            id: 1,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: [permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE],
                            createdAt: expect.any(Date),
                            updatedAt: expect.any(Date)
                        });
                        expect(prisma.role.create).toHaveBeenCalledWith({
                            data: {
                                name: roleData.name,
                                description: roleData.description,
                                permissions: JSON.stringify(roleData.permissions)
                            }
                        });
                        return [2 /*return*/];
                }
            });
        }); });
        it('should throw error for duplicate role name', function () { return __awaiter(void 0, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.role.findFirst.mockResolvedValue({
                            id: 2,
                            name: roleData.name,
                            description: roleData.description,
                            permissions: JSON.stringify(roleData.permissions),
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                        return [4 /*yield*/, expect(service.createRole(roleData)).rejects.toThrow()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('hasPermission', function () {
        var userId = 1;
        var permission = permissions_1.Permission.VIEW_INVOICE;
        it('should return true when user has permission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [{
                                    role: {
                                        permissions: JSON.stringify([permission])
                                    }
                                }]
                        });
                        return [4 /*yield*/, service.hasPermission(userId, permission)];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe(true);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return false when user does not have permission', function () { return __awaiter(void 0, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [{
                                    role: {
                                        permissions: JSON.stringify([permissions_1.Permission.CREATE_INVOICE])
                                    }
                                }]
                        });
                        return [4 /*yield*/, service.hasPermission(userId, permission)];
                    case 1:
                        result = _a.sent();
                        expect(result).toBe(false);
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('getUserPermissions', function () {
        var userId = 1;
        it('should return all user permissions without duplicates', function () { return __awaiter(void 0, void 0, void 0, function () {
            var permissions, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        permissions = [
                            permissions_1.Permission.VIEW_INVOICE,
                            permissions_1.Permission.CREATE_INVOICE,
                            permissions_1.Permission.VIEW_INVOICE // duplicate
                        ];
                        prisma.user.findUnique.mockResolvedValue({
                            id: userId,
                            userRoles: [
                                {
                                    role: {
                                        permissions: JSON.stringify([permissions[0], permissions[1]])
                                    }
                                },
                                {
                                    role: {
                                        permissions: JSON.stringify([permissions[2]])
                                    }
                                }
                            ]
                        });
                        return [4 /*yield*/, service.getUserPermissions(userId)];
                    case 1:
                        result = _a.sent();
                        expect(result).toEqual([permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]);
                        expect(result.length).toBe(2); // No duplicates
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
var permission = permissions_1.Permission.VIEW_INVOICE;
it('should return true when user has permission', function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        prisma.user.findUnique.mockResolvedValue({
            id: 1,
            email: 'test@example.com',
            username: 'testuser',
            password: 'hashed',
            isActive: true,
            companyId: null,
            createdAt: new Date(),
            updatedAt: new Date(),
            role: 'USER'
        });
        return [2 /*return*/];
    });
}); });
describe('getUserPermissions', function () {
    var userId = 1;
    it('should return all user permissions without duplicates', function () { return __awaiter(void 0, void 0, void 0, function () {
        var permissions, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    permissions = [
                        permissions_1.Permission.VIEW_INVOICE,
                        permissions_1.Permission.CREATE_INVOICE,
                        permissions_1.Permission.VIEW_INVOICE // duplicate
                    ];
                    prisma.user.findUnique.mockResolvedValue({
                        id: 1,
                        email: 'test@example.com',
                        username: 'testuser',
                        password: 'hashed',
                        isActive: true,
                        companyId: null,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                        role: 'USER'
                    });
                    return [4 /*yield*/, service.getUserPermissions(userId)];
                case 1:
                    result = _a.sent();
                    expect(result).toEqual([permissions_1.Permission.VIEW_INVOICE, permissions_1.Permission.CREATE_INVOICE]);
                    expect(result.length).toBe(2); // No duplicates
                    return [2 /*return*/];
            }
        });
    }); });
});
