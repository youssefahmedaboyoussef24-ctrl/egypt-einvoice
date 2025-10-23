export enum Permission {
  CREATE_INVOICE = 'create:invoice',
  READ_INVOICE = 'read:invoice',
  UPDATE_INVOICE = 'update:invoice',
  DELETE_INVOICE = 'delete:invoice',
  SUBMIT_INVOICE = 'submit:invoice',
  CANCEL_INVOICE = 'cancel:invoice',
  
  CREATE_USER = 'create:user',
  READ_USER = 'read:user',
  UPDATE_USER = 'update:user',
  DELETE_USER = 'delete:user',
  
  CREATE_ROLE = 'create:role',
  READ_ROLE = 'read:role',
  UPDATE_ROLE = 'update:role',
  DELETE_ROLE = 'delete:role',
  
  CREATE_COMPANY = 'create:company',
  READ_COMPANY = 'read:company',
  UPDATE_COMPANY = 'update:company',
  DELETE_COMPANY = 'delete:company',
  
  MANAGE_SETTINGS = 'manage:settings',
  VIEW_REPORTS = 'view:reports',
  EXPORT_DATA = 'export:data',
  IMPORT_DATA = 'import:data',
  
  SYSTEM_ADMIN = 'admin:system'
}