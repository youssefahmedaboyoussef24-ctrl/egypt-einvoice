
// Define local types/interfaces for User, Role, UserGroup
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

export interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserGroup {
  id: number;
  name: string;
  description: string | null;
  roles: RoleWithParsedPermissions[];
  users?: UserWithRolesAndGroups[];
  createdAt: Date;
}
import { Permission } from "./permissions";

// Extend base types from Prisma schema
export interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleWithParsedPermissions extends Role {
  parsedPermissions: Permission[];
  users?: User[];
  groups?: UserGroup[];
}

export interface UserWithRolesAndGroups {
  id: number;
  email: string;
  username: string;
  password: string;
  role: string;
  isActive: boolean;
  companyId: number | null;
  createdAt: Date;
  updatedAt: Date;
  userRoles?: Role[];
  userGroups?: UserGroup[];
}

export interface UserGroup {
  id: number;
  name: string;
  description: string | null;
  roles: RoleWithParsedPermissions[];
  users?: UserWithRolesAndGroups[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeRestriction {
  startHour: number;
  endHour: number;
  workingDays?: boolean;
}

export interface RuntimeRole extends Omit<Role, 'permissions'> {
  parsedPermissions: Permission[];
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
