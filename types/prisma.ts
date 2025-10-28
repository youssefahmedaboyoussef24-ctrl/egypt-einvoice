import { User as PrismaUser, Document, Invoice, Company } from '@prisma/client';

export type User = PrismaUser;
export type { Document, Invoice, Company };