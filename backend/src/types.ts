// ...existing code...

export interface LoggerConfig {
  level: string;
  format: string;
  output: string[];
}

export interface Logger {
  info(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  debug(message: string, meta?: any): void;
}

export interface ERPConfig {
  provider: string;
  url: string;
  credentials: {
    username: string;
    password: string;
  };
}

export interface SecurityConfig {
  jwtSecret: string;
  jwtExpiry: string;
  saltRounds: number;
}

export interface DatabaseConfig {
  url: string;
  ssl?: boolean;
  logging?: boolean;
}

export interface AppConfig {
  port: number;
  environment: string;
  database: DatabaseConfig;
  security: SecurityConfig;
  logger: LoggerConfig;
}

export interface UserPayload {
  id: number;
  email: string;
  // role: string;
  companyId?: number;
}