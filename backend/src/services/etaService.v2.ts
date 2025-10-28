import axios, { AxiosInstance } from 'axios';
import config from '../config';
import logger from '../config/logger';
import { DatabaseManager } from './databaseManager';
import {
  ETADocument,
  DocumentSubmissionRequest,
  DocumentSubmissionResponse,
  DocumentStatusResponse,
  InvoiceFilterCriteria,
  PaginatedResponse,
  TokenResponse,
  ETACompanyInfo,
  DocumentCancelRequest,
  DocumentDetailsResponse,
} from '../types/eta.types';
import { ETAError, TokenError, ConfigurationError } from '../errors/AppError';

/**
 * Settings interface
 */
interface Settings {
  id: number;
  companyId: number;
  language: string | null;
  theme: string | null;
  currency: string | null;
  clientId: string | null;
  clientSecret: string | null;
  apiVersion: string | null;
  token: string | null;
  tokenExpiry: Date | null;
  lastSync: Date | null;
  syncedAt: Date | null;
  companyInfo: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * ETA Service for handling communication with Egyptian Tax Authority
 * خدمة التواصل مع منظومة الضرائب المصرية
 */
export default class ETAService {
  protected static instance: ETAService | null = null;
  private secureAxios: AxiosInstance;
  private authenticationInProgress: boolean = false;
  private authenticationPromise: Promise<string> | null = null;

  protected constructor() {
    this.secureAxios = axios.create({
      baseURL: config.etaApiUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  public static getInstance(): ETAService {
    if (!ETAService.instance) {
      ETAService.instance = new ETAService();
    }
    return ETAService.instance;
  }

  /**
   * Test connection to ETA API
   * اختبار الاتصال بمنظومة الضرائب
   */
  public async testConnection(): Promise<boolean> {
    try {
      const token = await this.getValidToken();
      await this.secureAxios.get('/health', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return true;
    } catch (error) {
      logger.error('Connection test failed:', error);
      return false;
    }
  }

  /**
   * Fetch invoices from ETA with filtering
   * جلب الفواتير من منظومة الضرائب مع الفلترة
   */
  public async fetchInvoicesFromETA(
    filters: InvoiceFilterCriteria = {}
  ): Promise<PaginatedResponse<DocumentStatusResponse>> {
    try {
      // Validate date range
      if (filters.startDate && filters.endDate) {
        const startDate = new Date(filters.startDate);
        const endDate = new Date(filters.endDate);
        if (endDate < startDate) {
          throw new ETAError(
            'End date cannot be before start date',
            'INVALID_DATE_RANGE',
            400
          );
        }
      }

      const token = await this.getValidToken();
      const settings = await this.getSettings();
      const apiUrl = this.getApiUrl(settings);

      const params = new URLSearchParams();
      if (filters.startDate) params.append('dateFrom', filters.startDate);
      if (filters.endDate) params.append('dateTo', filters.endDate);
      if (filters.status) params.append('status', filters.status);
      if (filters.documentType) params.append('documentType', filters.documentType);
      if (filters.issuerId) params.append('issuerId', filters.issuerId);
      if (filters.receiverId) params.append('receiverId', filters.receiverId);
      if (filters.documentNumber) params.append('documentNumber', filters.documentNumber);
      params.append('pageSize', String(filters.pageSize || 50));
      params.append('pageNumber', String(filters.page || 1));

      const url = `${apiUrl}/api/${settings.apiVersion}/documentsubmissions?${params.toString()}`;

      const response = await this.secureAxios.get<any>(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const documents: DocumentStatusResponse[] =
        response.data.acceptedDocuments || response.data.documents || [];

      return {
        data: documents,
        metadata: {
          totalCount: response.data.totalCount || 0,
          pageSize: filters.pageSize || 50,
          currentPage: filters.page || 1,
          totalPages: Math.ceil((response.data.totalCount || 0) / (filters.pageSize || 50)),
        },
      };
    } catch (error: any) {
      logger.error('Failed to fetch invoices from ETA:', error);
      throw new ETAError(
        'Failed to fetch invoices from ETA',
        'ETA_FETCH_ERROR',
        error.response?.status || 500,
        error,
        error.response?.data
      );
    }
  }

  /**
   * Submit document to ETA
   * إرسال مستند إلى منظومة الضرائب
   */
  public async submitDocument(document: ETADocument): Promise<DocumentSubmissionResponse> {
    try {
      const token = await this.getValidToken();
      const settings = await this.getSettings();
      const apiUrl = this.getApiUrl(settings);

      const request: DocumentSubmissionRequest = {
        documents: [document],
      };

      const response = await this.secureAxios.post<DocumentSubmissionResponse>(
        `${apiUrl}/api/v1.0/documentsubmissions`,
        request,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error('Document submission failed:', error);
      throw new ETAError(
        'Failed to submit document to ETA',
        'ETA_SUBMISSION_ERROR',
        error.response?.status || 500,
        error,
        error.response?.data
      );
    }
  }

  /**
   * Get document status
   * الحصول على حالة المستند
   */
  public async getDocumentStatus(submissionId: string): Promise<DocumentStatusResponse> {
    try {
      const token = await this.getValidToken();
      const settings = await this.getSettings();
      const apiUrl = this.getApiUrl(settings);

      const response = await this.secureAxios.get<DocumentStatusResponse>(
        `${apiUrl}/api/v1.0/documentsubmissions/${submissionId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error('Failed to get document status:', error);
      throw new ETAError(
        'Failed to get document status',
        'ETA_STATUS_ERROR',
        error.response?.status || 500,
        error
      );
    }
  }

  /**
   * Cancel document
   * إلغاء المستند
   */
  public async cancelDocument(
    submissionId: string,
    reason: string
  ): Promise<DocumentStatusResponse> {
    try {
      const token = await this.getValidToken();
      const settings = await this.getSettings();
      const apiUrl = this.getApiUrl(settings);

      const request: DocumentCancelRequest = {
        status: 'cancelled',
        reason,
      };

      const response = await this.secureAxios.post<DocumentStatusResponse>(
        `${apiUrl}/api/v1.0/documents/state/${submissionId}/cancel`,
        request,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error('Document cancellation failed:', error);
      throw new ETAError(
        'Failed to cancel document',
        'ETA_CANCEL_ERROR',
        error.response?.status || 500,
        error
      );
    }
  }

  /**
   * Get invoice details
   * الحصول على تفاصيل الفاتورة
   */
  public async getInvoiceDetails(submissionId: string): Promise<DocumentDetailsResponse> {
    try {
      const token = await this.getValidToken();
      const settings = await this.getSettings();
      const apiUrl = this.getApiUrl(settings);

      const response = await this.secureAxios.get<DocumentDetailsResponse>(
        `${apiUrl}/api/v1.0/documents/${submissionId}/details`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      logger.error('Failed to fetch invoice details:', error);
      throw new ETAError(
        'Failed to fetch invoice details',
        'ETA_DETAILS_ERROR',
        error.response?.status || 500,
        error
      );
    }
  }

  /**
   * Download invoice PDF
   * تحميل PDF الفاتورة
   */
  public async downloadInvoicePDF(submissionId: string): Promise<Buffer> {
    try {
      const token = await this.getValidToken();
      const settings = await this.getSettings();
      const apiUrl = this.getApiUrl(settings);

      const response = await this.secureAxios.get(
        `${apiUrl}/api/v1.0/documents/${submissionId}/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/pdf',
          },
          responseType: 'arraybuffer',
        }
      );

      return Buffer.from(response.data);
    } catch (error: any) {
      logger.error('Failed to download invoice PDF:', error);
      throw new ETAError(
        'Failed to download invoice PDF',
        'ETA_PDF_ERROR',
        error.response?.status || 500,
        error
      );
    }
  }

  /**
   * Download multiple invoices as ZIP
   * تحميل عدة فواتير كملف مضغوط
   */
  public async downloadMultipleInvoices(submissionIds: string[]): Promise<Buffer> {
    try {
      const JSZip = require('jszip');
      const zip = new JSZip();

      const pdfPromises = submissionIds.map((id) => this.downloadInvoicePDF(id));
      const pdfs = await Promise.all(pdfPromises);

      submissionIds.forEach((id, index) => {
        zip.file(`invoice_${id}.pdf`, pdfs[index]);
      });

      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
      return zipBuffer;
    } catch (error: any) {
      logger.error('Failed to download multiple invoices:', error);
      throw new ETAError(
        'Failed to download multiple invoices',
        'ETA_MULTI_PDF_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Validate company credentials
   * التحقق من بيانات اعتماد الشركة
   */
  public async validateCompany(
    clientId: string,
    clientSecret: string
  ): Promise<{ success: boolean; token?: string; tokenExpiry?: Date; companyInfo?: ETACompanyInfo; error?: string }> {
    try {
      const params = new URLSearchParams();
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      params.append('grant_type', 'client_credentials');

      const response = await axios.post<TokenResponse>(
        'https://id.eta.gov.eg/connect/token',
        params,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      if (response.data.access_token) {
        const companyInfoResponse = await axios.get<ETACompanyInfo>(
          'https://api.eta.gov.eg/api/v1.0/companies/info',
          {
            headers: {
              Authorization: `Bearer ${response.data.access_token}`,
            },
          }
        );

        return {
          success: true,
          token: response.data.access_token,
          tokenExpiry: new Date(Date.now() + response.data.expires_in * 1000),
          companyInfo: companyInfoResponse.data,
        };
      }

      return {
        success: false,
        error: 'Invalid response from ETA',
      };
    } catch (error: any) {
      logger.error('Company validation failed:', error);
      return {
        success: false,
        error: error.response?.data?.error_description || error.message || 'Validation failed',
      };
    }
  }

  /**
   * Authenticate with ETA and get access token
   * المصادقة مع منظومة الضرائب والحصول على رمز الوصول
   */
  private async authenticate(): Promise<string> {
    if (this.authenticationInProgress && this.authenticationPromise) {
      return this.authenticationPromise;
    }

    this.authenticationInProgress = true;
    this.authenticationPromise = this.performAuthentication();

    try {
      const token = await this.authenticationPromise;
      return token;
    } finally {
      this.authenticationInProgress = false;
      this.authenticationPromise = null;
    }
  }

  /**
   * Perform actual authentication
   * تنفيذ المصادقة الفعلية
   */
  private async performAuthentication(): Promise<string> {
    try {
      const settings = await this.getSettings();

      if (!settings.clientId || !settings.clientSecret) {
        throw new ConfigurationError('ETA credentials are not configured');
      }

      const isV09 = settings.apiVersion === 'v0.9';
      const apiUrl = isV09
        ? 'https://api.preprod.eta.gov.eg/identity'
        : 'https://id.eta.gov.eg';

      const params = new URLSearchParams();
      params.append('client_id', settings.clientId);
      params.append('client_secret', settings.clientSecret);
      params.append('grant_type', 'client_credentials');
      if (isV09) {
        params.append('scope', 'InvoicingAPI');
      }

      const response = await axios.post<TokenResponse>(`${apiUrl}/connect/token`, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      if (!response.data?.access_token) {
        throw new TokenError('Invalid token response from ETA');
      }

      const { access_token, expires_in } = response.data;
      const expiryDate = new Date(Date.now() + expires_in * 1000);

      // Save token to database
      const prisma = DatabaseManager.getInstance().getPrismaClient();
      await prisma.settings.update({
        where: { id: settings.id },
        data: {
          token: access_token,
          tokenExpiry: expiryDate,
        },
      });

      return access_token;
    } catch (error: any) {
      logger.error('Authentication failed:', error);
      throw new ETAError(
        'Failed to authenticate with ETA',
        'AUTH_ERROR',
        error.response?.status || 500,
        error
      );
    }
  }

  /**
   * Get valid access token (refresh if needed)
   * الحصول على رمز وصول صالح (تجديده إذا لزم الأمر)
   */
  private async getValidToken(): Promise<string> {
    const settings = await this.getSettings();

    if (settings.apiVersion === 'v0.9') {
      return 'NO_TOKEN_REQUIRED_V0.9';
    }

    if (settings.token && settings.tokenExpiry) {
      const expiryDate = new Date(settings.tokenExpiry);
      if (expiryDate > new Date()) {
        return settings.token;
      }
    }

    return await this.authenticate();
  }

  /**
   * Get settings from database
   * الحصول على الإعدادات من قاعدة البيانات
   */
  private async getSettings(): Promise<Settings> {
    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const settings = await prisma.settings.findFirst();

    if (!settings) {
      throw new ConfigurationError('ETA settings not found');
    }

    return settings;
  }

  /**
   * Get API URL based on version
   * الحصول على رابط API بناءً على الإصدار
   */
  private getApiUrl(settings: Settings): string {
    return settings.apiVersion === 'v0.9'
      ? 'https://api.preprod.eta.gov.eg'
      : 'https://api.eta.gov.eg';
  }
}
