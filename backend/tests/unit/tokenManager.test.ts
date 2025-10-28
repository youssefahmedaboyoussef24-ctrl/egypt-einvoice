import { TokenManager } from '../../src/services/tokenManager';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { mockDeep, DeepMockProxy } from 'jest-mock-extended';
import { jest, describe, beforeEach, it, expect } from '@jest/globals';

jest.mock('axios');
jest.mock('@prisma/client');

const baseMockSettings = {
  id: 1,
  companyId: 1,
  language: 'en',
  theme: 'light',
  currency: 'EGP',
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSync: new Date(),
  syncedAt: new Date(),
  companyInfo: JSON.stringify({ environment: 'test' })
};

let mockPrismaClient: DeepMockProxy<PrismaClient>;
let tokenManager: TokenManager;

describe('TokenManager', () => {
  let mockPrismaClient: DeepMockProxy<PrismaClient>;
  let tokenManager: TokenManager;

  beforeEach(() => {
  mockPrismaClient = mockDeep<PrismaClient>();

    tokenManager = TokenManager.getInstance();
    tokenManager.clearAllCaches();
  });

  describe('getValidToken', () => {
    it('should return null for v0.9 API version', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        ...baseMockSettings,
        apiVersion: 'v0.9',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: null,
        tokenExpiry: null
      });

      const token = await tokenManager.getValidToken(mockPrismaClient);
      expect(token).toBeNull();
    });

    it('should refresh token when expired', async () => {
      const expiredDate = new Date(Date.now() - 3600000); // 1 hour ago
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        ...baseMockSettings,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: 'old-token',
        tokenExpiry: expiredDate
      });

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
        ...baseMockSettings,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: 'cached-token',
        tokenExpiry: futureDate
      });

      (axios.post as jest.Mock).mockResolvedValueOnce({
        status: 200,
        data: {
          access_token: 'cached-token',
          expires_in: 3600
        }
      });

      const firstToken = await tokenManager.getValidToken(mockPrismaClient);
      const secondToken = await tokenManager.getValidToken(mockPrismaClient);

      expect(firstToken).toBe('cached-token');
      expect(secondToken).toBe('cached-token');
      expect(axios.post).toHaveBeenCalledTimes(1);
    });

    it('should handle refresh errors gracefully', async () => {
      mockPrismaClient.settings.findFirst.mockResolvedValue({
        id: 1,
        apiVersion: 'v1.0',
        clientId: 'test-client',
        clientSecret: 'test-secret',
        token: null,
        tokenExpiry: null,
        companyId: 1,
        language: 'en',
        theme: 'light',
        currency: 'EGP',
        lastSync: new Date(),
        syncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });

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
        tokenExpiry: null,
        companyId: 1,
        language: 'en',
        theme: 'light',
        currency: 'EGP',
        lastSync: new Date(),
        syncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      });

      (axios.post as jest.Mock).mockResolvedValue({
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
      expect(axios.post).toHaveBeenCalled();
    });
  });
});