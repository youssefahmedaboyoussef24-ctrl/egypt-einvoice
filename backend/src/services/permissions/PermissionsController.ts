import { injectable, inject } from 'inversify';
import { Request, Response } from 'express';
import { AdvancedPermissionsService } from './AdvancedPermissionsServiceV2';
import { Permission } from './permissions';
import { 
  CreateRoleRequest, 
  UpdateRoleRequest,
  CreateUserGroupRequest,
  UpdateUserGroupRequest
} from './dtos';

@injectable()
export class PermissionsController {
  constructor(
    @inject('PermissionsService') private permissionsService: AdvancedPermissionsService
  ) {}

  // إدارة الأدوار
  public async createRole(req: Request, res: Response): Promise<void> {
    try {
      const roleData = req.body as CreateRoleRequest;
      const role = await this.permissionsService.createRole(roleData);
      res.status(201).json(role);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async updateRole(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      const updates = req.body as UpdateRoleRequest;
      const role = await this.permissionsService.updateRole(id, updates);
      res.json(role);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async deleteRole(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      await this.permissionsService.deleteRole(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  // إدارة مجموعات المستخدمين
  public async createUserGroup(req: Request, res: Response): Promise<void> {
    try {
      const groupData = req.body as CreateUserGroupRequest;
      const group = await this.permissionsService.createUserGroup(groupData);
      res.status(201).json(group);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async updateUserGroup(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      const updates = req.body as UpdateUserGroupRequest;
      const group = await this.permissionsService.updateUserGroup(id, updates);
      res.json(group);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async deleteUserGroup(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      await this.permissionsService.deleteUserGroup(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  // إدارة صلاحيات المستخدمين
  public async assignRoleToUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId, roleId } = req.body;
      await this.permissionsService.assignRoleToUser(Number(userId), Number(roleId));
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async removeRoleFromUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId, roleId } = req.body;
      await this.permissionsService.removeRoleFromUser(Number(userId), Number(roleId));
      res.status(204).send();
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async checkPermission(req: Request, res: Response): Promise<void> {
    try {
      const { userId, permission } = req.query;
      const hasPermission = await this.permissionsService.hasPermission(
        Number(userId),
        permission as Permission
      );
      res.json({ hasPermission });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }

  public async getUserPermissions(req: Request, res: Response): Promise<void> {
    try {
      const userId = Number(req.params.userId);
      const permissions = await this.permissionsService.getUserPermissions(userId);
      res.json(permissions);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'حدث خطأ داخلي' });
      }
    }
  }
}