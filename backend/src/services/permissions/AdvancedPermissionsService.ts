import logger from '../../config/logger';
import { SecureLocalStorageService } from '../storage/SecureLocalStorageService';
import type { PrismaClient } from '@prisma/client';
import { injectable, inject } from 'inversify';
import type { 
  PermissionConstraint,
  PermissionContext,
  RoleWithParsedPermissions,
  UserWithRolesAndGroups,
  RuntimeRole,
  UserGroup
} from './types';
import { Permission } from './permissions';
import { getErrorMessage } from '../../utils/errorHelper';
import { PermissionUtils } from './PermissionUtils';

@injectable()
export class AdvancedPermissionsService {
  private roles = new Map<number, RuntimeRole>();
  private userGroups = new Map<number, UserGroup>();
  private userPermissions = new Map<string, Map<Permission, PermissionConstraint>>();
  
  private static instance: AdvancedPermissionsService | null = null;
  
  public static setInstance(instance: AdvancedPermissionsService): void {
    AdvancedPermissionsService.instance = instance;
  }
  
  constructor(
    @inject('PrismaClient') private readonly prismaClient: PrismaClient,
    @inject('SecureLocalStorageService') private readonly storage: SecureLocalStorageService
  ) {
    if (!AdvancedPermissionsService.instance) {
      AdvancedPermissionsService.setInstance(this);
    }
  }

  public static getInstance(): AdvancedPermissionsService {
    if (!AdvancedPermissionsService.instance) {
      throw new Error('AdvancedPermissionsService not initialized');
    }
    return AdvancedPermissionsService.instance;
  }

  private async getPermissionConstraint(roleId: number, permission: Permission): Promise<PermissionConstraint | null> {
    try {
      const role = await this.prismaClient.role.findUnique({
        where: { id: roleId },
        select: {
          permissions: true
        }
      });
      
      if (!role) return null;
      
      const parsedPermissions = JSON.parse(role.permissions) as Record<string, PermissionConstraint>;
      return parsedPermissions[permission] || null;
    } catch (error: unknown) {
      const errorMsg = getErrorMessage(error);
      logger.error('Failed to parse role constraints', { roleId, error: errorMsg });
      return null;
    }
  }

  public async initialize(): Promise<void> {
    try {
      await Promise.all([
        this.loadRoles(),
        this.loadUserGroups(),
        this.loadUserPermissions()
      ]);
      logger.info('Permission system initialized successfully');
    } catch (error: unknown) {
      const errorMsg = getErrorMessage(error);
      logger.error('Failed to initialize permission system', { error: errorMsg });
      throw error;
    }
  }

  private async loadRoles(): Promise<void> {
    try {
      const roles = await this.prismaClient.role.findMany({
        select: {
          id: true,
          name: true,
          description: true,
          permissions: true,
          createdAt: true,
          updatedAt: true
        }
      });
      
      this.roles.clear();
      for (const role of roles) {
        try {
          const parsedPermissions = JSON.parse(role.permissions) as Permission[];
          this.roles.set(role.id, {
            ...role,
            parsedPermissions,
            createdAt: role.createdAt,
            updatedAt: role.updatedAt
          });
        } catch (error: unknown) {
          const errorMsg = getErrorMessage(error);
          logger.error('Failed to parse role permissions', { roleId: role.id, error: errorMsg });
        }
      }
    } catch (error: unknown) {
      const errorMsg = getErrorMessage(error);
      logger.error('Failed to load roles', { error: errorMsg });
      throw error;
    }
  }

  private async loadUserGroups(): Promise<void> {
    try {
      const groups = await this.prismaClient.userGroup.findMany({
        include: {
          roles: {
            select: {
              id: true,
              name: true,
              description: true,
              permissions: true,
              createdAt: true,
              updatedAt: true
            }
          }
        }
      });

      this.userGroups.clear();
      for (const group of groups) {
        try {
          this.userGroups.set(group.id, {
            id: group.id,
            name: group.name,
            description: group.description || undefined,
            roles: group.roles.map(role => ({
              ...role,
              parsedPermissions: PermissionUtils.parsePermissions(role.permissions)
            })),
            createdAt: group.createdAt,
            updatedAt: group.updatedAt
          });
        } catch (error: unknown) {
          const errorMsg = getErrorMessage(error);
          logger.error('Failed to process user group', { groupId: group.id, error: errorMsg });
        }
      }
    } catch (error: unknown) {
      const errorMsg = getErrorMessage(error);
      logger.error('Failed to load user groups', { error: errorMsg });
      throw error;
    }
  }

  private async loadPermissionsForUser(userId: number): Promise<Map<Permission, PermissionConstraint>> {
    try {
      const user = await this.prismaClient.user.findUnique({
        where: { id: userId },
        include: {
          userRoles: true,
          userGroups: {
            include: {
              roles: true
            }
          }
        }
      });

      if (!user) {
        logger.warn('User not found while loading permissions', { userId });
        return new Map<Permission, PermissionConstraint>();
      }

      const permissionMap = new Map<Permission, PermissionConstraint>();

      // Add base permissions based on user role if applicable
      if (user.role === 'USER' && Permission.USER) {
        permissionMap.set(Permission.USER, { type: 'direct' });
      }

      // Process roles
      for (const role of user.userRoles) {
        try {
          const rolePermissions = PermissionUtils.parsePermissions(role.permissions);
          for (const permission of rolePermissions) {
            const constraint = await this.getPermissionConstraint(role.id, permission);
            if (constraint) {
              if (!permissionMap.has(permission)) {
                permissionMap.set(permission, {
                  ...constraint,
                  type: 'direct',
                  source: { type: 'role', id: role.id }
                });
              } else {
                // Merge constraints if permission already exists
                const existing = permissionMap.get(permission)!;
                permissionMap.set(permission, this.mergeConstraints(existing, {
                  ...constraint,
                  type: 'direct',
                  source: { type: 'role', id: role.id }
                }));
              }
            }
          }
        } catch (error: unknown) {
          const errorMsg = getErrorMessage(error);
          logger.error('Failed to process role permissions', { roleId: role.id, error: errorMsg });
        }
      }

      // Process groups
      for (const group of user.userGroups) {
        for (const role of group.roles) {
          try {
            const rolePermissions = PermissionUtils.parsePermissions(role.permissions);
            for (const permission of rolePermissions) {
              const constraint = await this.getPermissionConstraint(role.id, permission);
              if (constraint) {
                if (!permissionMap.has(permission)) {
                  permissionMap.set(permission, {
                    ...constraint,
                    type: 'group',
                    source: { type: 'group', id: group.id }
                  });
                } else {
                  const existing = permissionMap.get(permission)!;
                  permissionMap.set(permission, this.mergeConstraints(existing, {
                    ...constraint,
                    type: 'group',
                    source: { type: 'group', id: group.id }
                  }));
                }
              }
            }
          } catch (error: unknown) {
            const errorMsg = getErrorMessage(error);
            logger.error('Failed to process group role permissions', {
              roleId: role.id,
              groupId: group.id,
              error: errorMsg
            });
          }
        }
      }

      return permissionMap;
    } catch (error: unknown) {
      const errorMsg = getErrorMessage(error);
      logger.error('Failed to load permissions for user', { userId, error: errorMsg });
      throw error;
    }
  }

  private mergeConstraints(a: PermissionConstraint, b: PermissionConstraint): PermissionConstraint {
    return {
      type: 'direct',
      resource: a.resource || b.resource,
      action: a.action || b.action,
      maxAmount: Math.max(a.maxAmount || 0, b.maxAmount || 0),
      companyIds: [...new Set([...(a.companyIds || []), ...(b.companyIds || [])])],
      timeRestriction: a.timeRestriction || b.timeRestriction,
      condition: { ...(a.condition || {}), ...(b.condition || {}) },
      source: b.source // Prefer the newest source
    };
  }

  public async hasPermission(userId: number, permission: Permission, context?: PermissionContext): Promise<boolean> {
    try {
      const userPermissions = this.userPermissions.get(userId.toString());
      if (!userPermissions) {
        await this.loadUserPermissions(userId);
      }
      
      const constraint = this.userPermissions.get(userId.toString())?.get(permission);
      if (!constraint) {
        return false;
      }

      return this.validateConstraint(constraint, context);
    } catch (error: unknown) {
      const errorMsg = getErrorMessage(error);
      logger.error('Error checking permission', { userId, permission, error: errorMsg });
      return false;
    }
  }
}