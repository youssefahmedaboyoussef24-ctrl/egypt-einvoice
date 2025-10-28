import { UserGroup, Role } from '../types';
import { AdvancedPermissionsService } from '../AdvancedPermissionsServiceV3';
import { PrismaClient } from '@prisma/client';
import { Permission } from '../permissions';
import { mock } from 'jest-mock-extended';

describe('AdvancedPermissionsService', () => {
  let service: AdvancedPermissionsService;
  let prisma: any;

  beforeEach(() => {
    prisma = require('jest-mock-extended').mockDeep();
    service = new AdvancedPermissionsService(prisma);
  });

  describe('createRole', () => {
    const roleData = {
      name: 'TestRole',
      description: 'Test Role Description',
      permissions: [Permission.USER]
    };

    it('should create a new role successfully', async () => {
      const mockRole = {
        id: 1,
        name: roleData.name,
        description: roleData.description,
        permissions: JSON.stringify(roleData.permissions),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.role.create as jest.Mock).mockResolvedValue(mockRole);

      const result = await service.createRole(roleData);

      expect(result).toEqual({
        ...mockRole,
        parsedPermissions: roleData.permissions
      });
    });

    it('should throw error for duplicate role name', async () => {
      (prisma.role.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        name: roleData.name,
        description: 'Existing role',
        permissions: '[]'
      });

      await expect(service.createRole(roleData)).rejects.toThrow('يوجد دور بنفس الاسم');
    });
  });

  describe('hasPermission', () => {
    const userId = 1;
    const userPermission = Permission.USER;

    it('should return true when user has permission directly', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: userId,
        userRoles: [{
          role: {
            permissions: JSON.stringify([userPermission])
          }
        }]
      });

      const result = await service.hasPermission(userId, userPermission);
      expect(result).toBe(true);
    });

    it('should return true when user has permission through group', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: userId,
        userRoles: []
      });

      (prisma.userGroup.findMany as jest.Mock).mockResolvedValue([{
        roles: [{
          permissions: JSON.stringify([userPermission])
        }]
      }]);

      const result = await service.hasPermission(userId, userPermission);
      expect(result).toBe(true);
    });

    it('should return false when user does not have permission', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: userId,
        userRoles: []
      });

      (prisma.userGroup.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.hasPermission(userId, userPermission);
      expect(result).toBe(false);
    });
  });
});