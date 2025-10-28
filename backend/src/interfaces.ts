
// Define a local User type or import from generated Prisma types if available
export interface User {
  id: number;
  email: string;
  username: string;
  password: string;
  isActive: boolean;
  companyId: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DatabaseService {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  findUser(id: number): Promise<User | null>;
    findUsers(options: { isActive?: boolean }): Promise<User[]>;
    createUser(data: Partial<User>): Promise<User>;
    updateUser(id: number, data: Partial<User>): Promise<User>;
    deleteUser(id: number): Promise<User>;
}

export interface Logger {
  error(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  info(message: string, meta?: any): void;
  debug(message: string, meta?: any): void;
  trace(message: string, meta?: any): void;
}

export interface Config {
  app: {
    port: number;
    host: string;
    env: string;
  };
  database: {
    url: string;
    logging: boolean;
  };
  auth: {
    secret: string;
    expiresIn: string;
  };
  logger: {
    level: string;
    file: string;
  };
}

export interface UserInput {
  username: string;
  email: string;
  password: string;
  role: string;
  isActive?: boolean;
  companyId?: number;
}

export interface RoleInput {
  name: string;
  permissions: string[];
}

export interface TokenPayload {
  id: number;
  role: string;
  companyId?: number;
}

export interface JWTService {
  sign(payload: TokenPayload): string;
  verify(token: string): TokenPayload;
}