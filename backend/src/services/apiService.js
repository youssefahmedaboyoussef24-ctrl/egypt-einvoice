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
exports.APIService = void 0;
var apiEndpoints_1 = require("../config/apiEndpoints");
var apiDocumentation_1 = require("../config/apiDocumentation");
var securityService_1 = require("./securityService");
var validationService_1 = require("./validationService");
var dbManager_1 = require("../config/dbManager");
var logger_1 = require("../config/logger");
/**
 * خدمة لإدارة جميع طلبات API
 */
var APIService = /** @class */ (function () {
    function APIService() {
        this.securityService = securityService_1.SecurityService.getInstance();
    }
    APIService.getInstance = function () {
        if (!APIService.instance) {
            APIService.instance = new APIService();
        }
        return APIService.instance;
    };
    /**
     * الحصول على توثيق نقطة نهاية محددة
     */
    APIService.prototype.getEndpointDocumentation = function (endpointKey, subKey) {
        var _a;
        return (_a = apiDocumentation_1.API_DOCUMENTATION[endpointKey]) === null || _a === void 0 ? void 0 : _a[subKey];
    };
    /**
     * التحقق من صحة معاملات الطلب
     */
    APIService.prototype.validateRequestParameters = function (params, documentation) {
        if (!(documentation === null || documentation === void 0 ? void 0 : documentation.parameters))
            return;
        for (var _i = 0, _a = documentation.parameters; _i < _a.length; _i++) {
            var param = _a[_i];
            if (param.required && !(param.name in params)) {
                throw new Error("Missing required parameter: ".concat(param.name));
            }
        }
    };
    /**
     * التحقق من صحة بيانات الطلب
     */
    APIService.prototype.validateRequestBody = function (data, documentation, endpointKey, subKey) {
        if (!(documentation === null || documentation === void 0 ? void 0 : documentation.requestBody))
            return;
        if (documentation.requestBody.required && !data) {
            throw new Error('Request body is required');
        }
        // التحقق من صحة البيانات باستخدام ValidationService
        if (endpointKey === 'documents' && subKey === 'submit') {
            // التحقق من الفواتير
            var validationService = validationService_1.ValidationService.getInstance();
            var documents = Array.isArray(data.documents) ? data.documents : [data];
            for (var _i = 0, documents_1 = documents; _i < documents_1.length; _i++) {
                var doc = documents_1[_i];
                var _a = validationService.validate(doc, 'invoice'), isValid = _a.isValid, errors = _a.errors;
                if (!isValid) {
                    throw new Error("Document validation failed: ".concat(errors.join(', ')));
                }
            }
        }
    };
    /**
     * تنفيذ طلب API مع التعامل مع الأخطاء والمصادقة
     */
    APIService.prototype.executeRequest = function (endpointKey_1, subKey_1) {
        return __awaiter(this, arguments, void 0, function (endpointKey, subKey, params, data) {
            var endpoint, documentation, baseUrl, url_1, headers, token, axiosInstance, response, error_1, documentation, knownError, errorDetails, enhancedError;
            var _a;
            if (params === void 0) { params = {}; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 5, , 6]);
                        endpoint = this.findEndpoint(endpointKey, subKey);
                        documentation = this.getEndpointDocumentation(endpointKey, subKey);
                        if (!endpoint) {
                            throw new Error("Endpoint not found: ".concat(endpointKey, ".").concat(subKey));
                        }
                        // التحقق من صحة المعاملات والبيانات
                        this.validateRequestParameters(params, documentation);
                        this.validateRequestBody(data, documentation, endpointKey, subKey);
                        logger_1.default.debug('Executing API request', {
                            endpoint: "".concat(endpointKey, ".").concat(subKey),
                            description: documentation === null || documentation === void 0 ? void 0 : documentation.description,
                            params: params,
                            hasData: !!data
                        });
                        return [4 /*yield*/, this.getApiBaseUrl()];
                    case 1:
                        baseUrl = _b.sent();
                        url_1 = "".concat(baseUrl).concat(endpoint.path);
                        // استبدال المعاملات في المسار
                        if (params) {
                            Object.keys(params).forEach(function (key) {
                                url_1 = url_1.replace("{".concat(key, "}"), params[key]);
                            });
                        }
                        headers = {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                        };
                        if (!endpoint.requiresAuth) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.getValidToken()];
                    case 2:
                        token = _b.sent();
                        headers['Authorization'] = "Bearer ".concat(token);
                        _b.label = 3;
                    case 3:
                        axiosInstance = this.securityService.createSecureAxiosInstance();
                        return [4 /*yield*/, axiosInstance.request({
                                method: endpoint.method,
                                url: url_1,
                                headers: headers,
                                data: data
                            })];
                    case 4:
                        response = _b.sent();
                        return [2 /*return*/, response.data];
                    case 5:
                        error_1 = _b.sent();
                        documentation = this.getEndpointDocumentation(endpointKey, subKey);
                        knownError = (_a = documentation === null || documentation === void 0 ? void 0 : documentation.errors) === null || _a === void 0 ? void 0 : _a.find(function (e) {
                            return error_1.message.includes(e.code) || error_1.message.includes(e.message);
                        });
                        errorDetails = {
                            endpoint: "".concat(endpointKey, ".").concat(subKey),
                            error: error_1.message,
                            code: knownError === null || knownError === void 0 ? void 0 : knownError.code,
                            solution: knownError === null || knownError === void 0 ? void 0 : knownError.solution,
                            params: params,
                            hasData: !!data
                        };
                        logger_1.default.error('API request failed:', errorDetails);
                        enhancedError = new Error(knownError ?
                            "".concat(knownError.message, " - ").concat(knownError.description, "\n\u062D\u0644 \u0645\u0642\u062A\u0631\u062D: ").concat(knownError.solution) :
                            "\u062E\u0637\u0623 \u0641\u064A \u062A\u0646\u0641\u064A\u0630 \u0627\u0644\u0637\u0644\u0628: ".concat(error_1.message));
                        throw enhancedError;
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * العثور على تكوين نقطة النهاية
     */
    APIService.prototype.findEndpoint = function (endpointKey, subKey) {
        var category = apiEndpoints_1.API_ENDPOINTS[endpointKey];
        return category === null || category === void 0 ? void 0 : category[subKey];
    };
    /**
     * الحصول على عنوان API الأساسي
     */
    APIService.prototype.getApiBaseUrl = function () {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, settings;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 1:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('API settings not found');
                        }
                        return [2 /*return*/, settings.apiVersion === 'v1.0' ?
                                'https://api.invoicing.eta.gov.eg' :
                                'https://api.preprod.invoicing.eta.gov.eg'];
                }
            });
        });
    };
    /**
     * الحصول على رمز مصادقة صالح
     */
    APIService.prototype.getValidToken = function () {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, settings, now, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma = dbManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 1:
                        settings = _a.sent();
                        if (!settings) {
                            throw new Error('Authentication settings not found');
                        }
                        now = new Date();
                        if (settings.token && settings.tokenExpiry && new Date(settings.tokenExpiry) > now) {
                            return [2 /*return*/, settings.token];
                        }
                        return [4 /*yield*/, this.executeRequest('auth', 'token', {}, {
                                client_id: settings.clientId,
                                client_secret: settings.clientSecret,
                                grant_type: 'client_credentials'
                            })];
                    case 2:
                        response = _a.sent();
                        // حفظ الرمز الجديد
                        return [4 /*yield*/, prisma.settings.update({
                                where: { id: settings.id },
                                data: {
                                    token: response.access_token,
                                    tokenExpiry: new Date(Date.now() + response.expires_in * 1000)
                                }
                            })];
                    case 3:
                        // حفظ الرمز الجديد
                        _a.sent();
                        return [2 /*return*/, response.access_token];
                }
            });
        });
    };
    return APIService;
}());
exports.APIService = APIService;
