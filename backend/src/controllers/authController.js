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
exports.login = exports.register = void 0;
var zod_1 = require("zod");
var bcrypt_1 = require("bcrypt");
var jsonwebtoken_1 = require("jsonwebtoken");
var dbManager_1 = require("../config/dbManager");
var env_1 = require("../config/env");
// Validation schemas
var registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    username: zod_1.z.string().min(3),
    password: zod_1.z.string().min(6),
    role: zod_1.z.enum(['ADMIN', 'USER']).default('USER')
});
var loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string()
});
/**
 * User registration controller
 * تحكم تسجيل المستخدم الجديد
 */
var register = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var data, prisma, existingUser, salt, hashedPassword, user, jwtPayload, jwtSecret, jwtOptions, token, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 5, , 6]);
                data = registerSchema.parse(req.body);
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.user.findFirst({
                        where: {
                            OR: [
                                { email: data.email },
                                { username: data.username }
                            ]
                        }
                    })];
            case 1:
                existingUser = _a.sent();
                if (existingUser) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'User already exists'
                        })];
                }
                return [4 /*yield*/, bcrypt_1.default.genSalt(10)];
            case 2:
                salt = _a.sent();
                return [4 /*yield*/, bcrypt_1.default.hash(data.password, salt)];
            case 3:
                hashedPassword = _a.sent();
                return [4 /*yield*/, prisma.user.create({
                        data: {
                            email: data.email,
                            username: data.username,
                            password: hashedPassword,
                            role: data.role
                        }
                    })];
            case 4:
                user = _a.sent();
                jwtPayload = { id: user.id, email: user.email, role: user.role };
                jwtSecret = String(env_1.default.JWT_SECRET);
                jwtOptions = {};
                if (env_1.default.JWT_EXPIRES_IN) {
                    jwtOptions.expiresIn = (!isNaN(Number(env_1.default.JWT_EXPIRES_IN)) ? Number(env_1.default.JWT_EXPIRES_IN) : env_1.default.JWT_EXPIRES_IN);
                }
                token = jsonwebtoken_1.default.sign(jwtPayload, jwtSecret, jwtOptions);
                return [2 /*return*/, res.status(201).json({
                        success: true,
                        message: 'User registered successfully',
                        data: {
                            id: user.id,
                            email: user.email,
                            username: user.username,
                            role: user.role,
                            token: token
                        }
                    })];
            case 5:
                error_1 = _a.sent();
                if (error_1 instanceof zod_1.z.ZodError) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'Validation error',
                            errors: error_1.errors
                        })];
                }
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Unknown error' })];
            case 6: return [2 /*return*/];
        }
    });
}); };
exports.register = register;
/**
 * User login controller
 * تحكم تسجيل دخول المستخدم
 */
var login = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var data, prisma, user, isPasswordValid, jwtPayload, jwtSecret, jwtOptions, token, error_2;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 3, , 4]);
                data = loginSchema.parse(req.body);
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.user.findUnique({
                        where: { email: data.email }
                    })];
            case 1:
                user = _a.sent();
                if (!user || !user.isActive) {
                    return [2 /*return*/, res.status(401).json({
                            success: false,
                            message: 'Invalid credentials or inactive account'
                        })];
                }
                return [4 /*yield*/, bcrypt_1.default.compare(data.password, user.password)];
            case 2:
                isPasswordValid = _a.sent();
                if (!isPasswordValid) {
                    return [2 /*return*/, res.status(401).json({
                            success: false,
                            message: 'Invalid credentials'
                        })];
                }
                jwtPayload = { id: user.id, email: user.email, role: user.role };
                jwtSecret = String(env_1.default.JWT_SECRET);
                jwtOptions = {};
                if (env_1.default.JWT_EXPIRES_IN) {
                    jwtOptions.expiresIn = (!isNaN(Number(env_1.default.JWT_EXPIRES_IN)) ? Number(env_1.default.JWT_EXPIRES_IN) : env_1.default.JWT_EXPIRES_IN);
                }
                token = jsonwebtoken_1.default.sign(jwtPayload, jwtSecret, jwtOptions);
                return [2 /*return*/, res.json({
                        success: true,
                        message: 'Login successful',
                        data: {
                            id: user.id,
                            email: user.email,
                            username: user.username,
                            role: user.role,
                            companyId: user.companyId,
                            token: token
                        }
                    })];
            case 3:
                error_2 = _a.sent();
                if (error_2 instanceof zod_1.z.ZodError) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'Validation error',
                            errors: error_2.errors
                        })];
                }
                return [2 /*return*/, res.status(500).json({ success: false, message: 'Unknown error' })];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.login = login;
