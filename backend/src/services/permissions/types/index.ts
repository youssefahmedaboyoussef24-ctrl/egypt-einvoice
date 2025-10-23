import { Permission } from './permissions';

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
  type?: 'direct' | 'group';
  resource?: string;
  action?: string;
  companyIds?: number[];
  maxAmount?: number;
  timeRestriction?: TimeRestriction;
  requiresApproval?: boolean;
  customFields?: Record<string, any>;
  condition?: Record<string, any>;
}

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
}

export interface UserGroup {
  id: number;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  roles: RoleWithParsedPermissions[];
}

export interface User {
  id: number;
  email: string;
  username: string;
  role: string;
  isActive: boolean;
  companyId?: number;
  userRoles: UserRole[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRole {
  userId: number;
  roleId: number;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}