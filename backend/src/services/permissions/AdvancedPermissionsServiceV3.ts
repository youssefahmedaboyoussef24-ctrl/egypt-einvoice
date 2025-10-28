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

    return {
      ...role,
      parsedPermissions: roleData.permissions
    };
  }

  /**
   * يقوم بالتحقق من وجود صلاحية معينة لمستخدم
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
          userRoles: {
            select: {
              permissions: true
            }
          }
        }
      });

      if (!user) {
        return false;
      }

      // فحص صلاحيات الأدوار المباشرة
      for (const role of user.userRoles) {
        const permissions = JSON.parse(role.permissions) as Permission[];
        if (permissions.includes(permission)) {
          return true;
        }
      }

      // فحص صلاحيات المجموعات
      const userGroups = await this.prismaClient.userGroup.findMany({
        where: {
          users: {
            some: {
              id: userId
            }
          }
        },
        include: {
          roles: true
        }
      });

      for (const group of userGroups) {
        for (const role of group.roles) {
          const permissions = JSON.parse(role.permissions) as Permission[];
          if (permissions.includes(permission)) {
            return true;
          }
        }
      }

      return false;
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      logger.error('خطأ في التحقق من الصلاحيات', {
        userId,
        permission,
        error: errorMsg
      });
      return false;
    }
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

    return {
      ...group,
      description: group.description === null ? null : group.description,
      roles: group.roles.map(role => ({
        ...role,
        parsedPermissions: JSON.parse(role.permissions) as Permission[]
      }))
    };
  }

  private async validateRole(roleData: {
    name: string;
    description: string;
    permissions: Permission[];
  }): Promise<void> {
    if (!roleData.name || roleData.name.length < 3) {
      throw new Error('اسم الدور يجب أن يكون 3 أحرف على الأقل');
    }

    const existingRole = await this.prismaClient.role.findUnique({
      where: { name: roleData.name }
    });

    if (existingRole) {
      throw new Error('يوجد دور بنفس الاسم');
    }

    for (const permission of roleData.permissions) {
      if (!Object.values(Permission).includes(permission)) {
        throw new Error(`صلاحية غير صالحة: ${permission}`);
      }
    }
  }

  private async validateUserGroup(groupData: {
    name: string;
    description?: string;
    roleIds: number[];
  }): Promise<void> {
    if (!groupData.name || groupData.name.length < 3) {
      throw new Error('اسم المجموعة يجب أن يكون 3 أحرف على الأقل');
    }

    const existingGroup = await this.prismaClient.userGroup.findUnique({
      where: { name: groupData.name }
    });

    if (existingGroup) {
      throw new Error('يوجد مجموعة بنفس الاسم');
    }

    const roles = await this.prismaClient.role.findMany({
      where: {
        id: {
          in: groupData.roleIds
        }
      }
    });

    if (roles.length !== groupData.roleIds.length) {
      throw new Error('بعض الأدوار المحددة غير موجودة');
    }
  }
}