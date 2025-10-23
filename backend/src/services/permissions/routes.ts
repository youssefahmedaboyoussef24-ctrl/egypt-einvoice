import { Router } from 'express';
import { container } from '../../container';
import { PermissionsController } from './PermissionsController';
import { authMiddleware } from '../middleware/authMiddleware';
import { Permission } from './permissions';

const router = Router();
const controller = container.get<PermissionsController>('PermissionsController');

// التحقق من الصلاحيات للمسؤول
const adminCheck = authMiddleware([Permission.MANAGE_ROLES]);

// طرق التعامل مع الأدوار
router.post('/roles', adminCheck, (req, res) => controller.createRole(req, res));
router.put('/roles/:id', adminCheck, (req, res) => controller.updateRole(req, res));
router.delete('/roles/:id', adminCheck, (req, res) => controller.deleteRole(req, res));

// طرق التعامل مع مجموعات المستخدمين
router.post('/groups', adminCheck, (req, res) => controller.createUserGroup(req, res));
router.put('/groups/:id', adminCheck, (req, res) => controller.updateUserGroup(req, res));
router.delete('/groups/:id', adminCheck, (req, res) => controller.deleteUserGroup(req, res));

// طرق التعامل مع صلاحيات المستخدمين
router.post('/users/roles', adminCheck, (req, res) => controller.assignRoleToUser(req, res));
router.delete('/users/roles', adminCheck, (req, res) => controller.removeRoleFromUser(req, res));

// طرق الاستعلام عن الصلاحيات
router.get('/check', (req, res) => controller.checkPermission(req, res));
router.get('/users/:userId/permissions', (req, res) => controller.getUserPermissions(req, res));

export const permissionsRouter = router;