import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'api', {
    send: (channel: string, data: any) => {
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
        ipcRenderer.send(channel, data);
      }
    },
    receive: (channel: string, func: (...args: any[]) => void) => {
      const validChannels = ['fromMain'];
      if (validChannels.includes(channel)) {
        // Strip event as it includes `sender` 
        ipcRenderer.on(channel, (_event, ...args) => func(...args));
      }
    },
    invokeMain: async (channel: string, data: any) => {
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
        return await ipcRenderer.invoke(channel, data);
      }
      return null;
    }
  }
);