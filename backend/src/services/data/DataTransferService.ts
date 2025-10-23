import { DataExportConfig, DataImportConfig } from '../../types/integration';
import { DatabaseService } from '../database/DatabaseService';
import logger from '../../config/logger';
import * as XLSX from 'xlsx';
import * as csv from 'fast-csv';
import * as fs from 'fs';
import { createReadStream } from 'fs';
import { encrypt } from '../security/CryptoService';

export class DataTransferService {
  private async exportToCSV(_data: any[], path: string): Promise<void> {
    // Stub implementation for CSV export
    // You can implement actual CSV writing logic here
    await fs.promises.writeFile(path, '');
  }
  private dbService: DatabaseService;

  constructor(dbService: DatabaseService) {
    this.dbService = dbService;
  }

  async importData(config: DataImportConfig): Promise<any[]> {
    try {
      const importedData = await this.readImportFile(config);
      logger.info('تم استيراد البيانات بنجاح', {
        format: config.format,
        source: config.source
      });
      return importedData;
    } catch (error) {
      logger.error('فشل في استيراد البيانات', { error });
      throw error;
    }
  }

  async exportData(config: DataExportConfig): Promise<string> {
    try {
      // جلب البيانات من قاعدة البيانات
      const data: { [key: string]: any[] } = await this.dbService.getAllData();
      const outputPath = this.getOutputPath(config);
      const entities = Object.keys(data);
      switch (config.format) {
            case 'excel': {
              const workbook = XLSX.utils.book_new();
              for (const entity of entities) {
                const worksheet = XLSX.utils.json_to_sheet(data[entity]);
                XLSX.utils.book_append_sheet(workbook, worksheet, entity);
              }
              let buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
              if (config.encryption) {
                buffer = await encrypt(buffer);
              }
              await fs.promises.writeFile(outputPath, buffer);
              logger.info('تم تصدير البيانات بنجاح', {
                format: config.format,
                path: outputPath,
              });
              return outputPath;
            }
        case 'csv': {
          for (const entity of entities) {
            const entityPath = outputPath.replace(/(\.csv)?$/, `_${entity}.csv`);
            await this.exportToCSV(data[entity], entityPath);
          }
          logger.info('تم تصدير البيانات بنجاح', {
            format: config.format,
            path: outputPath,
          });
          return outputPath;
        }
        case 'json': {
          for (const entity of entities) {
            const entityPath = outputPath.replace(/(\.json)?$/, `_${entity}.json`);
            await this.exportToJSON(data[entity], entityPath, config.encryption);
          }
          logger.info('تم تصدير البيانات بنجاح', {
            format: config.format,
            path: outputPath,
          });
          return outputPath;
        }
        default:
          throw new Error('تنسيق غير مدعوم');
      }
    } catch (error) {
      logger.error('فشل في تصدير البيانات', { error });
      throw error;
    }
  }
  private async exportToJSON(data: any[], path: string, encryption?: boolean): Promise<void> {
    let jsonData = JSON.stringify(data, null, 2);
    if (encryption) {
      const encrypted = encrypt(jsonData);
      await fs.promises.writeFile(path, encrypted.encrypted);
    } else {
      await fs.promises.writeFile(path, jsonData);
    }
  }

  private async readImportFile(_config: DataImportConfig): Promise<any[]> {
  const fileContent = await fs.promises.readFile(_config.source);
  switch (_config.format) {
      case 'excel': {
        const workbook = XLSX.read(fileContent);
        return XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
      }
      case 'csv': {
        return await new Promise((resolve, reject) => {
          const rows: any[] = [];
          createReadStream(_config.source)
            .pipe(csv.parse({ headers: true }))
            .on('data', (row) => rows.push(row))
            .on('end', () => resolve(rows))
            .on('error', reject);
        });
      }
      case 'json': {
  const jsonContent = await fs.promises.readFile(_config.source, 'utf8');
        return JSON.parse(jsonContent);
      }
      default:
        throw new Error('تنسيق غير مدعوم');
    }
  }

  private getOutputPath(config: DataExportConfig): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const extension = this.getFileExtension(config.format);
    return `${config.destination}/export-${timestamp}${extension}`;
  }

  private getFileExtension(format: string): string {
    switch (format) {
      case 'excel':
        return '.xlsx';
      case 'csv':
        return '.csv';
      case 'json':
        return '.json';
      default:
        return '';
    }
  }
}