import { TokenManager } from '../../src/services/tokenManager';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';

jest.mock('axios');
jest.mock('@prisma/client');

describe('TokenManager', () => {
  let mockPrismaClient: jest.Mocked<PrismaClient>;
  let tokenManager: TokenManager;

  beforeEach(() => {
    mockPrismaClient = {
      settings: {
        findFirst: jest.fn(),
        update: jest.fn(),
      }
    } as any;

    tokenManager = TokenManager.getInstance();
    tokenManager.clearAllCaches();
  });

  describe('getValidToken', () => {
    it('should return null for v0.9 API version', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v0.9',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: null,
        tokenExpiry: null
      } as any);

      const token = await tokenManager.getValidToken(mockPrismaClient);
      expect(token).toBeNull();
    });

    it('should refresh token when expired', async () => {
      const expiredDate = new Date(Date.now() - 3600000); // 1 hour ago
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: 'old-token',
        tokenExpiry: expiredDate
      } as any);

      (axios.post as jest.Mock).mockResolvedValueOnce({
        status: 200,
        data: {
          access_token: 'new-token',
          expires_in: 3600
        }
      });

      const token = await tokenManager.getValidToken(mockPrismaClient);
      expect(token).toBe('new-token');
      expect(mockPrismaClient.settings.update).toHaveBeenCalled();
    });

    it('should reuse valid token from cache', async () => {
      const futureDate = new Date(Date.now() + 3600000); // 1 hour from now
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: 'cached-token',
        tokenExpiry: futureDate
      } as any);

      const firstToken = await tokenManager.getValidToken(mockPrismaClient);
      const secondToken = await tokenManager.getValidToken(mockPrismaClient);

      expect(firstToken).toBe('cached-token');
      expect(secondToken).toBe('cached-token');
      expect(axios.post).not.toHaveBeenCalled();
    });

    it('should handle refresh errors gracefully', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: null,
        tokenExpiry: null
      } as any);

      (axios.post as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(tokenManager.getValidToken(mockPrismaClient))
        .rejects
        .toThrow('Failed to refresh token: Network error');
    });

    it('should prevent concurrent refresh requests', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: null,
        tokenExpiry: null
      } as any);

      (axios.post as jest.Mock).mockResolvedValueOnce({
        status: 200,
        data: {
          access_token: 'new-token',
          expires_in: 3600
        }
      });

      const [token1, token2] = await Promise.all([
        tokenManager.getValidToken(mockPrismaClient),
        tokenManager.getValidToken(mockPrismaClient)
      ]);

      expect(token1).toBe('new-token');
      expect(token2).toBe('new-token');
      expect(axios.post).toHaveBeenCalledTimes(1);
    });
  });
});