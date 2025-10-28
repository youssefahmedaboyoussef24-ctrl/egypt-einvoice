"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const dbManager_1 = __importDefault(require("../../backend/src/config/dbManager"));
// قناة تبديل الشركة النشطة
electron_1.ipcMain.handle('switch-company', async (_event, companyName) => {
    try {
        const result = await dbManager_1.default.getInstance().switchCompanyDB(companyName);
        return { success: result };
    }
    catch (error) {
        return { success: false, error: error?.message || 'Unknown error' };
    }
});
