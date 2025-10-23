import { PrismaClient, Role, UserGroup, User } from '@prisma/client';

export interface UserRole {
  id: number;
  userId: number;
  roleId: number;
  permissions: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleWithConstraints extends Role {
  constraints: Record<string, any>;
}

export interface CustomPrismaClient extends PrismaClient {
  role: PrismaClient['role'];
  userRole: {
    findFirst: (args: any) => Promise<UserRole | null>;
    create: (args: any) => Promise<UserRole>;
    deleteMany: (args: any) => Promise<{ count: number }>;
  };
  userGroup: PrismaClient['userGroup'];
}

export { Role, UserGroup, User };