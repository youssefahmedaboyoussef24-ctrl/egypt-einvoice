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

@injectable()
export class AdvancedPermissionsService {
  private roles = new Map<number, RoleWithParsedPermissions>();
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

  public async initialize(): Promise<void> {
    try {
      await Promise.all([
        this.loadRoles(),
        this.loadUserGroups(),
        this.loadUserPermissions()
      ]);
      logger.info('Permission system initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize permission system', { error });
      throw error;
    }
  }

  private async loadRoles(): Promise<void> {
    const roles = await this.prismaClient.role.findMany({
      include: { 
        users: {
          include: { userRoles: true, userGroups: true }
        },
        userGroups: {
          include: { roles: true, users: true }
        }
      }
    });
    
    this.roles.clear();
    for (const role of roles) {
      try {
        const parsedPermissions = JSON.parse(role.permissions) as Permission[];
        this.roles.set(role.id, {
          ...role,
          parsedPermissions,
          users: [],
          groups: []
        });
      } catch (error) {
        logger.error('Failed to parse role permissions', { roleId: role.id, error });
      }
    }
  }

  private async loadUserGroups(): Promise<void> {
    const groups = await this.prismaClient.userGroup.findMany({
      include: {
        roles: {
          include: { users: true, userGroups: true }
        },
        users: {
          include: { userRoles: true, userGroups: true }
        }
      }
    });
    
    this.userGroups.clear();
    for (const group of groups) {
      try {
        const roles = group.roles.map(role => ({
          ...role,
          parsedPermissions: JSON.parse(role.permissions) as Permission[],
          users: [],
          groups: []
        }));

        this.userGroups.set(group.id, {
          ...group,
          roles
        });
      } catch (error) {
        logger.error('Failed to process user group', { groupId: group.id, error });
      }
    }
  }

  private async loadPermissionsForUser(userId: number): Promise<Map<Permission, PermissionConstraint>> {
    const user = await this.prismaClient.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        userRoles: {
          include: {
            role: true
          }
        },
        userGroups: {
          include: {
            roles: true
          }
        }
      }
    });

    if (!user) {
      return new Map<Permission, PermissionConstraint>();
    }

    const permissionMap = new Map<Permission, PermissionConstraint>();
    
    // Add base role permissions
    if (user.role === 'USER') {
      const userPermissions = [Permission.USER];
      userPermissions.forEach(permission => {
        if (!permissionMap.has(permission)) {
          permissionMap.set(permission, { type: 'direct' });
        }
      });
    }

    // Add permissions from user roles
    for (const roleUser of user.userRoles) {
      try {
        const parsedPermissions = JSON.parse(roleUser.role.permissions) as Permission[];
        parsedPermissions.forEach(permission => {
          if (!permissionMap.has(permission)) {
            permissionMap.set(permission, { type: 'direct' });
          }
        });
      } catch (error) {
        logger.error('Failed to parse role permissions', { roleId: roleUser.roleId, error });
      }
    }

    // Add permissions from user groups and their roles
    for (const group of user.userGroups) {
      for (const role of group.roles) {
        try {
          const parsedPermissions = JSON.parse(role.permissions) as Permission[];
          parsedPermissions.forEach(permission => {
            if (!permissionMap.has(permission)) {
              permissionMap.set(permission, { type: 'group' });
            }
          });
        } catch (error) {
          logger.error('Failed to parse group role permissions', { roleId: role.id, groupId: group.id, error });
        }
      }
    }

    return permissionMap;
  }

  private async loadUserPermissions(userId?: number): Promise<void> {
    if (userId) {
      const permissions = await this.loadPermissionsForUser(userId);
      this.userPermissions.set(userId.toString(), permissions);
    } else {
      const users = await this.prismaClient.user.findMany({
        select: { id: true }
      });
      await Promise.all(
        users.map(async (user) => {
          const permissions = await this.loadPermissionsForUser(user.id);
          this.userPermissions.set(user.id.toString(), permissions);
        })
      );
    }
  }

  public async hasPermission(userId: number, permission: Permission, context?: PermissionContext): Promise<boolean> {
    const userPermissions = this.userPermissions.get(userId.toString());
    if (!userPermissions) {
      await this.loadUserPermissions(userId);
      return this.hasPermission(userId, permission, context);
    }

    const constraint = userPermissions.get(permission);
    if (!constraint) {
      return false;
    }

    return this.validateConstraint(constraint, context);
  }

  private async validateConstraint(constraint: PermissionConstraint, context?: PermissionContext): Promise<boolean> {
    if (!context) {
      return true;
    }

    // Check company restrictions
    if (constraint.companyIds && context.companyId) {
      if (!constraint.companyIds.includes(context.companyId)) {
        return false;
      }
    }

    // Check amount restrictions
    if (constraint.maxAmount && context.amount) {
      if (context.amount > constraint.maxAmount) {
        return false;
      }
    }

    // Check time restrictions
    if (constraint.timeRestriction) {
      const now = context.timeStamp || new Date();
      const hour = now.getHours();
      const isWorkingDay = !constraint.timeRestriction.workingDays ||
        (now.getDay() !== 0 && now.getDay() !== 6);

      if (!isWorkingDay || 
          hour < constraint.timeRestriction.startHour ||
          hour >= constraint.timeRestriction.endHour) {
        return false;
      }
    }

    // Check resource and action restrictions
    if (constraint.resource && context.resource) {
      if (constraint.resource !== context.resource) {
        return false;
      }
    }

    if (constraint.action && context.action) {
      if (constraint.action !== context.action) {
        return false;
      }
    }

    return true;
  }

  public async getRolePermissions(roleId: number): Promise<Permission[]> {
    const role = this.roles.get(roleId);
    return role?.parsedPermissions || [];
  }

  public async getEffectivePermissions(userId: number): Promise<Permission[]> {
    const userPermissions = this.userPermissions.get(userId.toString());
    if (!userPermissions) {
      await this.loadUserPermissions(userId);
      return this.getEffectivePermissions(userId);
    }
    return Array.from(userPermissions.keys());
  }

  private async validateRole(role: RuntimeRole): Promise<void> {
    for (const permission of role.parsedPermissions) {
      if (!Object.values(Permission).includes(permission)) {
        throw new Error(`Invalid permission: ${permission}`);
      }
    }
  }
}