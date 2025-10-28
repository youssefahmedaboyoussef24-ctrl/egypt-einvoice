import { ipcMain } from 'electron';
import BulkImportService from '../../services/bulkImportService';
import { DatabaseService } from '../../services/databaseService';
import { BaseInvoice } from '../../types/invoices';

export function setupBulkProcessingHandlers() {
    ipcMain.handle('process-bulk-invoices', async (event, { filePath, companyId }: { filePath: string, companyId: number }) => {
        try {
            const importService = BulkImportService.getInstance();
            const dbService = DatabaseService.getInstance();
            
            // Parse invoices from Excel file
            const invoices = await importService.parseExcelFile(filePath);
            const { valid, errors } = await importService.validateInvoices(invoices);
            
            if (valid.length === 0) {
                return {
                    success: false,
                    error: 'لم يتم العثور على فواتير صالحة للمعالجة'
                };
            }

            // Save valid invoices to database
            const savedInvoices = await Promise.all(
                valid.map(invoice => dbService.insertInvoice(invoice, companyId))
            );

            return {
                success: true,
                data: {
                    savedCount: savedInvoices.length,
                    errorCount: errors.length
                }
            };
        } catch (error) {
            console.error('Error in bulk processing:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'حدث خطأ أثناء معالجة الفواتير'
            };
        }
    });
}