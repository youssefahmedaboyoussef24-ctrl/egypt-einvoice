"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupIpcHandlers = setupIpcHandlers;
var bulkImportHandlers_1 = require("./handlers/bulkImportHandlers");
var bulkProcessingHandlers_1 = require("./handlers/bulkProcessingHandlers");
function setupIpcHandlers() {
    (0, bulkImportHandlers_1.setupBulkImportHandlers)();
    (0, bulkProcessingHandlers_1.setupBulkProcessingHandlers)();
    // يمكن إضافة المزيد من معالجات IPC هنا
}
exports.default = setupIpcHandlers;
