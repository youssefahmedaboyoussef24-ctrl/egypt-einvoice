
// Define a local Settings type or import from generated Prisma types if available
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
    createdAt: Date;
    updatedAt: Date;
}
import axios, { AxiosInstance } from 'axios';
import config from '../config';
import logger from '../config/logger';
import { DatabaseManager } from './databaseManager';

/**
 * Interface for invoice filter criteria
 * واجهة معايير فلترة الفواتير
 */
interface InvoiceFilterCriteria {
    startDate?: string;          // تاريخ البداية
    endDate?: string;           // تاريخ النهاية
    status?: string;            // حالة الفاتورة (مقبولة، مرفوضة، معلقة)
    documentType?: string;      // نوع المستند (فاتورة، إشعار دائن، إشعار مدين)
    issuerId?: string;         // الرقم الضريبي للمصدر
    receiverId?: string;       // الرقم الضريبي للمستلم
    documentNumber?: string;   // رقم الفاتورة
    page?: number;            // رقم الصفحة
    pageSize?: number;        // عدد النتائج في الصفحة
}

/**
 * ETA Service for handling communication with Egyptian Tax Authority
 * خدمة التواصل مع منظومة الضرائب المصرية
 */
export default class ETAService {
    protected static instance: ETAService | null = null;
    private secureAxios: AxiosInstance;

    protected constructor() {
        this.secureAxios = axios.create({
            baseURL: config.etaApiUrl,
            timeout: 30000,
        });
    }

    public static getInstance(): ETAService {
        if (!ETAService.instance) {
            ETAService.instance = new ETAService();
        }
        return ETAService.instance;
    }

    public async testConnection(): Promise<boolean> {
        try {
            const token = await this.getValidToken();
            await this.secureAxios.get('/health', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return true;
        } catch (error) {
            logger.error('Connection test failed:', error);
            return false;
        }
    }

    public async fetchInvoicesFromETA(filters: InvoiceFilterCriteria = {}): Promise<any> {
        try {
            // Validate date range if both dates are provided
            if (filters.startDate && filters.endDate) {
                const startDate = new Date(filters.startDate);
                const endDate = new Date(filters.endDate);
                if (endDate < startDate) {
                    throw new Error('End date cannot be before start date');
                }
            }

            const token = await this.getValidToken();
            const prisma = DatabaseManager.getInstance().getPrismaClient();
            const settings: Settings | null = await prisma.settings.findFirst();
            
            if (!settings) {
                throw new Error('ETA settings not found');
            }

            const apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.preprod.eta.gov.eg' : 'https://api.eta.gov.eg';
            const params = new URLSearchParams();

            // إضافة معايير الفلترة
            if (filters.startDate) params.append('dateFrom', filters.startDate);
            if (filters.endDate) params.append('dateTo', filters.endDate);
            if (filters.status) params.append('status', filters.status);
            if (filters.documentType) params.append('documentType', filters.documentType);
            if (filters.issuerId) params.append('issuerId', filters.issuerId);
            if (filters.receiverId) params.append('receiverId', filters.receiverId);
            if (filters.documentNumber) params.append('documentNumber', filters.documentNumber);
            
            // إضافة الترقيم الصفحي
            params.append('pageSize', String(filters.pageSize || 50));
            params.append('pageNumber', String(filters.page || 1));

            const url = `${apiUrl}/api/${settings.apiVersion}/documentsubmissions?${params.toString()}`;

            const response = await this.secureAxios.get(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // التحقق من نجاح الاستجابة وتنسيق البيانات
            if (response.data) {
                return {
                    documents: response.data.acceptedDocuments || response.data.documents || [],
                    metadata: {
                        totalCount: response.data.totalCount || 0,
                        pageSize: filters.pageSize || 50,
                        currentPage: filters.page || 1,
                        totalPages: Math.ceil((response.data.totalCount || 0) / (filters.pageSize || 50))
                    }
                };
            }

            return {
                documents: [],
                metadata: {
                    totalCount: 0,
                    pageSize: filters.pageSize || 50,
                    currentPage: filters.page || 1,
                    totalPages: 0
                }
            };

        } catch (error: any) {
            logger.error('Failed to fetch invoices from ETA:', error);
            if (error.response) {
                logger.error('ETA API Error:', {
                    status: error.response.status,
                    data: error.response.data
                });
            }
            throw new Error(`Failed to fetch invoices: ${error.message}`);
        }
    }

    private authenticationInProgress: boolean = false;
    private authenticationPromise: Promise<string> | null = null;
    private async authenticate(): Promise<string> {
        if (this.authenticationInProgress && this.authenticationPromise) {
            return this.authenticationPromise;
        }
        this.authenticationInProgress = true;
        this.authenticationPromise = (async () => {
            try {
                const prisma = DatabaseManager.getInstance().getPrismaClient();
                const settings: Settings | null = await prisma.settings.findFirst();
                if (!settings || !settings.clientId || !settings.clientSecret) {
                    throw new Error('ETA credentials are not set');
                }
                const isV09 = settings.apiVersion === 'v0.9';
                const apiUrl = isV09 ? 'https://api.preprod.eta.gov.eg/identity' : 'https://id.eta.gov.eg';
                const params = new URLSearchParams();
                params.append('client_id', settings.clientId);
                params.append('client_secret', settings.clientSecret);
                params.append('grant_type', 'client_credentials');
                if (isV09) {
                    params.append('scope', 'InvoicingAPI');
                }
                const response = await axios.post(
                    `${apiUrl}/connect/token`,
                    params,
                    {
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        }
                    }
                );
                if (!response.data || !response.data.access_token) {
                    throw new Error('Failed to authenticate with ETA');
                }
                const { access_token, expires_in } = response.data;
                const expiryDate = new Date(Date.now() + expires_in * 1000);
                await prisma.settings.update({
                    where: { id: settings.id },
                    data: {
                        token: access_token,
                        tokenExpiry: expiryDate
                    }
                });
                return access_token;
            } catch (error: any) {
                logger.error('Authentication failed:', error);
                throw new Error('Failed to authenticate with ETA');
            } finally {
                this.authenticationInProgress = false;
                this.authenticationPromise = null;
            }
        })();
        return this.authenticationPromise;
    }

    protected async getValidToken(): Promise<string> {
        const prisma = DatabaseManager.getInstance().getPrismaClient();
        const settings: Settings | null = await prisma.settings.findFirst();
        if (!settings || !settings.apiVersion) {
            throw new Error('ETA settings not found');
        }
        if (settings.apiVersion === 'v0.9') {
            return 'NO_TOKEN_REQUIRED_V0.9';
        }
        if (!settings.clientId || !settings.clientSecret) {
            throw new Error('ETA credentials are not set');
        }
        if (settings.token && settings.tokenExpiry) {
            const expiryDate = new Date(settings.tokenExpiry);
            if (expiryDate > new Date()) {
                return settings.token;
            }
        }
        return await this.authenticate();
    }

    public async submitDocument(document: any): Promise<any> {
        try {
            const token = await this.getValidToken();
            const prisma = DatabaseManager.getInstance().getPrismaClient();
            const settings: Settings | null = await prisma.settings.findFirst();
            
            if (!settings) {
                throw new Error('ETA settings not found');
            }

            const apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
            const response = await axios.post(
                `${apiUrl}/api/v1.0/documentsubmissions`,
                document,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data;
        } catch (error: any) {
            logger.error('Document submission failed:', error);
            throw new Error('Failed to submit document to ETA');
        }
    }

    public async getDocumentStatus(submissionId: string): Promise<any> {
        try {
            const token = await this.getValidToken();
            const prisma = DatabaseManager.getInstance().getPrismaClient();
            const settings: Settings | null = await prisma.settings.findFirst();
            
            if (!settings) {
                throw new Error('ETA settings not found');
            }

            const apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
            const response = await axios.get(
                `${apiUrl}/api/v1.0/documentsubmissions/${submissionId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error: any) {
            logger.error('Failed to get document status:', error);
            throw new Error('Failed to get document status from ETA');
        }
    }

    public async cancelDocument(submissionId: string, reason: string): Promise<any> {
        try {
            const token = await this.getValidToken();
            const prisma = DatabaseManager.getInstance().getPrismaClient();
            const settings: Settings | null = await prisma.settings.findFirst();
            
            if (!settings) {
                throw new Error('ETA settings not found');
            }

            const apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
            const response = await axios.post(
                `${apiUrl}/api/v1.0/documents/state/${submissionId}/cancel`,
                { reason },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data;
        } catch (error: any) {
            logger.error('Document cancellation failed:', error);
            throw new Error('Failed to cancel document in ETA');
        }
    }

    public async getInvoiceDetails(submissionId: string): Promise<any> {
        try {
            const token = await this.getValidToken();
            const prisma = DatabaseManager.getInstance().getPrismaClient();
            const settings: Settings | null = await prisma.settings.findFirst();
            
            if (!settings) {
                throw new Error('ETA settings not found');
            }

            const apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
            const response = await axios.get(
                `${apiUrl}/api/v1.0/documents/${submissionId}/details`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return response.data;
        } catch (error: any) {
            logger.error('Failed to fetch invoice details:', error);
            if (error.response) {
                logger.error('ETA API Error:', {
                    status: error.response.status,
                    data: error.response.data
                });
            }
            throw new Error(`Failed to fetch invoice details: ${error.message}`);
        }
    }

    public async downloadInvoicePDF(submissionId: string): Promise<Buffer> {
        try {
            const token = await this.getValidToken();
            const prisma = DatabaseManager.getInstance().getPrismaClient();
            const settings: Settings | null = await prisma.settings.findFirst();
            
            if (!settings) {
                throw new Error('ETA settings not found');
            }

            const apiUrl = settings.apiVersion === 'v0.9' ? 'https://api.eta.gov.eg' : 'https://api.eta.gov.eg';
            const response = await axios.get(
                `${apiUrl}/api/v1.0/documents/${submissionId}/pdf`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Accept': 'application/pdf'
                    },
                    responseType: 'arraybuffer'
                }
            );

            return Buffer.from(response.data);
        } catch (error: any) {
            logger.error('Failed to download invoice PDF:', error);
            if (error.response) {
                logger.error('ETA API Error:', {
                    status: error.response.status,
                    data: error.response.data
                });
            }
            throw new Error(`Failed to download invoice PDF: ${error.message}`);
        }
    }

    public async downloadMultipleInvoices(submissionIds: string[]): Promise<Buffer> {
        try {
            // استخدام Promise.all لتنزيل كل الفواتير بالتوازي
            const pdfPromises = submissionIds.map(id => this.downloadInvoicePDF(id));
            const pdfs = await Promise.all(pdfPromises);
            
            // إنشاء ملف ZIP
            const JSZip = require('jszip');
            const zip = new JSZip();
            
            // إضافة كل ملف PDF إلى الـ ZIP
            submissionIds.forEach((id, index) => {
                zip.file(`invoice_${id}.pdf`, pdfs[index]);
            });
            
            // إنشاء الملف المضغوط
            const zipBuffer = await zip.generateAsync({type: 'nodebuffer'});
            return zipBuffer;
        } catch (error: any) {
            logger.error('Failed to download multiple invoices:', error);
            throw new Error(`Failed to download multiple invoices: ${error.message}`);
        }
    }

    public async validateCompany(clientId: string, clientSecret: string): Promise<any> {
        try {
            const apiUrl = 'https://id.eta.gov.eg';
            const params = new URLSearchParams();
            params.append('client_id', clientId);
            params.append('client_secret', clientSecret);
            params.append('grant_type', 'client_credentials');

            const response = await axios.post(
                `${apiUrl}/connect/token`,
                params,
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            // جلب بيانات الشركة بعد نجاح المصادقة
            if (response.data.access_token) {
                const companyInfoResponse = await axios.get(
                    'https://api.eta.gov.eg/api/v1.0/companies/info',
                    {
                        headers: {
                            Authorization: `Bearer ${response.data.access_token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                return {
                    success: true,
                    token: response.data.access_token,
                    tokenExpiry: new Date(Date.now() + response.data.expires_in * 1000),
                    companyInfo: companyInfoResponse.data
                };
            }

            return {
                success: false,
                error: 'Invalid response from ETA'
            };
        } catch (error: any) {
            logger.error('Company validation failed:', error);
            if (error.response) {
                logger.error('ETA API Error:', {
                    status: error.response.status,
                    data: error.response.data
                });
            }
            return {
                success: false,
                error: error.message || 'Failed to validate company with ETA'
            };
        }
    }
}
