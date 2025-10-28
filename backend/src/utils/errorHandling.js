"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotFoundError = exports.AuthorizationError = exports.ValidationError = exports.BusinessError = void 0;
exports.handleApiError = handleApiError;
exports.sendErrorResponse = sendErrorResponse;
exports.validateRequiredFields = validateRequiredFields;
exports.isAxiosError = isAxiosError;
var logger_1 = require("../config/logger");
function handleApiError(error, defaultMessage) {
    var _a, _b;
    if (defaultMessage === void 0) { defaultMessage = 'An unexpected error occurred'; }
    var response = {
        status: 500,
        message: defaultMessage
    };
    if (error instanceof Error) {
        response.message = error.message;
        response.details = error.stack;
    }
    else if (typeof error === 'object' && error !== null) {
        var err = error;
        if (err.response) {
            response.status = err.response.status || 500;
            if ((_a = err.response.data) === null || _a === void 0 ? void 0 : _a.error) {
                response.message = err.response.data.error;
            }
            else if ((_b = err.response.data) === null || _b === void 0 ? void 0 : _b.message) {
                response.message = err.response.data.message;
            }
            response.details = err.response.data;
        }
        else if (err.message) {
            response.message = err.message;
        }
    }
    // Log the error with full context
    logger_1.default.error(response.message, {
        status: response.status,
        details: response.details,
        originalError: error
    });
    return response;
}
function sendErrorResponse(res, error, defaultMessage) {
    if (defaultMessage === void 0) { defaultMessage = 'An unexpected error occurred'; }
    var errorResponse = handleApiError(error, defaultMessage);
    res.status(errorResponse.status).json(__assign({ success: false, message: errorResponse.message }, (process.env.NODE_ENV === 'development' && { details: errorResponse.details })));
}
function validateRequiredFields(data, requiredFields) {
    var missingFields = [];
    for (var _i = 0, requiredFields_1 = requiredFields; _i < requiredFields_1.length; _i++) {
        var field = requiredFields_1[_i];
        var value = data[field];
        if (value === undefined || value === null || value === '') {
            missingFields.push(String(field));
        }
    }
    return missingFields;
}
function isAxiosError(error) {
    return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}
var BusinessError = /** @class */ (function (_super) {
    __extends(BusinessError, _super);
    function BusinessError(message, code, status) {
        if (status === void 0) { status = 400; }
        var _this = _super.call(this, message) || this;
        _this.code = code;
        _this.status = status;
        _this.name = 'BusinessError';
        return _this;
    }
    return BusinessError;
}(Error));
exports.BusinessError = BusinessError;
var ValidationError = /** @class */ (function (_super) {
    __extends(ValidationError, _super);
    function ValidationError(message, fields) {
        var _this = _super.call(this, message, 'VALIDATION_ERROR', 400) || this;
        _this.fields = fields;
        _this.name = 'ValidationError';
        return _this;
    }
    return ValidationError;
}(BusinessError));
exports.ValidationError = ValidationError;
var AuthorizationError = /** @class */ (function (_super) {
    __extends(AuthorizationError, _super);
    function AuthorizationError(message) {
        if (message === void 0) { message = 'غير مصرح بالوصول'; }
        var _this = _super.call(this, message, 'UNAUTHORIZED', 401) || this;
        _this.name = 'AuthorizationError';
        return _this;
    }
    return AuthorizationError;
}(BusinessError));
exports.AuthorizationError = AuthorizationError;
var NotFoundError = /** @class */ (function (_super) {
    __extends(NotFoundError, _super);
    function NotFoundError(resource) {
        var _this = _super.call(this, "".concat(resource, " \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F"), 'NOT_FOUND', 404) || this;
        _this.name = 'NotFoundError';
        return _this;
    }
    return NotFoundError;
}(BusinessError));
exports.NotFoundError = NotFoundError;
