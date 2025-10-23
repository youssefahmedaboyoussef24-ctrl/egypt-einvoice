import { jest } from '@jest/globals';
import axios from 'axios';
import ETAService from '../../src/services/etaService';
import DatabaseManager from '../../src/config/dbManager';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock DatabaseManager and Prisma types
import { jest } from '@jest/globals';
import axios from 'axios';
import ETAService from '../../src/services/etaService';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock Logger
jest.mock('../../src/config/logger', () => ({
  error: jest.fn(),
  info: jest.fn(),
  debug: jest.fn()
}));

// Mock DatabaseManager
const mockDbManager = {
  getPrismaClient: jest.fn().mockReturnValue({
    settings: {
      findFirst: jest.fn()
    }
  })
};

jest.mock('../../src/config/dbManager', () => ({
  getInstance: jest.fn().mockReturnValue(mockDbManager)
}));



describe('ETAService', () => {
  let etaService: ETAService;
  
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    etaService = ETAService.getInstance();
  });

  describe('fetchInvoicesFromETA', () => {
    it('should fetch invoices successfully', async () => {
      // Mock settings
      const mockSettings = {
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      };
      
      (DatabaseManager.getInstance().getPrismaClient().settings.findFirst as jest.Mock)
        .mockResolvedValue(mockSettings);

      // Mock API response
      const mockApiResponse = {
        data: {
          documents: [
            {
              id: '123',
              status: 'Valid',
              issueDate: '2025-10-14'
            }
          ],
          totalCount: 1
        }
      };
      
      mockedAxios.get.mockResolvedValue(mockApiResponse);

      const result = await etaService.fetchInvoicesFromETA({
        startDate: '2025-10-01',
        endDate: '2025-10-14'
      });

      expect(result.documents).toHaveLength(1);
      expect(result.metadata.totalCount).toBe(1);
      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    });

    it('should handle errors gracefully', async () => {
      (DatabaseManager.getInstance().getPrismaClient().settings.findFirst as jest.Mock)
        .mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          token: 'test-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        });

      mockedAxios.get.mockRejectedValue(new Error('API Error'));

      await expect(etaService.fetchInvoicesFromETA({}))
        .rejects
        .toThrow('Failed to fetch invoices: API Error');
    });
  });

  describe('downloadInvoicePDF', () => {
    it('should download PDF successfully', async () => {
      // Mock settings
      const mockSettings = {
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      };
      
      (DatabaseManager.getInstance().getPrismaClient().settings.findFirst as jest.Mock)
        .mockResolvedValue(mockSettings);

      // Mock PDF response
      const mockPdfBuffer = Buffer.from('fake pdf content');
      mockedAxios.get.mockResolvedValue({ data: mockPdfBuffer });

      const result = await etaService.downloadInvoicePDF('123');

      expect(Buffer.isBuffer(result)).toBe(true);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('/documents/123/pdf'),
        expect.any(Object)
      );
    });
  });

  describe('downloadMultipleInvoices', () => {
    it('should download and zip multiple PDFs', async () => {
      // Mock settings
      const mockSettings = {
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      };
      
      (DatabaseManager.getInstance().getPrismaClient().settings.findFirst as jest.Mock)
        .mockResolvedValue(mockSettings);

      // Mock PDF responses
      const mockPdfBuffer = Buffer.from('fake pdf content');
      mockedAxios.get.mockResolvedValue({ data: mockPdfBuffer });

      const result = await etaService.downloadMultipleInvoices(['123', '456']);

      expect(Buffer.isBuffer(result)).toBe(true);
      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    });
  });

  describe('validateCompany', () => {
    it('should validate company credentials successfully', async () => {
      const mockAuthResponse = {
        data: {
          access_token: 'test-token',
          expires_in: 3600
        }
      };

      const mockCompanyInfo = {
        data: {
          name: 'Test Company',
          taxNumber: '123456789'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockAuthResponse);
      mockedAxios.get.mockResolvedValueOnce(mockCompanyInfo);

      const result = await etaService.validateCompany('client-id', 'client-secret');

      expect(result.success).toBe(true);
      expect(result.token).toBe('test-token');
      expect(result.companyInfo).toEqual(mockCompanyInfo.data);
    });

    it('should handle validation errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Invalid credentials'));

      const result = await etaService.validateCompany('invalid-id', 'invalid-secret');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });
  });
});