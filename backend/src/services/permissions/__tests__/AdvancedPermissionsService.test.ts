import { AdvancedPermissionsService } from '../AdvancedPermissionsServiceV2';
import { PrismaClient } from '@prisma/client';
import { Permission } from '../permissions';
import { DeepMockProxy, mockDeep } from 'jest-mock-extended';
import { SecureLocalStorageService } from '../../storage/SecureLocalStorageService';

describe('AdvancedPermissionsService', () => {
  let service: AdvancedPermissionsService;
  let prisma: DeepMockProxy<PrismaClient>;

  beforeEach(() => {
    prisma = mockDeep<PrismaClient>();
    const storage = mockDeep<SecureLocalStorageService>();
    service = new AdvancedPermissionsService(prisma as any);
  });

  describe('createRole', () => {
    const roleData = {
      name: 'TestRole',
      description: 'Test Role Description',
      permissions: [Permission.VIEW_INVOICE, Permission.CREATE_INVOICE]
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

      prisma.role.create.mockResolvedValue(mockRole);

      const result = await service.createRole(roleData);

      expect(result).toEqual({
        ...mockRole,
        parsedPermissions: roleData.permissions
      });
      expect(prisma.role.create).toHaveBeenCalledWith({
        data: {
          name: roleData.name,
          description: roleData.description,
          permissions: JSON.stringify(roleData.permissions)
        }
      });
    });

    it('should throw error for duplicate role name', async () => {
      prisma.role.findFirst.mockResolvedValue({
        id: 2,
        name: roleData.name,
        description: roleData.description,
        permissions: JSON.stringify(roleData.permissions),
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await expect(service.createRole(roleData)).rejects.toThrow('يوجد دور بنفس الاسم');
    });
  });

  describe('hasPermission', () => {
    const userId = 1;
    const permission = Permission.VIEW_INVOICE;

    it('should return true when user has permission', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: userId,
        userRoles: [{
          role: {
            permissions: JSON.stringify([permission])
          }
        }]
      } as any);

      const result = await service.hasPermission(userId, permission);
      expect(result).toBe(true);
    });

    it('should return false when user does not have permission', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: userId,
        userRoles: [{
          role: {
            permissions: JSON.stringify([Permission.CREATE_INVOICE])
          }
        }]
      } as any);

      const result = await service.hasPermission(userId, permission);
      expect(result).toBe(false);
    });
  });

  describe('getUserPermissions', () => {
    const userId = 1;

    it('should return all user permissions without duplicates', async () => {
      const permissions = [
        Permission.VIEW_INVOICE,
        Permission.CREATE_INVOICE,
        Permission.VIEW_INVOICE // duplicate
      ];

      prisma.user.findUnique.mockResolvedValue({
        id: userId,
        userRoles: [
          {
            role: {
              permissions: JSON.stringify([permissions[0], permissions[1]])
            }
          },
          {
            role: {
              permissions: JSON.stringify([permissions[2]])
            }
          }
        ]
      } as any);

      const result = await service.getUserPermissions(userId);
      expect(result).toEqual([Permission.VIEW_INVOICE, Permission.CREATE_INVOICE]);
      expect(result.length).toBe(2); // No duplicates
    });
  });
});