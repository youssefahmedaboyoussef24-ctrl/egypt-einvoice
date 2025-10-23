import { Settings } from '@prisma/client';

export type MockSettings = Partial<Settings> & {
  id: number;
  apiVersion: string;
  token?: string;
  tokenExpiry?: Date;
  clientId?: string;
  clientSecret?: string;
  companyName?: string;
  companyAddress?: string;
  taxNumber?: string;
};