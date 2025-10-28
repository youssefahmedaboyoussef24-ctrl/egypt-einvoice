import { injectable, inject } from 'inversify';
import { PrismaClient } from '@prisma/client';
import logger from '../../config/logger';
import { Permission } from './permissions';
import { 
  PermissionConstraint,
  PermissionContext,
  Role,
  RoleWithParsedPermissions,
  UserGroup 
} from './types';
import { PermissionUtils } from './permissionUtils';

@injectable()
export class AdvancedPermissionsService {
  constructor(
    @inject('PrismaClient') private prismaClient: PrismaClient
  ) {}

  /**
   * يقوم بإنشاء دور جديد مع الصلاحيات المحددة
   */
  public async createRole(roleData: { 
    name: string; 
    description: string; 
    permissions: Permission[] 
  }): Promise<RoleWithParsedPermissions> {
    await this.validateRole(roleData);

    const role = await this.prismaClient.role.create({
      data: {
        name: roleData.name,
        description: roleData.description,
        permissions: PermissionUtils.stringifyPermissions(roleData.permissions)
      }
    });

    logger.info('تم إنشاء دور جديد', { roleId: role.id });

    return {
      ...role,
      parsedPermissions: roleData.permissions
    };
  }

  /**
   * يقوم بتحديث دور موجود
   */
  public async updateRole(
    id: number, 
    updates: { 
      name?: string; 
      description?: string; 
      permissions?: Permission[] 
    }
  ): Promise<RoleWithParsedPermissions> {
    const data: any = {};
    
    if (updates.name) {
      await this.validateRoleName(updates.name, id);
      data.name = updates.name;
    }
    
    if (updates.description) {
      data.description = updates.description;
    }
    
    if (updates.permissions) {
      data.permissions = PermissionUtils.stringifyPermissions(updates.permissions);
    }

    const role = await this.prismaClient.role.update({
      where: { id },
      data
    });

    logger.info('تم تحديث الدور', { roleId: id });

    return {
      ...role,
      parsedPermissions: updates.permissions || PermissionUtils.parsePermissions(role.permissions)
    };
  }

  /**
   * يقوم بحذف دور
   */
  public async deleteRole(id: number): Promise<void> {
    const role = await this.prismaClient.role.findUnique({
      where: { id },
      include: {
        users: true,
        groups: true
      }
    });

    if (!role) {
      throw new Error('الدور غير موجود');
    }

    if (role.users.length > 0 || role.groups.length > 0) {
      throw new Error('لا يمكن حذف الدور لأنه مستخدم');
    }

    await this.prismaClient.role.delete({
      where: { id }
    });

    logger.info('تم حذف الدور', { roleId: id });
  }

  /**
   * إنشاء مجموعة مستخدمين جديدة
   */
  public async createUserGroup(groupData: {
    name: string;
    description?: string;
    roleIds: number[];
  }): Promise<UserGroup> {
    await this.validateUserGroup(groupData);

    const group = await this.prismaClient.userGroup.create({
      data: {
        name: groupData.name,
        description: groupData.description,
        roles: {
          connect: groupData.roleIds.map(id => ({ id }))
        }
      },
      include: {
        roles: true
      }
    });

    logger.info('تم إنشاء مجموعة جديدة', { groupId: group.id });

    return {
      ...group,
      roles: group.roles.map(role => ({
        ...role,
        parsedPermissions: PermissionUtils.parsePermissions(role.permissions)
      }))
    };
  }

  /**
   * تحديث مجموعة مستخدمين
   */
  public async updateUserGroup(
    id: number,
    updates: {
      name?: string;
      description?: string;
      roleIds?: number[];
    }
  ): Promise<UserGroup> {
    const data: any = {};

    if (updates.name) {
      await this.validateGroupName(updates.name, id);
      data.name = updates.name;
    }

    if (updates.description !== undefined) {
      data.description = updates.description;
    }

    if (updates.roleIds) {
      await this.validateRoleIds(updates.roleIds);
      data.roles = {
        set: updates.roleIds.map(roleId => ({ id: roleId }))
      };
    }

    const group = await this.prismaClient.userGroup.update({
      where: { id },
      data,
      include: {
        roles: true
      }
    });

    logger.info('تم تحديث المجموعة', { groupId: id });

    return {
      ...group,
      roles: group.roles.map(role => ({
        ...role,
        parsedPermissions: PermissionUtils.parsePermissions(role.permissions)
      }))
    };
  }

  /**
   * حذف مجموعة مستخدمين
   */
  public async deleteUserGroup(id: number): Promise<void> {
    const group = await this.prismaClient.userGroup.findUnique({
      where: { id }
    });

    if (!group) {
      throw new Error('المجموعة غير موجودة');
    }

    await this.prismaClient.userGroup.delete({
      where: { id }
    });

    logger.info('تم حذف المجموعة', { groupId: id });
  }

  /**
   * إضافة صلاحيات للمستخدم
   */
  public async assignRoleToUser(userId: number, roleId: number): Promise<void> {
    await this.prismaClient.user.update({
      where: { id: userId },
      data: {
        userRoles: {
          connect: { id: roleId }
        }
      }
    });

    logger.info('تم إضافة دور للمستخدم', { userId, roleId });
  }

  /**
   * إزالة صلاحيات من المستخدم
   */
  public async removeRoleFromUser(userId: number, roleId: number): Promise<void> {
    await this.prismaClient.user.update({
      where: { id: userId },
      data: {
        userRoles: {
          disconnect: { id: roleId }
        }
      }
    });

    logger.info('تم إزالة دور من المستخدم', { userId, roleId });
  }

  /**
   * التحقق من صلاحيات المستخدم
   */
  public async hasPermission(
    userId: number,
    permission: Permission,
    context?: PermissionContext
  ): Promise<boolean> {
    try {
      const user = await this.prismaClient.user.findUnique({
        where: { id: userId },
        include: {
          userRoles: true
        }
      });

      if (!user) {
        return false;
      }

      for (const role of user.userRoles) {
        const permissions = PermissionUtils.parsePermissions(role.permissions);
        if (permissions.includes(permission)) {
          if (!context) {
            return true;
          }
          // إضافة المزيد من التحقق من السياق إذا لزم الأمر
          return true;
        }
      }

      return false;
    } catch (error) {
      logger.error('خطأ في التحقق من الصلاحيات', { userId, permission, error });
      return false;
    }
  }

  /**
   * الحصول على جميع صلاحيات المستخدم
   */
  public async getUserPermissions(userId: number): Promise<Permission[]> {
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
      return [];
    }

    const allPermissions = new Set<Permission>();
    
    // Get direct role permissions
    const rolePermissions = user.userRoles?.map(role => 
      PermissionUtils.parsePermissions(role.permissions)
    ).flat() || [];

    // Get permissions from user groups
    const groupPermissions = user.userGroups?.map(group => 
      group.roles.map(role => PermissionUtils.parsePermissions(role.permissions))
    ).flat(2) || [];

    [...rolePermissions, ...groupPermissions].forEach(p => allPermissions.add(p));

    return Array.from(allPermissions);
  }

  // Validation methods
  private async validateRole(roleData: { name: string; description: string; permissions: Permission[] }): Promise<void> {
    if (!roleData.name || roleData.name.length < 3) {
      throw new Error('اسم الدور يجب أن يكون 3 أحرف على الأقل');
    }

    if (roleData.permissions.length === 0) {
      throw new Error('يجب تحديد صلاحية واحدة على الأقل');
    }

    for (const permission of roleData.permissions) {
      if (!Object.values(Permission).includes(permission)) {
        throw new Error(`صلاحية غير صالحة: ${permission}`);
      }
    }

    await this.validateRoleName(roleData.name);
  }

  private async validateRoleName(name: string, excludeId?: number): Promise<void> {
    const existingRole = await this.prismaClient.role.findFirst({
      where: {
        name,
        id: excludeId ? { not: excludeId } : undefined
      }
    });

    if (existingRole) {
      throw new Error('يوجد دور بنفس الاسم');
    }
  }

  private async validateUserGroup(groupData: { name: string; description?: string; roleIds: number[] }): Promise<void> {
    if (!groupData.name || groupData.name.length < 3) {
      throw new Error('اسم المجموعة يجب أن يكون 3 أحرف على الأقل');
    }

    await this.validateGroupName(groupData.name);
    await this.validateRoleIds(groupData.roleIds);
  }

  private async validateGroupName(name: string, excludeId?: number): Promise<void> {
    const existingGroup = await this.prismaClient.userGroup.findFirst({
      where: {
        name,
        id: excludeId ? { not: excludeId } : undefined
      }
    });

    if (existingGroup) {
      throw new Error('يوجد مجموعة بنفس الاسم');
    }
  }

  private async validateRoleIds(roleIds: number[]): Promise<void> {
    const roles = await this.prismaClient.role.findMany({
      where: {
        id: {
          in: roleIds
        }
      }
    });

    if (roles.length !== roleIds.length) {
      throw new Error('بعض الأدوار المحددة غير موجودة');
    }
  }
}