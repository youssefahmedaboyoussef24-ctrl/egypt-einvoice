import { Permission } from "./permissions";
import type { PrismaClient } from "@prisma/client";

// Base types from Prisma schema
export interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string; // JSON string of Permission[]
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleWithParsedPermissions extends Role {
  parsedPermissions: Permission[]; // Runtime-parsed permissions from JSON string
}

export interface User {
  id: number;
  email: string;
  username: string;
  password: string;
  role: string;
  isActive: boolean;
  companyId?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserWithRolesAndGroups extends User {
  userRoles?: RoleWithParsedPermissions[];
  userGroups?: UserGroup[];
}

export interface UserGroup {
  id: number;
  name: string;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
  roles: RoleWithParsedPermissions[];
  users?: UserWithRolesAndGroups[];
}

export interface TimeRestriction {
  startHour: number;
  endHour: number;
  workingDays?: boolean;
}

export interface PermissionContext {
  userId: string;
  companyId?: number;
  amount?: number;
  timeStamp?: Date;
  resource?: string;
  action?: string;
}

export interface PermissionConstraint {
  type?: "direct" | "group";
  resource?: string;
  action?: string;
  companyIds?: number[];
  maxAmount?: number;
  timeRestriction?: TimeRestriction;
  requiresApproval?: boolean;
  customFields?: Record<string, any>;
  condition?: Record<string, any>;
  source?: {
    type: "role" | "group";
    id: number;
  };
}

export type PermissionMap = Map<Permission, PermissionConstraint>;
