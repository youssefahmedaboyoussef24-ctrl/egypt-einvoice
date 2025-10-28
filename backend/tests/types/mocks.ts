import type { PrismaClient } from '@prisma/client';
import type { Mock } from 'jest-mock';

export interface MockedFunction<T extends (...args: any[]) => any> extends Mock<ReturnType<T>, Parameters<T>> {}

export type DeepMockProxy<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any
    ? MockedFunction<T[K]>
    : T[K] extends object
    ? DeepMockProxy<T[K]>
    : T[K];
};

export type MockPrismaClient = DeepMockProxy<PrismaClient>;