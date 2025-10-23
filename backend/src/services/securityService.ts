import axios, { 
  AxiosInstance, 
  AxiosResponse, 
  AxiosError, 
  InternalAxiosRequestConfig,
  AxiosRequestConfig 
} from 'axios';
import { createHash } from 'crypto';
import logger from '../config/logger';
import { RateLimiter } from './rateLimiter';
import { CryptoService } from './cryptoService';

/**
 * SecurityService - Manages security aspects of ETA communication
 * خدمة الأمان - تدير جوانب الأمان في الاتصال مع منظومة الضرائب
 */
export class SecurityService {
  private static instance: SecurityService;
  private readonly maxRetries = 3;
  private readonly retryDelay = 1000; // 1 second
  private readonly requestTimeout = 30000; // 30 seconds
  private readonly rateLimiter: RateLimiter;
  private readonly cryptoService: CryptoService;

  private constructor() {
    this.rateLimiter = RateLimiter.getInstance();
    this.cryptoService = CryptoService.getInstance();
  }

  public static getInstance(): SecurityService {
    if (!SecurityService.instance) {
      SecurityService.instance = new SecurityService();
    }
    return SecurityService.instance;
  }

  /**
   * Create a secure Axios instance with all security measures
   * إنشاء نسخة Axios آمنة مع كافة إجراءات الأمان
   */
  public createSecureAxiosInstance(): AxiosInstance {
    const instance = axios.create({
      timeout: this.requestTimeout,
      headers: {
        'User-Agent': 'EgyptianEInvoice/1.0',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'ar-EG,en-US;q=0.9',
      },
      validateStatus: (status) => status >= 200 && status < 500, // Handle 4xx errors manually
    });

    // Add request interceptor for security headers
    instance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const secureConfig = await this.addSecurityHeaders(config);
        return secureConfig as InternalAxiosRequestConfig;
      },
      (error) => this.handleRequestError(error)
    );

    // Add response interceptor for security checks
    instance.interceptors.response.use(
      (response) => this.validateResponse(response),
      (error) => this.handleResponseError(error)
    );

    return instance;
  }

  /**
   * Add security headers to requests
   * إضافة ترويسات الأمان للطلبات
   */
  private async addSecurityHeaders(config: AxiosRequestConfig): Promise<AxiosRequestConfig> {
    // التحقق من معدل الطلبات
    const clientId = config.headers?.['X-Client-ID'] as string || 'default';
    if (!(await this.rateLimiter.checkRateLimit(clientId))) {
      throw new Error('Rate limit exceeded');
    }

    const timestamp = new Date().toISOString();
    const requestId = this.generateRequestId();

    config.headers = config.headers || {};
    config.headers['X-Request-ID'] = requestId;
    config.headers['X-Timestamp'] = timestamp;
    
    if (config.data) {
      // تشفير البيانات الحساسة
      if (this.containsSensitiveData(config.data)) {
        const { encryptedData, iv, tag } = this.cryptoService.encrypt(JSON.stringify(config.data));
        config.data = { encryptedData, iv, tag };
        config.headers['X-Encrypted'] = 'true';
      }

      const contentHash = this.calculateContentHash(config.data);
      config.headers['X-Content-Hash'] = contentHash;
      
      // إضافة توقيع رقمي
      const signature = this.cryptoService.sign(JSON.stringify(config.data));
      config.headers['X-Signature'] = signature;
    }

    return config;
  }

  /**
   * Validate response security
   * التحقق من أمان الاستجابة
   */
  private async validateResponse(response: any): Promise<any> {
    // التحقق من ترويسات الأمان
    if (!response.headers['x-request-id'] || !response.headers['x-timestamp']) {
      logger.warn('Missing security headers in response', {
        url: response.config.url,
        status: response.status
      });
    }

    // فك تشفير البيانات إذا كانت مشفرة
    if (response.headers['x-encrypted'] === 'true') {
      response = await this.decryptResponseData(response);
    }

    // التحقق من سلامة البيانات
    if (response.data && response.headers['x-content-hash']) {
      const calculatedHash = this.calculateContentHash(response.data);
      if (calculatedHash !== response.headers['x-content-hash']) {
        throw new Error('Response data integrity check failed');
      }
    }

    // التحقق من التوقيع الرقمي
    if (response.data && response.headers['x-signature']) {
      const isValid = this.cryptoService.verifySignature(
        JSON.stringify(response.data),
        response.headers['x-signature']
      );
      if (!isValid) {
        throw new Error('Response signature validation failed');
      }
    }

    // فحوصات إضافية للنقاط النهائية الخاصة
    if (response.config.url?.includes('/token')) {
      this.validateTokenResponse(response);
    }

    return response;
  }

  /**
   * Handle request errors with retry logic
   * معالجة أخطاء الطلبات مع منطق إعادة المحاولة
   */
  private async handleRequestError(error: any): Promise<any> {
    let retries = 0;
    const maxRetries = this.maxRetries;

    while (retries < maxRetries) {
      try {
        retries++;
        logger.info(`Retrying request (${retries}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * retries));
        return await axios(error.config);
      } catch (retryError) {
        if (retries === maxRetries) {
          throw retryError;
        }
      }
    }
  }

  /**
   * Handle response errors with detailed logging
   * معالجة أخطاء الاستجابة مع تسجيل تفصيلي
   */
  private async handleResponseError(error: any): Promise<any> {
    if (error.response) {
      logger.error('API Response Error', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
        url: error.config.url
      });

      // Handle specific error cases
      switch (error.response.status) {
        case 401:
          throw new Error('Authentication failed: Invalid credentials');
        case 403:
          throw new Error('Authorization failed: Insufficient permissions');
        case 429:
          throw new Error('Rate limit exceeded: Too many requests');
        default:
          throw new Error(`API Error: ${error.response.status}`);
      }
    }

    if (error.request) {
      logger.error('API Request Error', {
        request: error.request,
        config: error.config
      });
      throw new Error('Network Error: No response received');
    }

    throw error;
  }

  /**
   * Generate unique request ID
   * توليد معرف فريد للطلب
   */
  private generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Calculate content hash for integrity checking
   * حساب التجزئة للمحتوى للتحقق من السلامة
   */
  private calculateContentHash(data: any): string {
    const content = typeof data === 'string' ? data : JSON.stringify(data);
    return createHash('sha256').update(content).digest('hex');
  }

  /**
   * التحقق مما إذا كانت البيانات تحتوي على معلومات حساسة
   */
  private containsSensitiveData(data: any): boolean {
    const sensitiveKeys = [
      'password', 'token', 'key', 'secret', 'credentials',
      'card', 'ccv', 'pin', 'ssn', 'taxId'
    ];
    
    const jsonString = JSON.stringify(data).toLowerCase();
    return sensitiveKeys.some(key => jsonString.includes(key.toLowerCase()));
  }

  /**
   * فك تشفير البيانات المستلمة إذا كانت مشفرة
   */
  private async decryptResponseData(response: any): Promise<any> {
    if (response.headers['x-encrypted'] === 'true' && response.data) {
      const { encryptedData, iv, tag } = response.data;
      const decryptedData = this.cryptoService.decrypt(encryptedData, iv, tag);
      response.data = JSON.parse(decryptedData);
    }
    return response;
  }

  /**
   * Validate token response for additional security
   * التحقق من استجابة الرمز المميز لأمان إضافي
   */
  private validateTokenResponse(response: any): void {
    const required = ['access_token', 'expires_in'];
    for (const field of required) {
      if (!response.data[field]) {
        throw new Error(`Invalid token response: missing ${field}`);
      }
    }

    if (typeof response.data.expires_in !== 'number' || response.data.expires_in <= 0) {
      throw new Error('Invalid token response: invalid expires_in');
    }
  }
}