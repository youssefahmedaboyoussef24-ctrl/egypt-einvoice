import React, { useState, useEffect, useMemo } from 'react';
import { ActivityData, ActivityType, ActivityFilter, ActivityStats } from '../backend/src/services/activity/ActivityTrackingService';
import { BarChart } from './BarChart';
import { Badge } from './Badge';
import { Button } from './Button';

interface ActivityMonitorProps {
  activityService: any; // نوع خدمة تتبع النشاط
}

export const ActivityMonitor: React.FC<ActivityMonitorProps> = ({
  activityService
}) => {
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [stats, setStats] = useState<ActivityStats | null>(null);
  const [filter, setFilter] = useState<ActivityFilter>({});
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('day');

  // تحميل البيانات
  useEffect(() => {
    loadData();
  }, [filter, timeRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [activitiesData, statsData] = await Promise.all([
        activityService.getActivities(filter),
        activityService.getActivityStats(getDateRange())
      ]);
      setActivities(activitiesData);
      setStats(statsData);
    } catch (error) {
      console.error('فشل في تحميل البيانات:', error);
    } finally {
      setLoading(false);
    }
  };

  // الحصول على نطاق التاريخ حسب التصفية المحددة
  const getDateRange = () => {
    const now = new Date();
    const startDate = new Date();

    switch (timeRange) {
      case 'day':
        startDate.setDate(now.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
    }

    return {
      startDate,
      endDate: now
    };
  };

  // تنسيق التاريخ
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  // الحصول على لون الحالة
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400';
      case 'failure':
        return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-400';
    }
  };

  // تحويل البيانات للرسم البياني
  const chartData = useMemo(() => {
    if (!stats) return null;

    return {
      labels: stats.activityTrend.map(t => t.date),
      datasets: [
        {
          label: 'عدد الأنشطة',
          data: stats.activityTrend.map(t => t.count),
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1
        }
      ]
    };
  }, [stats]);

  return (
    <div className="space-y-6">
      {/* رأس الصفحة والإحصائيات */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          مراقبة النشاط
        </h2>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/50 p-4 rounded-lg">
              <div className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                إجمالي الأنشطة
              </div>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                {stats.totalActivities}
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/50 p-4 rounded-lg">
              <div className="text-green-600 dark:text-green-400 text-sm font-medium">
                عمليات ناجحة
              </div>
              <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                {stats.successCount}
              </div>
            </div>

            <div className="bg-red-50 dark:bg-red-900/50 p-4 rounded-lg">
              <div className="text-red-600 dark:text-red-400 text-sm font-medium">
                عمليات فاشلة
              </div>
              <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                {stats.failureCount}
              </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/50 p-4 rounded-lg">
              <div className="text-yellow-600 dark:text-yellow-400 text-sm font-medium">
                تحذيرات
              </div>
              <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                {stats.warningCount}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* شريط التصفية */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4">
          <select
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
          >
            <option value="day">آخر 24 ساعة</option>
            <option value="week">آخر أسبوع</option>
            <option value="month">آخر شهر</option>
          </select>

          <select
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            value={filter.status?.[0] || ''}
            onChange={(e) =>
              setFilter(f => ({
                ...f,
                status: e.target.value ? [e.target.value as any] : undefined
              }))
            }
          >
            <option value="">كل الحالات</option>
            <option value="success">ناجح</option>
            <option value="failure">فاشل</option>
            <option value="warning">تحذير</option>
          </select>

          <select
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            value={filter.type?.[0] || ''}
            onChange={(e) =>
              setFilter(f => ({
                ...f,
                type: e.target.value ? [e.target.value as ActivityType] : undefined
              }))
            }
          >
            <option value="">كل الأنواع</option>
            {Object.values(ActivityType).map(type => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <Button
            variant="secondary"
            onClick={() => {
              setFilter({});
              setTimeRange('day');
            }}
          >
            إعادة تعيين
          </Button>
        </div>
      </div>

      {/* الرسم البياني */}
      {chartData && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            اتجاه النشاط
          </h3>
          <div className="h-64">
            <BarChart data={chartData} />
          </div>
        </div>
      )}

      {/* قائمة الأنشطة */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  التوقيت
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  النوع
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  الإجراء
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  المستخدم
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  الحالة
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : activities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                    لا توجد أنشطة لعرضها
                  </td>
                </tr>
              ) : (
                activities.map(activity => (
                  <tr key={activity.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(activity.timestamp)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {activity.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {activity.action}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {activity.userId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getStatusColor(activity.status)}>
                        {activity.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};