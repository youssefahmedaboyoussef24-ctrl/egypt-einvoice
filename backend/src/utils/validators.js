"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateTaxpayerId = void 0;
var validateTaxpayerId = function (id) {
    // التحقق من أن الرقم الضريبي 9 أرقام
    if (!/^\d{9}$/.test(id)) {
        return false;
    }
    // التحقق من رقم المحافظة (أول رقمين)
    var governorate = parseInt(id.substring(0, 2));
    if (governorate < 1 || governorate > 27) {
        return false;
    }
    // التحقق من نوع المسجل (الرقم الثالث)
    var type = parseInt(id.substring(2, 3));
    if (type < 1 || type > 9) {
        return false;
    }
    // التحقق من الرقم المسلسل (باقي الأرقام)
    var serial = parseInt(id.substring(3));
    if (serial < 1) {
        return false;
    }
    return true;
};
exports.validateTaxpayerId = validateTaxpayerId;
