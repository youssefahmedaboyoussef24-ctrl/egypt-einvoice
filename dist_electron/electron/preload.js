"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
electron_1.contextBridge.exposeInMainWorld('api', {
    send: (channel, data) => {
        // whitelist channels
        const validChannels = [
            'toMain',
            'app-ready',
            'data-request',
            'auth-request',
            'file-operation',
            'theme:get',
            'theme:set',
            'theme:changed'
        ];
        if (validChannels.includes(channel)) {
            electron_1.ipcRenderer.send(channel, data);
        }
    },
    receive: (channel, func) => {
        const validChannels = ['fromMain'];
        if (validChannels.includes(channel)) {
            // Strip event as it includes `sender` 
            electron_1.ipcRenderer.on(channel, (_event, ...args) => func(...args));
        }
    },
    invokeMain: async (channel, data) => {
        // Allow 'api' channel for backend API proxy
        const validChannels = [
            'db-query',
            'get-user-data',
            'save-settings',
            'fetch-documents',
            'process-invoice',
            'validate-license',
            'create-backup',
            'switch-company',
            'api'
        ];
        if (validChannels.includes(channel)) {
            return await electron_1.ipcRenderer.invoke(channel, data);
        }
        return null;
    }
});
