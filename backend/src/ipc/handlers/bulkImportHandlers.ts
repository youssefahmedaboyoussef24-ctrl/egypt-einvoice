import { ipcMain } from 'electron';
import BulkImportService from '../../services/bulkImportService';
import { BaseInvoice } from '../../types/invoices';

export function setupBulkImportHandlers() {
    ipcMain.handle('bulk-import-invoices', async (event, filePath: string) => {
        try {
            const importService = BulkImportService.getInstance();
            const invoices = await importService.parseExcelFile(filePath);
            const validationResult = await importService.validateInvoices(invoices);
            
            return {
                success: true,
                data: validationResult
            };
        } catch (error) {
            console.error('Error in bulk import:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'حدث خطأ أثناء استيراد الفواتير'
            };
        }
    });
}