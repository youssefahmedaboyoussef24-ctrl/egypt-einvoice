import axios from 'axios';
  // Proxy API requests from renderer to backend express server
  ipcMain.handle('api', async (_event, args: { route: string; method?: string; body?: any }) => {
    try {
      const port = 5000; // Should match backend port
      const url = `http://localhost:${port}${args.route}`;
      const method = args.method || 'GET';
      const body = args.body;
      const config: any = {
        method,
        url,
        headers: { 'Content-Type': 'application/json' },
        data: body,
      };
      if (method === 'GET') delete config.data;
      const response = await axios(config);
      return response.data;
    } catch (error: any) {
      return { success: false, error: error?.message || 'API proxy error' };
    }
  });
import { ipcMain, app } from 'electron';
import { DatabaseService } from './database';
import { BackupService } from './backup';
import '../electron/services/ipc-switch-company';

export function setupIpcHandlers(): void {
  // Handle database queries
  ipcMain.handle('db-query', (_event, args: { sql: string; params?: any[] }) => {
    try {
      const dbService = DatabaseService.getInstance();
      const result = dbService.executeQuery(args.sql, args.params);
      return { success: true, data: result };
    } catch (error) {
      if (error instanceof Error) {
        return { success: false, error: error.message };
      }
      return { success: false, error: 'Unknown database error' };
    }
  });

  // Handle asynchronous messages
  // Handle backup operations
  ipcMain.handle('create-backup', async () => {
    try {
      const backupService = BackupService.getInstance();
      const backupPath = await backupService.createBackup();
      return { success: true, path: backupPath };
    } catch (error) {
      if (error instanceof Error) {
        return { success: false, error: error.message };
      }
      return { success: false, error: 'Unknown backup error' };
    }
  });

  ipcMain.on('toMain', (_event, args: { channel: string }) => {
    try {
      let response;
      switch (args.channel) {
        case 'get-app-path':
          response = { path: app.getPath('userData') };
          break;
        default:
          throw new Error(`Unknown channel: ${args.channel}`);
      }
      
      _event.reply('fromMain', { channel: args.channel, data: response });
    } catch (error) {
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