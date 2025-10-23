export enum ERPProvider {
  SAP = 'SAP',
  ORACLE = 'ORACLE',
  DYNAMICS = 'DYNAMICS',
}

export interface ERPConfig {
  provider: ERPProvider;
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  options?: Record<string, any>;
}

export interface ERPSyncConfig {
  autoSync: boolean;
  syncInterval: number; // بالدقائق
  syncEntities: string[]; // e.g., ['invoices', 'customers', 'products']
}

export interface DataExportConfig {
  format: 'csv' | 'excel' | 'json';
  destination: string;
  compression: boolean;
  encryption: boolean;
  schedule?: string; // cron expression
}

export interface DataImportConfig {
  source: string;
  format: 'csv' | 'excel' | 'json';
  validation: boolean;
  duplicateHandling: 'skip' | 'update' | 'error';
}

export interface APIConfig {
  enabled: boolean;
  port: number;
  auth: {
    type: 'jwt' | 'apiKey';
    secret: string;
  };
  rateLimiting: {
    enabled: boolean;
    maxRequests: number;
    windowMs: number;
  };
}

export interface IntegrationConfig {
  erp: ERPConfig;
  sync: ERPSyncConfig;
  export: DataExportConfig;
  import: DataImportConfig;
  api: APIConfig;
}