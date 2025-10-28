"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCompanyDatabases = listCompanyDatabases;
// وظيفة: جلب قائمة قواعد بيانات الشركات من مجلد البرنامج
var fs = require("fs");
var path = require("path");
function listCompanyDatabases() {
    var dbPath = path.join(__dirname, '../../../databases');
    if (!fs.existsSync(dbPath))
        return [];
    return fs.readdirSync(dbPath)
        .filter(function (file) { return file.endsWith('.db'); })
        .map(function (file) { return file.replace('einvoice_', '').replace('.db', ''); });
}
