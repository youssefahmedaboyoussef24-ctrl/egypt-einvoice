"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Permission = void 0;
var Permission;
(function (Permission) {
    // صلاحية المستخدم الأساسية
    Permission["USER"] = "user";
    // صلاحيات إدارة المستخدمين
    Permission["MANAGE_USERS"] = "manage_users";
    Permission["VIEW_USERS"] = "view_users";
    // صلاحيات إدارة الشركات
    Permission["MANAGE_COMPANIES"] = "manage_companies";
    Permission["VIEW_COMPANIES"] = "view_companies";
    // صلاحيات الفواتير
    Permission["CREATE_INVOICE"] = "create_invoice";
    Permission["EDIT_INVOICE"] = "edit_invoice";
    Permission["DELETE_INVOICE"] = "delete_invoice";
    Permission["VIEW_INVOICE"] = "view_invoice";
    Permission["SUBMIT_INVOICE"] = "submit_invoice";
    // صلاحيات التقارير والإحصائيات
    Permission["VIEW_REPORTS"] = "view_reports";
    Permission["EXPORT_REPORTS"] = "export_reports";
    // صلاحيات إدارة النظام
    Permission["MANAGE_SETTINGS"] = "manage_settings";
    Permission["MANAGE_ROLES"] = "manage_roles";
})(Permission || (exports.Permission = Permission = {}));
