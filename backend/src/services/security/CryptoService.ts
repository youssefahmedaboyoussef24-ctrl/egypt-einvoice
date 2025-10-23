import * as crypto from 'crypto';
// import logger from '../config/logger';

export class CryptoService {
  private static instance: CryptoService;
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly tagLength = 16;
  private readonly ivLength = 12;
  private masterKey: Buffer;

  private constructor() {
    this.masterKey = this.generateMasterKey();
  }

  public static getInstance(): CryptoService {
    if (!CryptoService.instance) {
      CryptoService.instance = new CryptoService();
    }
    return CryptoService.instance;
  }

  private generateMasterKey(): Buffer {
    return crypto.randomBytes(this.keyLength);
  }

  public async generateHash(data: string): Promise<string> {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  public encrypt(data: string, context: string = 'default'): { encrypted: Buffer; iv: Buffer; tag: Buffer } {
    try {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.masterKey, iv, { authTagLength: this.tagLength });
      
    cipher.setAAD(Buffer.from(context));
      
    const encrypted = Buffer.concat([cipher.update(data, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
      
    // logger.info('تم تشفير البيانات بنجاح', { context });
    return { encrypted, iv, tag };
    } catch (error) {
    // logger.error('فشل في تشفير البيانات', { error, context });
      throw error;
    }
  }

  public decrypt(encrypted: Buffer, iv: Buffer, tag: Buffer, context: string = 'default'): string {
    try {
    const decipher = crypto.createDecipheriv(this.algorithm, this.masterKey, iv, { authTagLength: this.tagLength });
      
    decipher.setAuthTag(tag);
    decipher.setAAD(Buffer.from(context));
      
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      
    // logger.info('تم فك تشفير البيانات بنجاح', { context });
    return decrypted.toString('utf8');
    } catch (error) {
    // logger.error('فشل في فك تشفير البيانات', { error, context });
      throw error;
    }
  }

  public generateKey(): Buffer {
    return crypto.randomBytes(this.keyLength);
  }
}

export const { encrypt, decrypt } = CryptoService.getInstance();