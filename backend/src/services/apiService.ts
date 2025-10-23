import { API_ENDPOINTS, EndpointConfig } from '../config/apiEndpoints';
import { API_DOCUMENTATION, APIRequestMetadata } from '../config/apiDocumentation';
import { SecurityService } from './securityService';
import { ValidationService } from './validationService';
import DatabaseManager from '../config/dbManager';
import logger from '../config/logger';

/**
 * خدمة لإدارة جميع طلبات API
 */
export class APIService {
  private static instance: APIService;
  private readonly securityService: SecurityService;

  private constructor() {
    this.securityService = SecurityService.getInstance();
  }

  public static getInstance(): APIService {
    if (!APIService.instance) {
      APIService.instance = new APIService();
    }
    return APIService.instance;
  }

  /**
   * الحصول على توثيق نقطة نهاية محددة
   */
  public getEndpointDocumentation(endpointKey: string, subKey: string): APIRequestMetadata | undefined {
    return API_DOCUMENTATION[endpointKey]?.[subKey];
  }

  /**
   * التحقق من صحة معاملات الطلب
   */
  private validateRequestParameters(
    params: any,
    documentation: APIRequestMetadata | undefined
  ): void {
    if (!documentation?.parameters) return;

    for (const param of documentation.parameters) {
      if (param.required && !(param.name in params)) {
        throw new Error(`Missing required parameter: ${param.name}`);
      }
    }
  }

  /**
   * التحقق من صحة بيانات الطلب
   */
  private validateRequestBody(
    data: any,
    documentation: APIRequestMetadata | undefined,
    endpointKey: string,
    subKey: string
  ): void {
    if (!documentation?.requestBody) return;
    if (documentation.requestBody.required && !data) {
      throw new Error('Request body is required');
    }

    // التحقق من صحة البيانات باستخدام ValidationService
    if (endpointKey === 'documents' && subKey === 'submit') {
      // التحقق من الفواتير
      const validationService = ValidationService.getInstance();
      
      const documents = Array.isArray(data.documents) ? data.documents : [data];
      for (const doc of documents) {
        const { isValid, errors } = validationService.validate(doc, 'invoice');
        if (!isValid) {
          throw new Error(`Document validation failed: ${errors.join(', ')}`);
        }
      }
    }
  }

  /**
   * تنفيذ طلب API مع التعامل مع الأخطاء والمصادقة
   */
  public async executeRequest(
    endpointKey: string,
    subKey: string,
    params: any = {},
    data?: any
  ): Promise<any> {
    try {
      // العثور على تكوين نقطة النهاية وتوثيقها
      const endpoint = this.findEndpoint(endpointKey, subKey);
      const documentation = this.getEndpointDocumentation(endpointKey, subKey);
      
      if (!endpoint) {
        throw new Error(`Endpoint not found: ${endpointKey}.${subKey}`);
      }

      // التحقق من صحة المعاملات والبيانات
      this.validateRequestParameters(params, documentation);
      this.validateRequestBody(data, documentation, endpointKey, subKey);

      logger.debug('Executing API request', {
        endpoint: `${endpointKey}.${subKey}`,
        description: documentation?.description,
        params,
        hasData: !!data
      });

      // الحصول على عنوان API
      const baseUrl = await this.getApiBaseUrl();
      let url = `${baseUrl}${endpoint.path}`;

      // استبدال المعاملات في المسار
      if (params) {
        Object.keys(params).forEach(key => {
          url = url.replace(`{${key}}`, params[key]);
        });
      }

      // إعداد الترويسات
      const headers: Record<string, string> = {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      };

      // إضافة رمز المصادقة إذا كان مطلوباً
      if (endpoint.requiresAuth) {
        const token = await this.getValidToken();
        headers['Authorization'] = `Bearer ${token}`;
      }

      // تنفيذ الطلب
      const axiosInstance = this.securityService.createSecureAxiosInstance();
      const response = await axiosInstance.request({
        method: endpoint.method,
        url,
        headers,
        data
      });

      return response.data;
    } catch (error: any) {
      const documentation = this.getEndpointDocumentation(endpointKey, subKey);
      const knownError = documentation?.errors?.find(e => 
        error.message.includes(e.code) || error.message.includes(e.message)
      );

      const errorDetails = {
        endpoint: `${endpointKey}.${subKey}`,
        error: error.message,
        code: knownError?.code,
        solution: knownError?.solution,
        params,
        hasData: !!data
      };

      logger.error('API request failed:', errorDetails);

      // تحسين رسالة الخطأ للمستخدم
      const enhancedError = new Error(
        knownError ? 
          `${knownError.message} - ${knownError.description}\nحل مقترح: ${knownError.solution}` :
          `خطأ في تنفيذ الطلب: ${error.message}`
      );

      throw enhancedError;
    }
  }

  /**
   * العثور على تكوين نقطة النهاية
   */
  private findEndpoint(endpointKey: string, subKey: string): EndpointConfig | undefined {
    const category = (API_ENDPOINTS as any)[endpointKey];
    return category?.[subKey];
  }

  /**
   * الحصول على عنوان API الأساسي
   */
  private async getApiBaseUrl(): Promise<string> {
    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const settings = await prisma.settings.findFirst();
    
    if (!settings) {
      throw new Error('API settings not found');
    }

    return settings.apiVersion === 'v1.0' ?
      'https://api.invoicing.eta.gov.eg' :
      'https://api.preprod.invoicing.eta.gov.eg';
  }

  /**
   * الحصول على رمز مصادقة صالح
   */
  private async getValidToken(): Promise<string> {
    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const settings = await prisma.settings.findFirst();

    if (!settings) {
      throw new Error('Authentication settings not found');
    }

    // التحقق من صلاحية الرمز الحالي
    const now = new Date();
    if (settings.token && settings.tokenExpiry && new Date(settings.tokenExpiry) > now) {
      return settings.token;
    }

    // تجديد الرمز
    const response = await this.executeRequest('auth', 'token', {}, {
      client_id: settings.clientId,
      client_secret: settings.clientSecret,
      grant_type: 'client_credentials'
    });

    // حفظ الرمز الجديد
    await prisma.settings.update({
      where: { id: settings.id },
      data: {
        token: response.access_token,
        tokenExpiry: new Date(Date.now() + response.expires_in * 1000)
      }
    });

    return response.access_token;
  }
}