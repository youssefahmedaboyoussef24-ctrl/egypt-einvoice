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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.decrypt = exports.encrypt = exports.CryptoService = void 0;
var crypto = require("crypto");
// import logger from '../config/logger';
var CryptoService = /** @class */ (function () {
    function CryptoService() {
        this.algorithm = 'aes-256-gcm';
        this.keyLength = 32;
        this.tagLength = 16;
        this.ivLength = 12;
        this.masterKey = this.generateMasterKey();
    }
    CryptoService.getInstance = function () {
        if (!CryptoService.instance) {
            CryptoService.instance = new CryptoService();
        }
        return CryptoService.instance;
    };
    CryptoService.prototype.generateMasterKey = function () {
        return crypto.randomBytes(this.keyLength);
    };
    CryptoService.prototype.generateHash = function (data) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, crypto.createHash('sha256').update(data).digest('hex')];
            });
        });
    };
    CryptoService.prototype.encrypt = function (data, context) {
        if (context === void 0) { context = 'default'; }
        try {
            var iv = crypto.randomBytes(this.ivLength);
            var cipher = crypto.createCipheriv(this.algorithm, this.masterKey, iv, { authTagLength: this.tagLength });
            cipher.setAAD(Buffer.from(context));
            var encrypted = Buffer.concat([cipher.update(data, 'utf8'), cipher.final()]);
            var tag = cipher.getAuthTag();
            // logger.info('تم تشفير البيانات بنجاح', { context });
            return { encrypted: encrypted, iv: iv, tag: tag };
        }
        catch (error) {
            // logger.error('فشل في تشفير البيانات', { error, context });
            throw error;
        }
    };
    CryptoService.prototype.decrypt = function (encrypted, iv, tag, context) {
        if (context === void 0) { context = 'default'; }
        try {
            var decipher = crypto.createDecipheriv(this.algorithm, this.masterKey, iv, { authTagLength: this.tagLength });
            decipher.setAuthTag(tag);
            decipher.setAAD(Buffer.from(context));
            var decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
            // logger.info('تم فك تشفير البيانات بنجاح', { context });
            return decrypted.toString('utf8');
        }
        catch (error) {
            // logger.error('فشل في فك تشفير البيانات', { error, context });
            throw error;
        }
    };
    CryptoService.prototype.generateKey = function () {
        return crypto.randomBytes(this.keyLength);
    };
    return CryptoService;
}());
exports.CryptoService = CryptoService;
exports.encrypt = (_a = CryptoService.getInstance(), _a.encrypt), exports.decrypt = _a.decrypt;
