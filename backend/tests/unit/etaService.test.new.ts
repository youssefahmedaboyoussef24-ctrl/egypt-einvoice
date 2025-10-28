import { jest } from '@jest/globals';
import { PrismaClient, Settings } from '@prisma/client';
import type { ETAInvoiceRequest, ETAResponse } from '../../src/types/eta';
import axios, { AxiosResponse } from 'axios';
import DatabaseManager from '../../src/config/dbManager';
import { DeepMockProxy, mockDeep } from 'jest-mock-extended';
import { TestableETAService } from '../mocks/mockEtaService';
import { ETAService } from '../../src/services/etaService';

// Mock axios with proper typing
const mockAxios = jest.mocked(axios) as jest.Mocked<typeof axios>;
jest.mock('axios', () => mockAxios);

// Mock other dependencies
jest.mock('../../src/config/logger');
jest.mock('../../src/config/dbManager');

describe('ETAService', () => {
  let etaService: TestableETAService;
  let mockPrismaClient: DeepMockProxy<PrismaClient>;
  let mockDbManager: jest.Mocked<typeof DatabaseManager>;
  
  // Create complete settings mock
  const mockSettings = {
    ...mockData,
    companyInfo: JSON.stringify({}),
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
    lastSync: new Date(),
    syncedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Helper function to create settings object
  const createMockSettings = (overrides: Partial<Settings> = {}): Settings => ({
    ...mockSettings,
    ...overrides
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Initialize mock client
    mockPrismaClient = mockDeep<PrismaClient>();
    mockPrismaClient.settings.findFirst.mockReturnValue({
      then: (resolve: any) => resolve(mockSettings)
    } as any);

    // Setup DatabaseManager mock
    const mockDbManagerInstance = {
      getPrismaClient: () => mockPrismaClient,
      prisma: mockPrismaClient,
      currentCompany: 1,
      getClient: jest.fn().mockReturnValue(mockPrismaClient),
      init: jest.fn(),
      createSchema: jest.fn(),
      dropSchema: jest.fn(),
      resetSchema: jest.fn(),
      migrate: jest.fn(),
      seed: jest.fn(),
      backup: jest.fn(),
      restore: jest.fn(),
      close: jest.fn(),
      disconnect: jest.fn(),
      connect: jest.fn(),
      createCompanyDB: jest.fn(),
      switchCompanyDB: jest.fn(),
      getSchemaName: jest.fn(),
      getConnectionString: jest.fn(),
      getDatabaseName: jest.fn(),
      validateConnection: jest.fn(),
      isInitialized: jest.fn(),
      isConnected: jest.fn(),
      isMigrated: jest.fn(),
      hasSchema: jest.fn()
    };

  (DatabaseManager.getInstance as unknown) = jest.fn().mockReturnValue(mockDbManagerInstance);
    
    // Initialize service
    etaService = TestableETAService.getInstance();
  });

  describe('fetchInvoicesFromETA', () => {
    it('should fetch invoices successfully', async () => {
      const mockResponse: AxiosResponse = {
        data: {
          documents: [{ id: '123', status: 'Valid' }],
          totalCount: 1
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };

      mockAxios.get.mockResolvedValue(mockResponse);

      const result = await etaService.fetchInvoicesFromETA({
        startDate: '2025-10-01',
        endDate: '2025-10-14'
      });

      expect(result.documents).toHaveLength(1);
      expect(result.metadata.totalCount).toBe(1);
      expect(mockAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1.0/documentsubmissions'),
        expect.any(Object)
      );
    });

    it('should handle API errors', async () => {
      mockAxios.get.mockRejectedValue(new Error('API Error'));

      await expect(etaService.fetchInvoicesFromETA({}))
        .rejects
        .toThrow('Failed to fetch invoices: API Error');
    });
  });

  describe('downloadInvoicePDF', () => {
    it('should download PDF successfully', async () => {
      const mockPdfBuffer = Buffer.from('fake pdf content');
      mockAxios.get.mockResolvedValue({ data: mockPdfBuffer } as AxiosResponse);

      const result = await etaService.downloadInvoicePDF('123');

      expect(Buffer.isBuffer(result)).toBe(true);
      expect(mockAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('/documents/123/pdf'),
        expect.any(Object)
      );
    });
  });

  describe('submitDocument', () => {
    const testDoc: ETAInvoiceRequest = {
      issuerId: '123',
      receiverId: '456',
      documentId: 'DOC-123'
    };

    it('should submit document successfully', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

      const mockResponse: AxiosResponse<ETAResponse> = {
        data: {
          submissionId: '123',
          status: 'VALID',
          validationResults: []
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };

      mockAxios.post.mockResolvedValue(mockResponse);

      const result = await etaService.submitDocument(testDoc);

      expect(result).toEqual(mockResponse.data);
      expect(mockAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1.0/documentsubmissions'),
        testDoc,
        expect.any(Object)
      );
    });

    it('should handle submission errors', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
      mockAxios.post.mockRejectedValue(new Error('Submission failed'));

      await expect(etaService.submitDocument(testDoc))
        .rejects
        .toThrow('Failed to submit document to ETA');
    });
  });
});