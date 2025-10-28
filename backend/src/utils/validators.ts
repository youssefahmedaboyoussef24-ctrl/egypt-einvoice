export const validateTaxpayerId = (id: string): boolean => {
    // التحقق من أن الرقم الضريبي 9 أرقام
    if (!/^\d{9}$/.test(id)) {
        return false;
    }

    // التحقق من رقم المحافظة (أول رقمين)
    const governorate = parseInt(id.substring(0, 2));
    if (governorate < 1 || governorate > 27) {
        return false;
    }

    // التحقق من نوع المسجل (الرقم الثالث)
    const type = parseInt(id.substring(2, 3));
    if (type < 1 || type > 9) {
        return false;
    }

    // التحقق من الرقم المسلسل (باقي الأرقام)
    const serial = parseInt(id.substring(3));
    if (serial < 1) {
        return false;
    }

    return true;
};