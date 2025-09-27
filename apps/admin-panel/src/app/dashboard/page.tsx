'use client';

import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/components/layout/admin-layout';
import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentSessionsTable } from '@/components/dashboard/recent-sessions-table';
import { SystemHealthWidget } from '@/components/dashboard/system-health-widget';
import { adminApi } from '@/lib/api';

export default function AdminDashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => adminApi.getDashboardStats(),
  });

  const { data: recentSessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ['admin-recent-sessions'],
    queryFn: () => adminApi.getSessions({ limit: 10 }),
  });

  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: () => adminApi.getSystemHealth(),
  });

  if (statsLoading || sessionsLoading || healthLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Overview of platform performance and user activity
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Users"
            value={stats?.data?.totalUsers || 0}
            change={stats?.data?.usersChange || 0}
            icon="👥"
            color="blue"
          />
          <StatsCard
            title="Active Campaigns"
            value={stats?.data?.activeCampaigns || 0}
            change={stats?.data?.campaignsChange || 0}
            icon="🚀"
            color="green"
          />
          <StatsCard
            title="Total Sessions"
            value={stats?.data?.totalSessions || 0}
            change={stats?.data?.sessionsChange || 0}
            icon="📊"
            color="purple"
          />
          <StatsCard
            title="Revenue"
            value={`$${stats?.data?.revenue || 0}`}
            change={stats?.data?.revenueChange || 0}
            icon="💰"
            color="yellow"
          />
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-1">
            <SystemHealthWidget health={systemHealth?.data} />
          </div>
          <div className="lg:col-span-1">
            <RecentSessionsTable sessions={recentSessions?.data || []} />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
