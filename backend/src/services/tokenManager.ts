import axios from 'axios';
import { PrismaClient } from '@prisma/client';

// Define a local Settings type or import from generated Prisma types if available
interface Settings {
  id: number;
  apiVersion?: string | null;
  clientId?: string | null;
  clientSecret?: string | null;
  token?: string | null;
  tokenExpiry?: Date | null;
  lastSync?: Date | null;
  syncedAt?: Date | null;
  language?: string | null;
  theme?: string | null;
  currency?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}
import logger from '../config/logger';

interface TokenInfo {
  token: string;
  expiresAt: Date;
  refreshToken?: string;
}

export class TokenManager {
  private static instance: TokenManager;
  private tokenCache: Map<string, TokenInfo>;
  private refreshPromises: Map<string, Promise<string>>;
  private readonly REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes in milliseconds

  private constructor() {
    this.tokenCache = new Map();
    this.refreshPromises = new Map();
  }

  public static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
  }
    return TokenManager.instance;
  }

  /**
   * Get a valid token, refreshing if necessary
   * الحصول على رمز صالح، مع التجديد إذا لزم الأمر
   */
  public async getValidToken(prisma: PrismaClient): Promise<string | null> {
    const settings = await prisma.settings.findFirst();
    if (!settings || settings.apiVersion !== 'v1.0') {
      return null;
    }

    const currentToken = settings.clientId ? this.tokenCache.get(settings.clientId) : undefined;
    if (currentToken && this.isTokenValid(currentToken)) {
      return currentToken.token;
    }

    // Check if a refresh is already in progress
    const existingRefresh = settings.clientId ? this.refreshPromises.get(settings.clientId) : undefined;
    if (existingRefresh) {
      return await existingRefresh;
    }

    const refreshPromise = this.refreshToken(settings, prisma);
    if (settings.clientId) {
      this.refreshPromises.set(settings.clientId, refreshPromise);
    }

    try {
      const newToken = await refreshPromise;
      return newToken;
    } finally {
      if (settings.clientId) {
        this.refreshPromises.delete(settings.clientId);
      }
    }
  }

  /**
   * Check if a token needs refresh
   * التحقق مما إذا كان الرمز يحتاج إلى تجديد
   */
  private isTokenValid(tokenInfo: TokenInfo): boolean {
    const now = new Date();
    return tokenInfo.expiresAt.getTime() - now.getTime() > this.REFRESH_THRESHOLD;
  }

  /**
   * Refresh the token
   * تجديد الرمز المميز
   */
  private async refreshToken(settings: Settings, prisma: PrismaClient): Promise<string> {
    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'client_credentials');
      if (settings.clientId) {
        params.append('client_id', settings.clientId);
      }
      if (settings.clientSecret) {
        params.append('client_secret', settings.clientSecret);
      }

      const response = await axios.post(
        'https://api.invoicing.eta.gov.eg/api/v1/token',
        params,
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          validateStatus: (status) => status === 200
        }
      );

      const { access_token, expires_in } = response.data;
      const expiresAt = new Date(Date.now() + expires_in * 1000);

      // Update cache
      if (settings.clientId) {
        this.tokenCache.set(settings.clientId, {
          token: access_token,
          expiresAt,
        });
      }

      // Update database
      await prisma.settings.update({
        where: { id: settings.id },
        data: {
          token: access_token,
          tokenExpiry: expiresAt
        }
      });

      logger.info('Token refreshed successfully', { clientId: settings.clientId });
      return access_token;
    } catch (error: any) {
      logger.error('Failed to refresh token', {
        error: error.message,
        clientId: settings.clientId
      });
      throw new Error('Failed to refresh token: ' + error.message);
    }
  }

  /**
   * Clear token cache for a specific client
   * مسح ذاكرة التخزين المؤقت للرمز لعميل محدد
   */
  public clearCache(clientId: string): void {
    this.tokenCache.delete(clientId);
    this.refreshPromises.delete(clientId);
  }

  /**
   * Clear all token caches
   * مسح جميع ذاكرات التخزين المؤقت للرموز
   */
  public clearAllCaches(): void {
    this.tokenCache.clear();
    this.refreshPromises.clear();
  }
}