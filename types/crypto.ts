import { Buffer } from 'buffer';

export interface CryptoResult {
  encrypted: Buffer;
  iv: Buffer;
  tag: Buffer;
}

export interface CryptoService {
  encrypt(data: string, context?: string): CryptoResult;
  decrypt(encrypted: Buffer, iv: Buffer, tag: Buffer, context?: string): string;
  generateHash(data: string): Promise<string>;
  generateKey(): Buffer;
}