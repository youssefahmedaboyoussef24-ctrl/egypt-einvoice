"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.permissionsRouter = void 0;
var express_1 = require("express");
var container_1 = require("../../container");
var authMiddleware_1 = require("../middleware/authMiddleware");
var permissions_1 = require("./permissions");
var router = (0, express_1.Router)();
var controller = container_1.container.get('PermissionsController');
// التحقق من الصلاحيات للمسؤول
var adminCheck = (0, authMiddleware_1.authMiddleware)([permissions_1.Permission.MANAGE_ROLES]);
// طرق التعامل مع الأدوار
router.post('/roles', adminCheck, function (req, res) { return controller.createRole(req, res); });
router.put('/roles/:id', adminCheck, function (req, res) { return controller.updateRole(req, res); });
router.delete('/roles/:id', adminCheck, function (req, res) { return controller.deleteRole(req, res); });
// طرق التعامل مع مجموعات المستخدمين
router.post('/groups', adminCheck, function (req, res) { return controller.createUserGroup(req, res); });
router.put('/groups/:id', adminCheck, function (req, res) { return controller.updateUserGroup(req, res); });
router.delete('/groups/:id', adminCheck, function (req, res) { return controller.deleteUserGroup(req, res); });
// طرق التعامل مع صلاحيات المستخدمين
router.post('/users/roles', adminCheck, function (req, res) { return controller.assignRoleToUser(req, res); });
router.delete('/users/roles', adminCheck, function (req, res) { return controller.removeRoleFromUser(req, res); });
// طرق الاستعلام عن الصلاحيات
router.get('/check', function (req, res) { return controller.checkPermission(req, res); });
router.get('/users/:userId/permissions', function (req, res) { return controller.getUserPermissions(req, res); });
exports.permissionsRouter = router;
