import { PrismaClient } from '@prisma/client';

export interface DatabaseOptions {
  url?: string;
  ssl?: boolean;
  logging?: boolean;
}

export interface DatabaseService {
  prisma: PrismaClient;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getClient(): PrismaClient;
  query<T>(model: keyof PrismaClient, operation: string, args?: any): Promise<T>;
  transaction<T>(operations: (() => Promise<T>)[]): Promise<T[]>;
  findUnique<T>(model: keyof PrismaClient, args: any): Promise<T | null>;
  findMany<T>(model: keyof PrismaClient, args?: any): Promise<T[]>;
  create<T>(model: keyof PrismaClient, data: any): Promise<T>;
  update<T>(model: keyof PrismaClient, where: any, data: any): Promise<T>;
  delete<T>(model: keyof PrismaClient, where: any): Promise<T>;
  upsert<T>(model: keyof PrismaClient, where: any, create: any, update: any): Promise<T>;
}

export interface TransactionOperation<T> {
  model: keyof PrismaClient;
  operation: 'create' | 'update' | 'delete' | 'upsert';
  args: any;
  result?: T;
}