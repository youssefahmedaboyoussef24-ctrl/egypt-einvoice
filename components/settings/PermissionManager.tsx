import React, { useState, useEffect, useCallback } from 'react';
import {
  Permission,
  Role,
  UserGroup,
  AdvancedPermissionsService
} from '../backend/src/services/permissions/AdvancedPermissionsService';
import { Button } from './Button';
import { Input } from './Input';

interface PermissionManagerProps {
  permissionsService: AdvancedPermissionsService;
}

export const PermissionManager: React.FC<PermissionManagerProps> = ({
  permissionsService
}) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [groups, setGroups] = useState<UserGroup[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<UserGroup | null>(null);
  const [editMode, setEditMode] = useState<'role' | 'group' | null>(null);
  const [loading, setLoading] = useState(true);

  // تحميل البيانات
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [rolesData, groupsData] = await Promise.all([
        permissionsService.getAllRoles(),
        permissionsService.getAllGroups()
      ]);
      setRoles(rolesData);
      setGroups(groupsData);
    } catch (error) {
      console.error('فشل في تحميل البيانات:', error);
    } finally {
      setLoading(false);
    }
  }, [permissionsService]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // معالجة تحديث الدور
  const handleRoleUpdate = async (updates: Partial<Role>) => {
    if (!selectedRole) return;

    try {
      const updatedRole = await permissionsService.updateRole(
        selectedRole.id,
        updates
      );
      setRoles(prev => prev.map(r => (r.id === updatedRole.id ? updatedRole : r)));
      setSelectedRole(updatedRole);
    } catch (error) {
      console.error('فشل في تحديث الدور:', error);
    }
  };

  // معالجة تحديث المجموعة
  const handleGroupUpdate = async (updates: Partial<UserGroup>) => {
    if (!selectedGroup) return;

    try {
      const updatedGroup = await permissionsService.updateUserGroup(
        selectedGroup.id,
        updates
      );
      setGroups(prev =>
        prev.map(g => (g.id === updatedGroup.id ? updatedGroup : g))
      );
      setSelectedGroup(updatedGroup);
    } catch (error) {
      console.error('فشل في تحديث المجموعة:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* عنوان الصفحة */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          إدارة الصلاحيات
        </h1>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* قسم الأدوار */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                الأدوار
              </h2>
              <Button
                variant="primary"
                onClick={() => {
                  setEditMode('role');
                  setSelectedRole(null);
                }}
              >
                إضافة دور
              </Button>
            </div>

            <div className="space-y-4">
              {roles.map(role => (
                <div
                  key={role.id}
                  className={`p-4 rounded-lg cursor-pointer transition-colors ${
                    selectedRole?.id === role.id
                      ? 'bg-blue-50 dark:bg-blue-900/50'
                      : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                  onClick={() => {
                    setSelectedRole(role);
                    setEditMode('role');
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {role.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {role.description}
                      </p>
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {role.permissions.size} صلاحيات
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* قسم المجموعات */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                مجموعات المستخدمين
              </h2>
              <Button
                variant="primary"
                onClick={() => {
                  setEditMode('group');
                  setSelectedGroup(null);
                }}
              >
                إضافة مجموعة
              </Button>
            </div>

            <div className="space-y-4">
              {groups.map(group => (
                <div
                  key={group.id}
                  className={`p-4 rounded-lg cursor-pointer transition-colors ${
                    selectedGroup?.id === group.id
                      ? 'bg-blue-50 dark:bg-blue-900/50'
                      : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                  onClick={() => {
                    setSelectedGroup(group);
                    setEditMode('group');
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {group.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {group.description}
                      </p>
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {group.memberIds.length} أعضاء
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* نموذج تعديل الدور */}
          {editMode === 'role' && (
            <div className="col-span-1 md:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {selectedRole ? 'تعديل الدور' : 'إضافة دور جديد'}
              </h2>

              <form className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    اسم الدور
                  </label>
                  <Input
                    type="text"
                    value={selectedRole?.name || ''}
                    onChange={e =>
                      selectedRole &&
                      handleRoleUpdate({ ...selectedRole, name: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    الوصف
                  </label>
                  <textarea
                    value={selectedRole?.description || ''}
                    onChange={e =>
                      selectedRole &&
                      handleRoleUpdate({
                        ...selectedRole,
                        description: e.target.value
                      })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الصلاحيات
                  </label>
                  <div className="space-y-2">
                    {Object.values(Permission).map(permission => (
                      <label
                        key={permission}
                        className="flex items-center space-x-3 space-x-reverse"
                      >
                        <input
                          type="checkbox"
                          checked={selectedRole?.permissions.has(permission)}
                          onChange={e => {
                            if (!selectedRole) return;
                            const newPermissions = new Map(
                              selectedRole.permissions
                            );
                            if (e.target.checked) {
                              newPermissions.set(permission, {});
                            } else {
                              newPermissions.delete(permission);
                            }
                            handleRoleUpdate({
                              ...selectedRole,
                              permissions: newPermissions
                            });
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {permission}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 space-x-reverse">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditMode(null);
                      setSelectedRole(null);
                    }}
                  >
                    إلغاء
                  </Button>
                  {selectedRole && (
                    <Button
                      variant="danger"
                      onClick={async () => {
                        try {
                          await permissionsService.deleteRole(selectedRole.id);
                          setRoles(prev =>
                            prev.filter(r => r.id !== selectedRole.id)
                          );
                          setEditMode(null);
                          setSelectedRole(null);
                        } catch (error) {
                          console.error('فشل في حذف الدور:', error);
                        }
                      }}
                    >
                      حذف
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    onClick={async () => {
                      if (selectedRole) {
                        await handleRoleUpdate(selectedRole);
                      } else {
                        // إنشاء دور جديد
                      }
                      setEditMode(null);
                      setSelectedRole(null);
                    }}
                  >
                    حفظ
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* نموذج تعديل المجموعة */}
          {editMode === 'group' && (
            <div className="col-span-1 md:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {selectedGroup ? 'تعديل المجموعة' : 'إضافة مجموعة جديدة'}
              </h2>

              <form className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    اسم المجموعة
                  </label>
                  <Input
                    type="text"
                    value={selectedGroup?.name || ''}
                    onChange={e =>
                      selectedGroup &&
                      handleGroupUpdate({ ...selectedGroup, name: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    الوصف
                  </label>
                  <textarea
                    value={selectedGroup?.description || ''}
                    onChange={e =>
                      selectedGroup &&
                      handleGroupUpdate({
                        ...selectedGroup,
                        description: e.target.value
                      })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الأدوار
                  </label>
                  <div className="space-y-2">
                    {roles.map(role => (
                      <label
                        key={role.id}
                        className="flex items-center space-x-3 space-x-reverse"
                      >
                        <input
                          type="checkbox"
                          checked={selectedGroup?.roleIds.includes(role.id)}
                          onChange={e => {
                            if (!selectedGroup) return;
                            let newRoleIds = [...selectedGroup.roleIds];
                            if (e.target.checked) {
                              newRoleIds.push(role.id);
                            } else {
                              newRoleIds = newRoleIds.filter(id => id !== role.id);
                            }
                            handleGroupUpdate({
                              ...selectedGroup,
                              roleIds: newRoleIds
                            });
                          }}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {role.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 space-x-reverse">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditMode(null);
                      setSelectedGroup(null);
                    }}
                  >
                    إلغاء
                  </Button>
                  {selectedGroup && (
                    <Button
                      variant="danger"
                      onClick={async () => {
                        try {
                          await permissionsService.deleteUserGroup(
                            selectedGroup.id
                          );
                          setGroups(prev =>
                            prev.filter(g => g.id !== selectedGroup.id)
                          );
                          setEditMode(null);
                          setSelectedGroup(null);
                        } catch (error) {
                          console.error('فشل في حذف المجموعة:', error);
                        }
                      }}
                    >
                      حذف
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    onClick={async () => {
                      if (selectedGroup) {
                        await handleGroupUpdate(selectedGroup);
                      } else {
                        // إنشاء مجموعة جديدة
                      }
                      setEditMode(null);
                      setSelectedGroup(null);
                    }}
                  >
                    حفظ
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};