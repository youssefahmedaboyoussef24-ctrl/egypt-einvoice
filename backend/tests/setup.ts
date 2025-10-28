import '@jest/globals';
import { jest } from '@jest/globals';
import { mockDeep } from 'jest-mock-extended';
import { PrismaClient } from '@prisma/client';

// Mock console methods to prevent noise during tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Create mock PrismaClient
export const mockPrismaClient = mockDeep<PrismaClient>();

// Make the mock available globally
(global as any).prisma = mockPrismaClient;
(global as any).mockPrismaClient = mockPrismaClient;