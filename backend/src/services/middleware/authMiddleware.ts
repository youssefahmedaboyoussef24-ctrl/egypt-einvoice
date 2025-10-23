import { injectable } from 'inversify';
import { NextFunction, Request, Response } from 'express';
import { Permission } from '../permissions/permissions';
import { AdvancedPermissionsService } from '../permissions/AdvancedPermissionsServiceV2';
import { container } from '../../container';

@injectable()
export class AuthMiddleware {
  constructor(private permissionsService: AdvancedPermissionsService) {}

  public checkPermissions(requiredPermissions: Permission[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        const user = req.user;
        if (!user || !user.id) {
          return res.status(401).json({ message: 'غير مصرح' });
        }

        for (const permission of requiredPermissions) {
          const hasPermission = await this.permissionsService.hasPermission(
            user.id,
            permission
          );

          if (!hasPermission) {
            return res.status(403).json({ 
              message: 'ليس لديك الصلاحيات الكافية',
              requiredPermission: permission 
            });
          }
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }
}

// Middleware factory
export const authMiddleware = (requiredPermissions: Permission[]) => {
  const middleware = container.get<AuthMiddleware>('AuthMiddleware');
  return middleware.checkPermissions(requiredPermissions);
};