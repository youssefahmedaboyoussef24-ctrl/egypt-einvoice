import React, { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';

interface ShortcutAction {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  action: () => void;
  description: string;
}

interface KeyboardShortcutsProps {
  children: React.ReactNode;
  shortcuts?: ShortcutAction[];
  disabled?: boolean;
}

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({
  children,
  shortcuts = [],
  disabled = false,
}) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // تعريف الاختصارات الافتراضية
  const defaultShortcuts: ShortcutAction[] = [
    {
      key: 'h',
      ctrlKey: true,
      action: () => navigate('/'),
      description: 'الرئيسية',
    },
    {
      key: 's',
      ctrlKey: true,
      action: () => navigate('/search'),
      description: 'البحث',
    },
    {
      key: 'n',
      ctrlKey: true,
      action: () => navigate('/invoice/new'),
      description: 'فاتورة جديدة',
    },
    {
      key: 'r',
      ctrlKey: true,
      action: () => navigate('/reports'),
      description: 'التقارير',
    },
    {
      key: '/',
      action: () => {
        const searchInput = document.querySelector('[data-search-input]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      },
      description: 'التركيز على البحث',
    },
    {
      key: 'Escape',
      action: () => {
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement) {
          activeElement.blur();
        }
      },
      description: 'إلغاء التركيز',
    },
  ];

  // دمج الاختصارات المخصصة مع الافتراضية
  const allShortcuts = [...defaultShortcuts, ...shortcuts];

  // معالجة ضغطات المفاتيح
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (disabled) return;

      // تجاهل الضغطات أثناء الكتابة في حقول النص
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target instanceof HTMLElement && event.target.isContentEditable)
      ) {
        return;
      }

      const matchingShortcut = allShortcuts.find(
        (shortcut) =>
          shortcut.key.toLowerCase() === event.key.toLowerCase() &&
          !!shortcut.ctrlKey === event.ctrlKey &&
          !!shortcut.altKey === event.altKey &&
          !!shortcut.shiftKey === event.shiftKey
      );

      if (matchingShortcut) {
        event.preventDefault();
        matchingShortcut.action();
        enqueueSnackbar(\`تم تنفيذ: \${matchingShortcut.description}\`, {
          variant: 'info',
          autoHideDuration: 2000,
        });
      }
    },
    [allShortcuts, disabled, enqueueSnackbar]
  );

  // تسجيل معالج المفاتيح
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return <>{children}</>;
};

// تصدير الأنواع للاستخدام في المكونات الأخرى
export type { ShortcutAction };