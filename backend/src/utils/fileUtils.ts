import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);

/**
 * File handling utilities
 * أدوات التعامل مع الملفات
 */
export class FileUtils {
  /**
   * Create directory if not exists
   * إنشاء المجلد إذا لم يكن موجوداً
   */
  static async ensureDir(dirPath: string): Promise<void> {
    try {
      await mkdir(dirPath, { recursive: true });
    } catch (error) {
      if ((error as any).code !== 'EEXIST') {
        throw error;
      }
    }
  }

  /**
   * Generate unique filename
   * توليد اسم فريد للملف
   */
  static generateUniqueFileName(originalName: string): string {
    const timestamp = Date.now();
    const hash = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(originalName);
    const safeName = path.basename(originalName, ext)
      .replace(/[^a-zA-Z0-9]/g, '-')
      .toLowerCase();
    
    return `${safeName}-${timestamp}-${hash}${ext}`;
  }

  /**
   * Get company archive path
   * الحصول على مسار أرشيف الشركة
   */
  static getCompanyArchivePath(companyName: string): string {
    return path.join(process.cwd(), 'archive', companyName.toLowerCase().replace(/\s+/g, '-'));
  }

  /**
   * Save file to company archive
   * حفظ الملف في أرشيف الشركة
   */
  static async saveToArchive(
    companyName: string,
    fileBuffer: Buffer,
    originalName: string,
    category: string = 'general'
  ): Promise<{ filename: string; path: string }> {
    const archivePath = this.getCompanyArchivePath(companyName);
    const categoryPath = path.join(archivePath, category);
    const uniqueFilename = this.generateUniqueFileName(originalName);
    const filePath = path.join(categoryPath, uniqueFilename);

    await this.ensureDir(categoryPath);
    await writeFile(filePath, fileBuffer);

    return {
      filename: uniqueFilename,
      path: filePath
    };
  }

  /**
   * Get file from archive
   * استرجاع الملف من الأرشيف
   */
  static async getFromArchive(filePath: string): Promise<Buffer> {
    try {
      return await readFile(filePath);
    } catch (error) {
      if ((error as any).code === 'ENOENT') {
        throw new Error('File not found in archive');
      }
      throw error;
    }
  }

  /**
   * Get mime type from filename
   * الحصول على نوع الملف من اسمه
   */
  static getMimeType(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes: { [key: string]: string } = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };

    return mimeTypes[ext] || 'application/octet-stream';
  }
}