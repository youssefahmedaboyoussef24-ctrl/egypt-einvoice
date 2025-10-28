"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateRequest = void 0;
var jsonwebtoken_1 = require("jsonwebtoken");
var authenticateRequest = function (authConfig) {
    return function (req, res, next) {
        try {
            var authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(401).json({
                    status: 'error',
                    message: 'لم يتم توفير رمز المصادقة',
                });
            }
            switch (authConfig.type) {
                case 'jwt':
                    return handleJWTAuth(authHeader, authConfig.secret, req, res, next);
                case 'apiKey':
                    return handleApiKeyAuth(authHeader, authConfig.secret, req, res, next);
                default:
                    return res.status(500).json({
                        status: 'error',
                        message: 'نوع المصادقة غير مدعوم',
                    });
            }
        }
        catch (error) {
            var errorMsg = error instanceof Error ? error.message : 'خطأ في المصادقة';
            return res.status(401).json({
                status: 'error',
                message: 'خطأ في المصادقة',
                error: errorMsg
            });
        }
    };
};
exports.authenticateRequest = authenticateRequest;
var handleJWTAuth = function (authHeader, secret, req, res, next) {
    var token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({
            status: 'error',
            message: 'لم يتم توفير رمز JWT',
        });
    }
    try {
        var decoded = jsonwebtoken_1.default.verify(token, secret);
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            companyId: decoded.companyId
        };
        next();
    }
    catch (error) {
        var errorMsg = error instanceof Error ? error.message : 'رمز JWT غير صالح';
        return res.status(401).json({
            status: 'error',
            message: 'رمز JWT غير صالح',
            error: errorMsg,
        });
    }
};
var handleApiKeyAuth = function (authHeader, secret, req, res, next) {
    var apiKey = authHeader.split(' ')[1];
    if (!apiKey) {
        return res.status(401).json({
            status: 'error',
            message: 'لم يتم توفير مفتاح API',
        });
    }
    if (apiKey !== secret) {
        return res.status(401).json({
            status: 'error',
            message: 'مفتاح API غير صالح',
        });
    }
    next();
};
