"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupIpcHandlers = setupIpcHandlers;
const axios_1 = __importDefault(require("axios"));
// Proxy API requests from renderer to backend express server
electron_1.ipcMain.handle('api', async (_event, args) => {
    try {
        const port = 5000; // Should match backend port
        const url = `http://localhost:${port}${args.route}`;
        const method = args.method || 'GET';
        const body = args.body;
        const config = {
            method,
            url,
            headers: { 'Content-Type': 'application/json' },
            data: body,
        };
        if (method === 'GET')
            delete config.data;
        const response = await (0, axios_1.default)(config);
        return response.data;
    }
    catch (error) {
        return { success: false, error: error?.message || 'API proxy error' };
    }
});
const electron_1 = require("electron");
const database_1 = require("./database");
const backup_1 = require("./backup");
require("../electron/services/ipc-switch-company");
function setupIpcHandlers() {
    // Handle database queries
    electron_1.ipcMain.handle('db-query', (_event, args) => {
        try {
            const dbService = database_1.DatabaseService.getInstance();
            const result = dbService.executeQuery(args.sql, args.params);
            return { success: true, data: result };
        }
        catch (error) {
            if (error instanceof Error) {
                return { success: false, error: error.message };
            }
            return { success: false, error: 'Unknown database error' };
        }
    });
    // Handle asynchronous messages
    // Handle backup operations
    electron_1.ipcMain.handle('create-backup', async () => {
        try {
            const backupService = backup_1.BackupService.getInstance();
            const backupPath = await backupService.createBackup();
            return { success: true, path: backupPath };
        }
        catch (error) {
            if (error instanceof Error) {
                return { success: false, error: error.message };
            }
            return { success: false, error: 'Unknown backup error' };
        }
    });
    electron_1.ipcMain.on('toMain', (_event, args) => {
        try {
            let response;
            switch (args.channel) {
                case 'get-app-path':
                    response = { path: electron_1.app.getPath('userData') };
                    break;
                default:
                    throw new Error(`Unknown channel: ${args.channel}`);
            }
            _event.reply('fromMain', { channel: args.channel, data: response });
        }
        catch (error) {
            if (error instanceof Error) {
                console.error(`Error handling IPC message on channel ${args.channel}:`, error.message);
                _event.reply('fromMain', {
                    channel: args.channel,
                    error: error.message
                });
            }
        }
    });
}
