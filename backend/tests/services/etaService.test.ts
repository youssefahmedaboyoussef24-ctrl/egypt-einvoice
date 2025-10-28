import { jest } from '@jest/globals';
import axios, { AxiosResponse, AxiosStatic } from 'axios';
import { PrismaClient, Settings } from '@prisma/client';
import { mockDeep, DeepMockProxy } from 'jest-mock-extended';
import ETAService from '../../src/services/etaService';
import DatabaseManager from '../../src/config/dbManager';
import { ETAResponse, ETASettings, ETAAuthResponse, ETACompanyInfo } from '../../src/types/eta';

const mockedAxios = axios as jest.Mocked<AxiosStatic>;

// Mock axios
jest.mock('axios');

// Mock Logger
jest.mock('../../src/config/logger', () => ({
  error: jest.fn(),
  info: jest.fn(),
  debug: jest.fn()
}));

// Create mock settings
const mockSettings: ETASettings = {
  id: 1,
  companyId: 1,
  language: 'en',
  theme: 'light',
  currency: 'EGP',
  clientId: 'test-client-id',
  clientSecret: 'test-client-secret',
  apiVersion: 'v1.0',
  token: 'test-token',
  tokenExpiry: new Date(Date.now() + 3600000),
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSync: null,
  syncedAt: null
};

// Create mock Prisma client
const mockPrismaClient = mockDeep<PrismaClient>();
mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

// Mock DatabaseManager
const mockDbManager = {
  getPrismaClient: jest.fn().mockReturnValue(mockPrismaClient)
};

jest.mock('../../src/config/dbManager', () => ({
  getInstance: jest.fn().mockReturnValue(mockDbManager)
}));



describe('ETAService', () => {
  let etaService: ETAService;
  
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    etaService = mockDeep<ETAService>();
    jest.spyOn(ETAService, 'getInstance').mockReturnValue(etaService);
  });

  describe('fetchInvoicesFromETA', () => {
    it('should fetch invoices successfully', async () => {
      // Mock API response
      const mockApiResponse: ETAResponse = {
        status: 'success',
        validationResults: [],
        documents: [
          {
            id: '123',
            status: 'accepted'
          }
        ],
        totalCount: 1
      };
      
      // Mock axios response
      mockedAxios.get.mockResolvedValue({ data: mockApiResponse } as AxiosResponse);

      const result = await etaService.fetchInvoicesFromETA({
        startDate: '2025-10-01',
        endDate: '2025-10-14'
      });

      expect(result.documents).toHaveLength(1);
      expect(result.metadata.totalCount).toBe(1);
      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    });

    it('should handle errors gracefully', async () => {
      // Mock error response
      mockedAxios.get.mockRejectedValue(new Error('API Error'));

      await expect(etaService.fetchInvoicesFromETA({}))
        .rejects
        .toThrow('Failed to fetch invoices: API Error');
    });
  });

  describe('downloadInvoicePDF', () => {
    it('should download PDF successfully', async () => {
      // Mock PDF response
      const mockPdfBuffer = Buffer.from('fake pdf content');
      mockedAxios.get.mockResolvedValue({ data: mockPdfBuffer } as AxiosResponse);

      const result = await etaService.downloadInvoicePDF('123');

      expect(Buffer.isBuffer(result)).toBe(true);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/documents/123/pdf'),
        expect.any(Object)
      );
    });
  });

  describe('downloadMultipleInvoices', () => {
    it('should download and zip multiple PDFs', async () => {
      // Mock PDF responses
      const mockPdfBuffer = Buffer.from('fake pdf content');
      mockedAxios.get.mockResolvedValue({ data: mockPdfBuffer } as AxiosResponse);

      const result = await etaService.downloadMultipleInvoices(['123', '456']);

      expect(Buffer.isBuffer(result)).toBe(true);
      expect(axios.get).toHaveBeenCalledTimes(2);
    });
  });

  describe('validateCompany', () => {
    it('should validate company credentials successfully', async () => {
      // Mock auth response
      const mockAuthResponse: AxiosResponse = {
        data: {
          access_token: 'test-token',
          token_type: 'Bearer',
          expires_in: 3600
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };

      // Mock company info response
      const mockCompanyInfo: AxiosResponse = {
        data: {
          name: 'Test Company',
          taxId: '12345',
          address: 'Test Address'
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };

      // Setup mock responses
      mockedAxios.post.mockResolvedValueOnce(mockAuthResponse);
      mockedAxios.get.mockResolvedValueOnce(mockCompanyInfo);

      const result = await etaService.validateCompany('test-client-id', 'test-client-secret');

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