import { ipcMain } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

ipcMain.handle('list-companies', async () => {
  try {
    const dbPath = path.join(__dirname, '../../databases');
    if (!fs.existsSync(dbPath)) return [];
    return fs.readdirSync(dbPath)
      .filter(file => file.endsWith('.db'))
      .map(file => file.replace('einvoice_', '').replace('.db', ''));
  } catch (error) {
    return [];
  }
});
