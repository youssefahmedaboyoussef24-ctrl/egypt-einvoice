import { setupBulkImportHandlers } from './handlers/bulkImportHandlers';
import { setupBulkProcessingHandlers } from './handlers/bulkProcessingHandlers';

export function setupIpcHandlers() {
    setupBulkImportHandlers();
    setupBulkProcessingHandlers();
    // يمكن إضافة المزيد من معالجات IPC هنا
}

export default setupIpcHandlers;