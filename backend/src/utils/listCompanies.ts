// وظيفة: جلب قائمة قواعد بيانات الشركات من مجلد البرنامج
import * as fs from 'fs';
import * as path from 'path';

export function listCompanyDatabases(): string[] {
  const dbPath = path.join(__dirname, '../../../databases');
  if (!fs.existsSync(dbPath)) return [];
  return fs.readdirSync(dbPath)
    .filter(file => file.endsWith('.db'))
    .map(file => file.replace('einvoice_', '').replace('.db', ''));
}
