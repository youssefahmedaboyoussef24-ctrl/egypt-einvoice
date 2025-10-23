import { type Mock, type Mocked } from 'jest-mock';
import type { PrismaClient } from '@prisma/client';
import type { Settings } from '@prisma/client';
import type { ETAInvoiceRequest, ETAResponse, ETASettings } from '../../src/types/eta';
import axios from 'axios';
import ETAService from '../../src/services/etaService';
import DatabaseManager from '../../src/config/dbManager';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    create: jest.fn()
  }
}));
jest.mock('../../src/config/logger');
jest.mock('../../src/config/dbManager');

import type { Mocked } from 'jest-mock';
import type { PrismaClient } from '@prisma/client';
import type { Settings } from '@prisma/client';
import axios, { AxiosResponse } from 'axios';
import ETAService from '../../src/services/etaService';
import DatabaseManager from '../../src/config/dbManager';
import type { ETAInvoiceRequest, ETAResponse, ETASettings } from '../../src/types';

interface ETAServicePrivate extends ETAService {
  authenticationInProgress: boolean;
  authenticationPromise: Promise<void> | null;
  getValidToken: () => Promise<string>;
}

describe('ETAService', () => {
  let etaService: ETAService;
  let mockPrismaClient: jest.Mocked<PrismaClient>;
  let mockSettings: Settings;
  let mockDbManager: jest.Mocked<typeof DatabaseManager>;
  
  beforeEach(() => {
    let etaServicePrivate: ETAServicePrivate;
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup mock settings
    mockSettings = {
      id: 1,
      apiVersion: 'v1.0',
      token: 'test-token',
      tokenExpiry: new Date(Date.now() + 3600000),
      clientId: 'test-client',
      clientSecret: 'test-secret',
      baseUrl: 'https://api.eta.gov.eg',
      createdAt: new Date(),
      updatedAt: new Date(),
      environment: 'test',
      clientSecret: 'test-secret'
    };
    
    mockPrismaClient = {
      settings: {
        findFirst: jest.fn().mockImplementation(() => Promise.resolve(mockSettings)),
        update: jest.fn().mockImplementation((args: any) => Promise.resolve({ ...mockSettings, ...args.data })),
        findUnique: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        findFirstOrThrow: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
        upsert: jest.fn(),
        updateMany: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
        groupBy: jest.fn()
      }
    } as jest.Mocked<PrismaClient>;
    
    (DatabaseManager.getInstance as jest.Mock).mockReturnValue({
      getPrismaClient: jest.fn().mockReturnValue(mockPrismaClient)
    });

    // Get ETAService instance
    etaService = ETAService.getInstance();
  });

  describe('fetchInvoicesFromETA', () => {
    it('should fetch invoices successfully', async () => {
      // Mock settings response
      mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

      // Mock axios response
      const mockResponse = {
        data: {
          documents: [
            { id: '123', status: 'Valid' }
          ],
          totalCount: 1
        }
      };
      (axios.get as jest.Mock).mockResolvedValue(mockResponse);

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
      mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

      // Mock API error
      (axios.get as jest.Mock).mockRejectedValue(new Error('API Error'));

      // Verify error handling
      await expect(etaService.fetchInvoicesFromETA({}))
        .rejects
        .toThrow('Failed to fetch invoices: API Error');
    });
  });

  describe('downloadInvoicePDF', () => {
    it('should download PDF successfully', async () => {
      // Mock settings with authentication credentials
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000),
        clientId: 'test-client',
        clientSecret: 'test-secret'
      });

      // Mock PDF response
      const mockPdfBuffer = Buffer.from('fake pdf content');
      (axios.get as jest.Mock).mockResolvedValue({ data: mockPdfBuffer });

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

      (axios.post as jest.Mock).mockResolvedValueOnce(mockAuthResponse);
      (axios.get as jest.Mock).mockResolvedValueOnce(mockCompanyInfo);

      // Execute test
      const result = await etaService.validateCompany('client-id', 'client-secret');

      // Verify results
      expect(result.success).toBe(true);
      expect(result.token).toBe('test-token');
      expect(result.companyInfo).toEqual(mockCompanyInfo.data);
    });

    it('should handle validation errors', async () => {
      // Mock error response
      (axios.post as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

      // Execute test
      const result = await etaService.validateCompany('invalid-id', 'invalid-secret');

      // Verify error handling
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });
  });

  describe('submitDocument', () => {
    it('should submit document successfully', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

      // Mock response
      const mockResponse: AxiosResponse<ETAResponse> = {
        data: {
          submissionId: '123',
          status: 'Submitted',
          acceptanceStatus: 'VALID',
          validationResults: []
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      };
      (axios.post as jest.Mock).mockResolvedValue(mockResponse);

      // Test document
      const testDoc = {
        issuer: { address: { country: 'EG' } },
        documentType: 'Invoice',
        documentTypeVersion: '1.0'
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
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock error
      (axios.post as jest.Mock).mockRejectedValue(new Error('Submission failed'));

      // Test document
      const testDoc = {
        issuer: { address: { country: 'EG' } },
        documentType: 'Invoice',
        documentTypeVersion: '1.0'
      };

      // Verify error handling
      await expect(etaService.submitDocument(testDoc))
        .rejects
        .toThrow('Failed to submit document to ETA');
    });
  });

  describe('downloadMultipleInvoices', () => {
    it('should download and zip multiple invoices', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock PDF responses
      const mockPdfBuffer = Buffer.from('fake pdf content');
      (axios.get as jest.Mock).mockResolvedValue({ data: mockPdfBuffer });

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
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock error
      (axios.get as jest.Mock).mockRejectedValue(new Error('Download failed'));

      // Verify error handling
      await expect(etaService.downloadMultipleInvoices(['123']))
        .rejects
        .toThrow('Failed to download multiple invoices: Failed to download invoice PDF: Download failed');
    });
  });

  describe('getDocumentStatus', () => {
    it('should get document status successfully', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock response
      const mockResponse = {
        data: {
          status: 'Valid',
          validationResults: []
        }
      };
      (axios.get as jest.Mock).mockResolvedValue(mockResponse);

      // Execute test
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
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock error
      (axios.get as jest.Mock).mockRejectedValue(new Error('Status check failed'));

      // Verify error handling
      await expect(etaService.getDocumentStatus('123'))
        .rejects
        .toThrow('Failed to get document status from ETA');
    });
  });

  describe('cancelDocument', () => {
    it('should cancel document successfully', async () => {
      // Mock settings
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock response
      const mockResponse = {
        data: {
          status: 'Cancelled',
          cancelReason: 'Test reason'
        }
      };
      (axios.post as jest.Mock).mockResolvedValue(mockResponse);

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
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        token: 'test-token',
        tokenExpiry: new Date(Date.now() + 3600000)
      });

      // Mock error
      (axios.post as jest.Mock).mockRejectedValue(new Error('Cancellation failed'));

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
          id: 1,
          apiVersion: 'v1.0',
          token: 'valid-token',
          tokenExpiry: new Date(Date.now() + 3600000) // Valid for 1 hour
        });

        const result = await etaService['getValidToken']();
        expect(result).toBe('valid-token');
      });

      it('should handle expired token and fetch new one', async () => {
        // Mock settings with expired token
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          token: 'expired-token',
          tokenExpiry: new Date(Date.now() - 3600000), // Expired 1 hour ago
          clientId: 'test-client',
          clientSecret: 'test-secret'
        });

        // Mock successful token refresh
        const mockAuthResponse = {
          data: {
            access_token: 'new-token',
            expires_in: 3600
          }
        };
        (axios.post as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

        const result = await etaService['getValidToken']();
        expect(result).toBe('new-token');
      });

      it('should handle missing settings', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue(null);

        await expect(etaService['getValidToken']())
          .rejects
          .toThrow('ETA settings not found for this company');
      });
    });

    describe('API Version Handling', () => {
      it('should handle v0.9 API version without token', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v0.9'
        });

        const result = await etaService['getValidToken']();
        expect(result).toBe('NO_TOKEN_REQUIRED_V0.9');
      });

      it('should handle v1.0 API version with required token', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          clientId: 'test-client',
          clientSecret: 'test-secret'
        });

        const mockAuthResponse = {
          data: {
            access_token: 'new-token',
            expires_in: 3600
          }
        };
        (axios.post as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

        const result = await etaService['getValidToken']();
        expect(result).toBe('new-token');
      });

      it('should throw error for v1.0 without credentials', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          clientId: null,
          clientSecret: null
        });

        await expect(etaService['getValidToken']())
          .rejects
          .toThrow('ETA credentials are not set for this company');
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
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

          // Mock a network error
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockRejectedValueOnce(new Error('Network Error'));

          // Test that the error is properly handled
          try {
            await etaService['getValidToken']();
            fail('Expected an error but none was thrown');
          } catch (error: any) {
            expect(error.message).toBe('Failed to authenticate with ETA');
          }

          // Verify that authentication state is properly reset
          expect(etaService['authenticationInProgress']).toBe(false);
          expect(etaService['authenticationPromise']).toBeNull();
        });

        it('should handle invalid HTTP responses during authentication', async () => {
          const mockSettings = {
            id: 1,
            apiVersion: 'v1.0',
            token: null,
            tokenExpiry: null,
            clientId: 'test-client',
            clientSecret: 'test-secret'
          };
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

          // Mock a 401 response
          const mockAxios = axios as jest.Mocked<typeof axios>;
          mockAxios.post.mockResolvedValueOnce({
            status: 401,
            data: { error: 'invalid_client' }
          } as unknown as AxiosResponse);

          try {
            await etaService['authenticate']();
            fail('Expected an error but none was thrown');
          } catch (error: any) {
            expect(error.message).toBe('Failed to authenticate with ETA');
          }
        });

        it('should handle concurrent authentication requests', async () => {
          const mockSettings = {
            id: 1,
            apiVersion: 'v1.0',
            token: null,
            tokenExpiry: null,
            clientId: 'test-client',
            clientSecret: 'test-secret'
          };
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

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
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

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

          try {
            await etaService['authenticate']();
            fail('Expected an error but none was thrown');
          } catch (error: any) {
            expect(error.message).toBe('Failed to authenticate with ETA');
            expect(error.cause?.response?.status).toBe(429);
          }
        });

        it('should handle server error responses', async () => {
          const mockSettings = {
            id: 1,
            apiVersion: 'v1.0',
            token: 'valid-token',
            tokenExpiry: new Date(Date.now() + 3600000),
            clientId: 'test-client',
            clientSecret: 'test-secret'
          };
          
          mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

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

          try {
            await etaService['authenticate']();
            fail('Expected an error but none was thrown');
          } catch (error: any) {
            expect(error.message).toBe('Failed to authenticate with ETA');
            expect(error.cause?.response?.status).toBe(500);
          }

          // Verify that authentication state is properly reset
          expect(etaService['authenticationInProgress']).toBe(false);
          expect(etaService['authenticationPromise']).toBeNull();
        });

        it('should handle malformed responses', async () => {
          const mockSettings = {
            id: 1,
            apiVersion: 'v1.0',
            token: null,
            tokenExpiry: null,
            clientId: 'test-client',
            clientSecret: 'test-secret'
          };
          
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
            fail('Expected an error but none was thrown');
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
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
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
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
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
            const mockSettings = {
              id: 1,
              apiVersion: 'v1.0',
              token: 'valid-token',
              tokenExpiry: new Date(Date.now() + 3600000),
              clientId: 'test-client',
              clientSecret: 'test-secret'
            };
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
            const mockAxios = axios as jest.Mocked<typeof axios>;
            
            mockAxios.get.mockRejectedValueOnce(new Error('Connection failed'));

            const result = await etaService.testConnection();
            expect(result).toBe(false);
          });
        });

        describe('Version-specific Behavior', () => {
          it('should skip token refresh for v0.9', async () => {
            const mockSettings = {
              id: 1,
              apiVersion: 'v0.9',
              token: null,
              tokenExpiry: null,
              clientId: 'test-client',
              clientSecret: 'test-secret'
            };
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);
            const mockAxios = axios as jest.Mocked<typeof axios>;

            const token = await etaService['getValidToken']();
            
            expect(token).toBeNull();
            expect(mockAxios.post).not.toHaveBeenCalled();
          });

          it('should require authentication for v1.0', async () => {
            const mockSettings = {
              id: 1,
              apiVersion: 'v1.0',
              token: null,
              tokenExpiry: null,
              clientId: 'test-client',
              clientSecret: 'test-secret'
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
            const mockSettings = {
              id: 1,
              apiVersion: 'invalid-version',
              token: null,
              tokenExpiry: null,
              clientId: 'test-client',
              clientSecret: 'test-secret'
            };
            
            mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

            try {
              await etaService['getValidToken']();
              fail('Expected an error but none was thrown');
            } catch (error: any) {
              expect(error.message).toBe('Invalid API version: invalid-version');
            }
          });
        });
      });
        }
      });

      it('should handle invalid token response', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          token: 'expired-token',
          tokenExpiry: new Date(Date.now() - 3600000),
          clientId: 'test-client',
          clientSecret: 'test-secret'
        });

        mockAxiosPost.mockImplementationOnce(() => 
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
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          token: null,
          tokenExpiry: null,
          clientId: 'test-client',
          clientSecret: 'test-secret'
        });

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
      it('should validate date ranges correctly', async () => {
        const mockSettings = {
          id: 1,
          apiVersion: 'v1.0',
          token: 'test-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        };
        mockPrismaClient.settings.findFirst.mockResolvedValue(mockSettings);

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
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          token: 'test-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        });

        const mockResponse = {
          data: {
            documents: [],
            totalCount: 0
          }
        };
        (axios.get as jest.Mock).mockResolvedValue(mockResponse);

        const result = await etaService.fetchInvoicesFromETA({});
        expect(result.documents).toEqual([]);
        expect(result.metadata.totalCount).toBe(0);
      });

      it('should handle large page sizes', async () => {
        mockPrismaClient.settings.findFirst.mockResolvedValue({
          id: 1,
          apiVersion: 'v1.0',
          token: 'test-token',
          tokenExpiry: new Date(Date.now() + 3600000)
        });

        const mockResponse = {
          data: {
            documents: Array(100).fill({ id: '123', status: 'Valid' }),
            totalCount: 100
          }
        };
        (axios.get as jest.Mock).mockResolvedValue(mockResponse);

        const result = await etaService.fetchInvoicesFromETA({
          pageSize: 100
        });

        expect(result.documents).toHaveLength(100);
        expect(result.metadata.pageSize).toBe(100);
      });
    });
  });
});