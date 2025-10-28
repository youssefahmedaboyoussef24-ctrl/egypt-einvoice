import { ETAInvoiceRequest, ETAResponse } from '../../src/types/eta';
import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { PrismaClient, Settings } from '@prisma/client';
import axios, { AxiosResponse } from 'axios';
import DatabaseManager from '../../src/config/dbManager';
import { DeepMockProxy, mockDeep } from 'jest-mock-extended';
import { TestableETAService } from '../mocks/mockEtaService';
import ETAService from '../../src/services/etaService';

let mockPrismaClient: DeepMockProxy<PrismaClient>;
let etaService: TestableETAService;

// Mock axios
jest.mock('axios');
const mockAxios = axios as jest.Mocked<typeof axios>;
// Ensure axios.create returns the global mock
(axios.create as jest.Mock).mockReturnValue(mockAxios);

beforeEach(() => {
  mockAxios.get.mockReset();
  mockAxios.post.mockReset();
  if (mockPrismaClient && mockPrismaClient.settings && mockPrismaClient.settings.update) {
    mockPrismaClient.settings.update.mockResolvedValue({
      ...createMockSettings(),
      token: 'new-token',
      tokenExpiry: new Date(Date.now() + 3600000)
    });
  }
});
jest.mock('../../src/config/logger');
// Mock DatabaseManager globally
jest.mock('../../src/services/databaseManager', () => {
  return {
    __esModule: true,
    DatabaseManager: class {
      static instance: any;
      static getInstance() {
        if (!this.instance) {
          this.instance = new this();
        }
        return this.instance;
      }
      getPrismaClient() { return mockPrismaClient; }
      prisma = mockPrismaClient;
      currentCompany = 1;
      createCompanyDB = jest.fn();
      switchCompanyDB = jest.fn();
      getClient = jest.fn().mockReturnValue(global.__mockPrismaClient);
      init = jest.fn();
      close = jest.fn();
      disconnect = jest.fn();
      connect = jest.fn();
      createSchema = jest.fn();
      dropSchema = jest.fn();
      resetSchema = jest.fn();
      migrate = jest.fn();
      seed = jest.fn();
      backup = jest.fn();
      restore = jest.fn();
      getSchemaName = jest.fn();
      getConnectionString = jest.fn();
      getDatabaseName = jest.fn();
      validateConnection = jest.fn();
      isInitialized = jest.fn();
      isConnected = jest.fn();
      isMigrated = jest.fn();
      hasSchema = jest.fn();
    }
  };
});

// Helper function to create fully-populated settings object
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

const createMockSettings = (overrides: Partial<Settings> = {}): Settings => ({
  ...mockSettings,
  ...overrides
});

describe('ETAService', () => {
  let mockDbManager: jest.Mocked<typeof DatabaseManager>;
  const mockDefaultSettings = createMockSettings();

  beforeEach(() => {
    // Reset singleton first, then set global mock, then create instance
    (ETAService as any).instance = null;
    mockPrismaClient = mockDeep<PrismaClient>();
    global.__mockPrismaClient = mockPrismaClient;
    mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
  etaService = new TestableETAService();
  });

  it('should fetch invoices from ETA', async () => {
    // Mock API response
    const mockResponse = {
      data: {
        documents: [{ id: 1, name: 'Invoice 1' }],
        totalCount: 1
      }
    };
    mockAxios.get.mockResolvedValue(mockResponse);
    mockAxios.post.mockRejectedValueOnce(new Error('Network Error'));
    // Execute test
    const result = await etaService.fetchInvoicesFromETA({
      startDate: '2025-10-01',
      endDate: '2025-10-14'
    });

    // Verify results
    expect(result.documents).toHaveLength(1);
    expect(result.metadata.totalCount).toBe(1);
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1.0/documentsubmissions'),
      expect.any(Object)
    );
  });

    it('should handle API errors', async () => {
  // Mock settings
  mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

      // Mock API error
  mockAxios.get.mockRejectedValue(new Error('API Error'));

      // Verify error handling
      await expect(etaService.fetchInvoicesFromETA({}))
        .rejects
        .toThrow('Failed to fetch invoices: API Error');
    });
  });

  describe('downloadInvoicePDF', () => {
    beforeEach(() => {
      (ETAService as any).instance = null;
      mockPrismaClient = mockDeep<PrismaClient>();
      global.__mockPrismaClient = mockPrismaClient;
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
  etaService = new TestableETAService();
    });
    it('should download PDF successfully', async () => {
      // Mock settings with authentication credentials
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000),
        clientId: 'test-client',
        clientSecret: 'test-secret'
      }));

      // Mock PDF response
      const mockPdfBuffer = Buffer.from('fake pdf content');
      mockAxios.get.mockResolvedValue({ data: mockPdfBuffer });

      // Execute test
  const result = await etaService.downloadInvoicePDF('123');

      // Verify results
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/documents/123/pdf'),
        expect.any(Object)
      );
    });
  });

  describe('validateCompany', () => {
    beforeEach(() => {
      (ETAService as any).instance = null;
      mockPrismaClient = mockDeep<PrismaClient>();
      global.__mockPrismaClient = mockPrismaClient;
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
    etaService = new TestableETAService();
    });
    it('should validate company credentials successfully', async () => {
      // Mock responses
      const mockAuthResponse: AxiosResponse = {
        data: {
          access_token: 'test-token',
          expires_in: 3600
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };
      const mockCompanyInfo: AxiosResponse = {
        data: {
          name: 'Test Company',
          taxNumber: '123456789'
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };

  mockAxios.post.mockResolvedValueOnce(mockAuthResponse);
  mockAxios.get.mockResolvedValueOnce(mockCompanyInfo);

      // Execute test
  const result = await etaService.validateCompany('client-id', 'client-secret');

      // Verify results
      expect(result.success).toBe(true);
      expect(result.token).toBe('test-token');
      expect(result.companyInfo).toEqual(mockCompanyInfo.data);
    });

    it('should handle validation errors', async () => {
      // Mock error response
      mockAxios.post.mockRejectedValue(new Error('Invalid credentials'));

      // Execute test
  const result = await etaService.validateCompany('invalid-id', 'invalid-secret');

      // Verify error handling
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });
  });

  describe('submitDocument', () => {
    beforeEach(() => {
      (ETAService as any).instance = null;
      mockPrismaClient = mockDeep<PrismaClient>();
      global.__mockPrismaClient = mockPrismaClient;
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
    etaService = new TestableETAService();
    });
    it('should submit document successfully', async () => {
  // Mock settings
  mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

      // Mock response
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

      const testDoc: ETAInvoiceRequest = {
        issuerId: '123',
        receiverId: '456',
        documentId: 'DOC-123'
      };
      
      // Execute test
  const result = await etaService.submitDocument(testDoc);

      // Verify results
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1.0/documentsubmissions'),
        testDoc,
        expect.any(Object)
      );
    });

    it('should handle submission errors', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      }));

      // Mock error
  mockAxios.post.mockRejectedValue(new Error('Submission failed'));

      // Test document
      const testDoc: ETAInvoiceRequest = {
        issuerId: '123',
        receiverId: '456',
        documentId: 'INV-123'
      };

      // Verify error handling
  await expect(etaService.submitDocument(testDoc))
        .rejects
        .toThrow('Failed to submit document to ETA');
    });
  });

  describe('downloadMultipleInvoices', () => {
    beforeEach(() => {
      (ETAService as any).instance = null;
      mockPrismaClient = mockDeep<PrismaClient>();
      global.__mockPrismaClient = mockPrismaClient;
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
    etaService = new TestableETAService();
    });
    it('should download and zip multiple invoices', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      }));

      // Mock PDF responses
      const mockPdfBuffer = Buffer.from('fake pdf content');
  mockAxios.get.mockResolvedValue({ data: mockPdfBuffer } as AxiosResponse);

      // Execute test
  const result = await etaService.downloadMultipleInvoices(['123', '456']);

      // Verify results
      expect(Buffer.isBuffer(result)).toBe(true);
      expect(axios.get).toHaveBeenCalledTimes(2);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/documents/123/pdf'),
        expect.any(Object)
      );
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/documents/456/pdf'),
        expect.any(Object)
      );
    });

    it('should handle download errors', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      }));

      // Mock error
      mockAxios.get.mockRejectedValue(new Error('Download failed'));

      // Verify error handling
  await expect(etaService.downloadMultipleInvoices(['123']))
        .rejects
        .toThrow('Failed to download multiple invoices: Failed to download invoice PDF: Download failed');
    });
  });

    describe('getDocumentStatus', () => {
      beforeEach(() => {
        (ETAService as any).instance = null;
        mockPrismaClient = mockDeep<PrismaClient>();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
  etaService = new TestableETAService();
      });
      it('should get document status successfully', async () => {
        // Mock settings
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
          token: 'test-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        }));

        // Mock response
        const mockResponse = {
          data: {
            status: 'Valid',
            validationResults: []
          }
        };
        mockAxios.get.mockResolvedValue(mockResponse);      // Execute test
  const result = await etaService.getDocumentStatus('123');

      // Verify results
      expect(result).toEqual(mockResponse.data);
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1.0/documentsubmissions/123'),
        expect.any(Object)
      );
    });

    it('should handle status check errors', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      }));

      // Mock error
  mockAxios.get.mockRejectedValue(new Error('Status check failed'));

      // Verify error handling
  await expect(etaService.getDocumentStatus('123'))
        .rejects
        .toThrow('Failed to get document status from ETA');
    });
  });

  describe('cancelDocument', () => {
    beforeEach(() => {
      (ETAService as any).instance = null;
      mockPrismaClient = mockDeep<PrismaClient>();
      global.__mockPrismaClient = mockPrismaClient;
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
    etaService = new TestableETAService();
    });
    it('should cancel document successfully', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

      // Mock response
      const mockResponse = {
        data: {
          status: 'Cancelled',
          cancelReason: 'Test reason'
        }
      };
  mockAxios.post.mockResolvedValue(mockResponse);

      // Execute test
  const result = await etaService.cancelDocument('123', 'Test reason');

      // Verify results
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1.0/documents/state/123/cancel'),
        { reason: 'Test reason' },
        expect.any(Object)
      );
    });

    it('should handle cancellation errors', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

      // Mock error
  mockAxios.post.mockRejectedValue(new Error('Cancellation failed'));

      // Verify error handling
  await expect(etaService.cancelDocument('123', 'Test reason'))
        .rejects
        .toThrow('Failed to cancel document in ETA');
    });
  });

  describe('Authentication and Token Management', () => {
    describe('getValidToken', () => {
      it('should return existing valid token', async () => {
        // Mock settings with valid token
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          ...createMockSettings(),
          token: 'valid-token',
          tokenExpiry: new Date(Date.now() + 3600000) // Valid for 1 hour
        });

        const result = await etaService['getValidToken']();
        expect(result).toBe('valid-token');
      });

      it('should handle expired token and fetch new one', async () => {
        // Mock settings with expired token
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
          token: 'expired-token',
          tokenExpiry: new Date(Date.now() - 3600000) // Expired 1 hour ago
        }));

        // Mock successful token refresh
        const mockAuthResponse = {
          data: {
            access_token: 'new-token',
            expires_in: 3600
          }
        };
  mockAxios.post.mockResolvedValueOnce(mockAuthResponse);

        const result = await etaService['getValidToken']();
        expect(result).toBe('new-token');
      });

      it('should handle missing settings', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue(null);

        await expect(etaService['getValidToken']())
          .rejects
          .toThrow('ETA settings not found');
      });
    });

    beforeEach(() => {
      (ETAService as any).instance = null;
      mockPrismaClient = mockDeep<PrismaClient>();
      global.__mockPrismaClient = mockPrismaClient;
      mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
    etaService = new TestableETAService();
    });
    describe('API Version Handling', () => {
      it('should handle v0.9 API version without token', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
          apiVersion: 'v0.9',
          token: null,
          tokenExpiry: null
        }));

        const result = await etaService['getValidToken']();
        expect(result).toBe('NO_TOKEN_REQUIRED_V0.9');
      });

      it('should handle v1.0 API version with required token', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          ...createMockSettings(),
          clientId: 'test-client',
          clientSecret: 'test-secret',
          token: null,
          tokenExpiry: null
        });

        const mockAuthResponse = {
          data: {
            access_token: 'new-token',
            expires_in: 3600
          }
        };
  mockAxios.post.mockResolvedValueOnce(mockAuthResponse);

        mockPrismaClient.settings.update.mockResolvedValue({
          ...createMockSettings(),
          token: 'new-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        });
        const result = await etaService['getValidToken']();
        expect(result).toBe('new-token');
      });

      it('should throw error for v1.0 without credentials', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          ...createMockSettings(),
          clientId: null,
          clientSecret: null
        });

        await expect(etaService['getValidToken']())
          .rejects
          .toThrow('ETA credentials are not set');
      });
    });

      describe('Edge Cases and Error Handling', () => {
        it('should handle network errors during token refresh', async () => {
          // Set up expired token scenario
          const mockSettings = {
            id: 1,
            apiVersion: 'v1.0',
            token: 'expired-token',
            tokenExpiry: new Date(Date.now() - 3600000),
            clientId: 'test-client',
            clientSecret: 'test-secret'
          };
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

          mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
            token: 'expired-token',
            tokenExpiry: new Date(Date.now() - 3600000),
            clientId: 'test-client',
            clientSecret: 'test-secret'
          }));
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockRejectedValueOnce(new Error('Network Error'));
          await expect(etaService['getValidToken']()).rejects.toThrow('Failed to authenticate with ETA');

          // Verify that authentication state is properly reset
          expect(etaService['authenticationInProgress']).toBe(false);
          expect(etaService['authenticationPromise']).toBeNull();
        });

        it('should handle invalid HTTP responses during authentication', async () => {
          const mockAuthSettings = createMockSettings({
            token: null,
            tokenExpiry: null,
            clientId: 'test-client',
            clientSecret: 'test-secret'
          });
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);

          // Mock a 401 response
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockResolvedValueOnce({
            status: 401,
            data: { error: 'invalid_client' }
          } as unknown as AxiosResponse);

          try {
            await etaService['authenticate']();
            throw new Error('Expected an error but none was thrown');
          } catch (error: any) {
            expect(error.message).toBe('Failed to authenticate with ETA');
          }
        });

        it('should handle concurrent authentication requests', async () => {
          const mockAuthSettings = createMockSettings({
            token: null,
            tokenExpiry: null,
            clientId: 'test-client',
            clientSecret: 'test-secret'
          });
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);

          // Mock successful authentication
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockResolvedValueOnce({
            status: 200,
            data: {
              access_token: 'new-token',
              expires_in: 3600
            }
          } as unknown as AxiosResponse);

          // Make concurrent requests
          const request1 = etaService['authenticate']();
          const request2 = etaService['authenticate']();

          const [result1, result2] = await Promise.all([request1, request2]);

          // Both requests should return the same token
          expect(result1).toBe('new-token');
          expect(result2).toBe('new-token');

          // axios.post should only be called once
          expect(mockAxios.post).toHaveBeenCalledTimes(1);
        });

        it('should handle rate limit responses', async () => {
          const mockSettings = {
            id: 1,
            apiVersion: 'v1.0',
            token: 'valid-token',
            tokenExpiry: new Date(Date.now() + 3600000),
            clientId: 'test-client',
            clientSecret: 'test-secret'
          };
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

          // Mock a 429 Too Many Requests response
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockRejectedValueOnce({
            response: {
              status: 429,
              data: { 
                error: 'too_many_requests',
                error_description: 'Rate limit exceeded'
              }
            }
          });

          await expect(etaService['authenticate']()).rejects.toThrow('Failed to authenticate with ETA');
        });

        it('should handle server error responses', async () => {
          const mockAuthSettings = createMockSettings({
            token: 'valid-token',
            tokenExpiry: new Date(Date.now() + 3600000),
            clientId: 'test-client',
            clientSecret: 'test-secret'
          });
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);

          // Mock a 500 Internal Server Error response
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockRejectedValueOnce({
            response: {
              status: 500,
              data: { 
                error: 'server_error',
                error_description: 'Internal server error'
              }
            }
          });

          await expect(etaService['authenticate']()).rejects.toThrow('Failed to authenticate with ETA');

          // Verify that authentication state is properly reset
          expect(etaService['authenticationInProgress']).toBe(false);
          expect(etaService['authenticationPromise']).toBeNull();
        });

        it('should handle malformed responses', async () => {
          const mockAuthSettings = createMockSettings({
            token: null,
            tokenExpiry: null,
            clientId: 'test-client',
            clientSecret: 'test-secret'
          });
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

          // Mock a malformed response
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockResolvedValueOnce({
            status: 200,
            data: {
              // Missing required fields
              invalid_field: 'some-value'
            }
          } as unknown as AxiosResponse);

          try {
            await etaService['authenticate']();
            throw new Error('Expected an error but none was thrown');
          } catch (error: any) {
            expect(error.message).toBe('Failed to authenticate with ETA');
          }
        });

        describe('Connection Testing', () => {
          it('should test connection successfully for v1.0', async () => {
            const mockSettings = {
              id: 1,
              apiVersion: 'v1.0',
              token: 'valid-token',
              tokenExpiry: new Date(Date.now() + 3600000),
              clientId: 'test-client',
              clientSecret: 'test-secret'
            };
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
            const mockAxios = axios as jest.Mocked<typeof axios>;
            
            mockAxios.get.mockResolvedValueOnce({
              status: 200,
              data: {
                status: 'healthy',
                version: 'v1.0'
              }
            } as unknown as AxiosResponse);

            const result = await etaService.testConnection();
            expect(result).toBe(true);
            expect(mockAxios.get).toHaveBeenCalledWith(
              expect.stringContaining('/health'),
              expect.any(Object)
            );
          });

          it('should test connection successfully for v0.9', async () => {
            const mockSettings = {
              id: 1,
              apiVersion: 'v0.9',
              token: null,
              tokenExpiry: null,
              clientId: 'test-client',
              clientSecret: 'test-secret'
            };
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
            const mockAxios = axios as jest.Mocked<typeof axios>;
            
            mockAxios.get.mockResolvedValueOnce({
              status: 200,
              data: {
                status: 'healthy',
                version: 'v0.9'
              }
            } as unknown as AxiosResponse);

            const result = await etaService.testConnection();
            expect(result).toBe(true);
          });

          it('should handle connection failure', async () => {
            const mockAuthSettings = createMockSettings({
              token: 'valid-token',
              tokenExpiry: new Date(Date.now() + 3600000),
              clientId: 'test-client',
              clientSecret: 'test-secret'
            });
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
            const mockAxios = axios as jest.Mocked<typeof axios>;
            
            mockAxios.get.mockRejectedValueOnce(new Error('Connection failed'));

            const result = await etaService.testConnection();
            expect(result).toBe(false);
          });
        });

        describe('Version-specific Behavior', () => {
          it('should skip token refresh for v0.9', async () => {
            const mockAuthSettings = {
              id: 1,
              companyId: 1,
              language: 'en',
              theme: 'light',
              currency: 'EGP',
              clientId: 'test-client',
              clientSecret: 'test-secret',
              apiVersion: 'v0.9',
              token: null,
              tokenExpiry: null,
              createdAt: new Date(),
              updatedAt: new Date(),
              lastSync: null,
              syncedAt: null
            };
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockAuthSettings);
            const mockAxios = axios as jest.Mocked<typeof axios>;

            const token = await etaService['getValidToken']();
            
            expect(token === 'NO_TOKEN_REQUIRED_V0.9' || token === null).toBe(true);
            expect(mockAxios.post).not.toHaveBeenCalled();
          });

          it('should require authentication for v1.0', async () => {
            const mockSettings = {
              id: 1,
              companyId: 1,
              language: 'en',
              theme: 'light',
              currency: 'EGP',
              clientId: 'test-client',
              clientSecret: 'test-secret',
              apiVersion: 'v1.0',
              token: null,
              tokenExpiry: null,
              createdAt: new Date(),
              updatedAt: new Date(),
              lastSync: null,
              syncedAt: null
            };
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

            const mockAxios = axios as jest.Mocked<typeof axios>;
            mockAxios.post.mockResolvedValueOnce({
              status: 200,
              data: {
                access_token: 'new-token',
                expires_in: 3600
              }
            } as unknown as AxiosResponse);

            const token = await etaService['getValidToken']();
            
            expect(token).toBe('new-token');
            expect(mockAxios.post).toHaveBeenCalledTimes(1);
          });

          it('should handle invalid API version', async () => {
            const mockSettings = createMockSettings({
              apiVersion: 'invalid-version',
              token: null,
              tokenExpiry: null,
              clientId: 'test-client',
              clientSecret: 'test-secret'
            });
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

            try {
              await etaService['getValidToken']();
              fail('Expected an error but none was thrown');
            } catch (error: any) {
              expect(error.message).toBe('Failed to authenticate with ETA');
            }
          });
        });
      });

      it('should handle invalid token response', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
          token: 'expired-token',
          tokenExpiry: new Date(Date.now() - 3600000),
          clientId: 'test-client',
          clientSecret: 'test-secret'
        }));

        mockAxios.post.mockImplementationOnce(() => 
          Promise.reject(new Error('Failed to authenticate with ETA'))
        );

        await expect(etaService['getValidToken']())
          .rejects
          .toThrow('Failed to authenticate with ETA');
      });

      it('should handle concurrent token refresh requests', async () => {
        let mockResponse: any;
        let apiCallCount = 0;

        // Setup mock for database queries
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings({
          token: null,
          tokenExpiry: null,
          clientId: 'test-client',
          clientSecret: 'test-secret'
        }));

        // Setup mock response
        const tokenResponse = {
          data: {
            access_token: 'test-token',
            expires_in: 3600
          }
        };

        // Setup mock with delay and counting
        (axios.post as jest.Mock).mockImplementation(async () => {
          apiCallCount++;
          await new Promise(resolve => setTimeout(resolve, 50));
          return tokenResponse;
        });

        // Execute concurrent requests
        const results = await Promise.all([
          etaService['getValidToken'](),
          etaService['getValidToken'](),
          etaService['getValidToken']()
        ]);

        // Verify results
        expect(new Set(results).size).toBe(1); // All tokens should be the same
        expect(apiCallCount).toBe(1); // Only one API call should be made
      });
    });

    describe('Invoice Filter Validation', () => {
      beforeEach(() => {
        (ETAService as any).instance = null;
        mockPrismaClient = mockDeep<PrismaClient>();
        global.__mockPrismaClient = mockPrismaClient;
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());
  etaService = new TestableETAService();
      });
      it('should validate date ranges correctly', async () => {
        const mockDateSettings = createMockSettings({
          token: 'test-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        });
  mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

        // Test date range where end date is before start date
        const invalidDateRange = {
          startDate: '2025-02-01',
          endDate: '2025-01-01'
        };
        
        await expect(etaService.fetchInvoicesFromETA(invalidDateRange))
          .rejects
          .toThrow('End date cannot be before start date');
      });

      it('should handle empty filter parameters', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

        const mockResponse = {
          data: {
            documents: [],
            totalCount: 0
          }
        };
        mockAxios.get.mockResolvedValue(mockResponse);

        const result = await (etaService as ETAService).fetchInvoicesFromETA({});
        expect(result.documents).toEqual([]);
        expect(result.metadata.totalCount).toBe(0);
      });

      it('should handle large page sizes', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue(createMockSettings());

        const mockResponse = {
          data: {
            documents: Array(100).fill({ id: '123', status: 'Valid' }),
            totalCount: 100
          }
        };
  mockAxios.get.mockResolvedValue(mockResponse);

        const result = await etaService.fetchInvoicesFromETA({
          pageSize: 100
        });

        expect(result.documents).toHaveLength(100);
        expect(result.metadata.pageSize).toBe(100);
      });
  });