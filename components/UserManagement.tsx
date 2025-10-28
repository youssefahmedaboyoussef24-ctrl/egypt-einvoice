import React, { useState } from 'react';
import { withDatabaseCheck } from './withDatabaseCheck';
import { useDatabaseData } from '../hooks/useDatabase';
import { User } from '../types/prisma';
import { Button } from './Button';
import { Input } from './Input';

function UserManagement() {
  const { data: users, loading, error } = useDatabaseData<User[]>(
    'SELECT * FROM users WHERE isActive = ?',
    [true],
    []
  );

  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    role: ''
  });

  if (loading) {
    return <div>جاري تحميل البيانات...</div>;
  }

  if (error) {
    return <div>حدث خطأ: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">إدارة المستخدمين</h2>

      {/* قائمة المستخدمين */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2">المستخدمون الحاليون</h3>
        {users?.length ? (
          <ul className="divide-y divide-gray-200">
            {users.map((user) => (
              <li key={user.id} className="py-2">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{user.username}</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="secondary" size="sm">
                      تعديل
                    </Button>
                    <Button variant="danger" size="sm">
                      حذف
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">لا يوجد مستخدمين حالياً</p>
        )}
      </div>

      {/* نموذج إضافة مستخدم جديد */}
      <div>
        <h3 className="text-lg font-semibold mb-2">إضافة مستخدم جديد</h3>
        <div className="space-y-4">
          <Input
            label="اسم المستخدم"
            value={newUser.username}
            onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
          />
          <Input
            label="البريد الإلكتروني"
            type="email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <Input
            label="الدور"
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          />
          <Button
            variant="primary"
            disabled={!newUser.username || !newUser.email || !newUser.role}
          >
            إضافة مستخدم
          </Button>
        </div>
      </div>
    </div>
  );
}

// تطبيق التحقق من الاتصال بقاعدة البيانات
export default withDatabaseCheck(UserManagement);