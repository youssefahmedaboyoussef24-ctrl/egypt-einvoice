import { PrismaClient } from '@prisma/client';

export interface CustomPrismaClient extends PrismaClient {
  // Add any custom methods here
}