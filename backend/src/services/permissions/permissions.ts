export enum Permission {
  // صلاحية المستخدم الأساسية
  USER = 'user',
  
  // صلاحيات إدارة المستخدمين
  MANAGE_USERS = 'manage_users',
  VIEW_USERS = 'view_users',
  
  // صلاحيات إدارة الشركات
  MANAGE_COMPANIES = 'manage_companies',
  VIEW_COMPANIES = 'view_companies',
  
  // صلاحيات الفواتير
  CREATE_INVOICE = 'create_invoice',
  EDIT_INVOICE = 'edit_invoice',
  DELETE_INVOICE = 'delete_invoice',
  VIEW_INVOICE = 'view_invoice',
  SUBMIT_INVOICE = 'submit_invoice',
  
  // صلاحيات التقارير والإحصائيات
  VIEW_REPORTS = 'view_reports',
  EXPORT_REPORTS = 'export_reports',
  
  // صلاحيات إدارة النظام
  MANAGE_SETTINGS = 'manage_settings',
  MANAGE_ROLES = 'manage_roles'
}