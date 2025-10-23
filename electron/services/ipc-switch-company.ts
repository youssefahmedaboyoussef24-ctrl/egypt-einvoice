import { ipcMain } from 'electron';
import DatabaseManager from '../../backend/src/config/dbManager';

// قناة تبديل الشركة النشطة
ipcMain.handle('switch-company', async (_event, companyName: string) => {
  try {
    const result = await DatabaseManager.getInstance().switchCompanyDB(companyName);
    return { success: result };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Unknown error' };
  }
});
