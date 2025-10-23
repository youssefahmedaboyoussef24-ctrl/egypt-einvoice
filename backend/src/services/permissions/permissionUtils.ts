import { Permission } from './permissions';

export class PermissionUtils {
  static stringifyPermissions(permissions: Permission[]): string {
    return JSON.stringify(permissions);
  }

  static parsePermissions(permissionsString: string): Permission[] {
    try {
      const parsed = JSON.parse(permissionsString);
      if (Array.isArray(parsed)) {
        return parsed.filter(p => Object.values(Permission).includes(p));
      }
      return [];
    } catch {
      return [];
    }
  }

  static validatePermission(permission: string): permission is Permission {
    return Object.values(Permission).includes(permission as Permission);
  }

  static validatePermissions(permissions: string[]): Permission[] {
    return permissions.filter(p => PermissionUtils.validatePermission(p)) as Permission[];
  }
}