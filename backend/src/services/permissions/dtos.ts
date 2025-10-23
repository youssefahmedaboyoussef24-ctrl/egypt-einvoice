import { Permission } from './permissions';

// أنواع التصاريح للواجهة الأمامية
export interface PermissionDTO {
  type: Permission;
  granted: boolean;
  constraints?: PermissionConstraintDTO;
}

export interface PermissionConstraintDTO {
  resourceIds?: number[];
  maxAmount?: number;
  timeRestriction?: {
    startHour: number;
    endHour: number;
    workingDaysOnly: boolean;
  };
}

// أنواع الأدوار للواجهة الأمامية
export interface RoleDTO {
  id: number;
  name: string;
  description: string;
  permissions: Permission[];
  isSystem?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserGroupDTO {
  id: number;
  name: string;
  description?: string;
  roles: RoleDTO[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

// أنواع الطلبات للواجهة الأمامية
export interface CreateRoleRequest {
  name: string;
  description: string;
  permissions: Permission[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissions?: Permission[];
}

export interface CreateUserGroupRequest {
  name: string;
  description?: string;
  roleIds: number[];
}

export interface UpdateUserGroupRequest {
  name?: string;
  description?: string;
  roleIds?: number[];
}