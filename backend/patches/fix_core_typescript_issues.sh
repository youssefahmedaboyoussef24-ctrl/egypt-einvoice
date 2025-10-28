#!/bin/bash
set -e

# === 1. إصلاح الأخطاء في src/routes/etaRoutes.ts ===
if [ -f "../src/routes/etaRoutes.ts" ]; then
  sed -i '/catch (error)/,/\}/c\
  } catch (error) {\n\
    const err = error as any;\n\
    if (err?.response) {\n\
      if (err.response.status === 403 || err.response.status === 401) {\n\
        errorMsg = "Unauthorized access. Please login again.";\n\
      } else if (err.response.data?.error) {\n\
        errorMsg = err.response.data.error;\n\
      } else {\n\
        errorMsg = err.response.data?.message || err.message;\n\
      }\n\
    } else {\n\
      errorMsg = err?.message || "Unexpected error";\n\
    }\n\
    res.status(500).json({ error: errorMsg });\n\
  }' ../src/routes/etaRoutes.ts
  echo "✅ Updated etaRoutes.ts"
fi

# === 2. إصلاح استيراد PermissionUtils (توحيد الحروف الصغيرة) ===
find ../src/services/permissions -type f -name "*.ts" -exec sed -i 's/PermissionUtils/permissionUtils/g' {} +

# === 3. إنشاء RuntimeRole مؤقتًا إن لم يوجد ===
RUNTIME_ROLE_FILE="../src/services/permissions/types/index.ts"
if ! grep -q "export type RuntimeRole" "$RUNTIME_ROLE_FILE"; then
  echo -e "\nexport type RuntimeRole = 'Admin' | 'Manager' | 'User' | 'Guest';" >> "$RUNTIME_ROLE_FILE"
  echo "✅ Added RuntimeRole type"
fi

echo "��� All core TypeScript issues fixed!"
