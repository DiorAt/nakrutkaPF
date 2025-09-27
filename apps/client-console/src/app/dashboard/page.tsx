'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatsCard } from '@/components/dashboard/stats-card';
import { CampaignsTable } from '@/components/dashboard/campaigns-table';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { PerformanceChart } from '@/components/dashboard/performance-chart';
import { Button } from '@/components/ui/button';
import { PlusIcon } from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => apiService.getDashboardStats(),
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => apiService.getCampaigns(),
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: () => apiService.getRecentActivity(),
  });

  if (statsLoading || campaignsLoading || activityLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Welcome back! Here's what's happening with your campaigns.
            </p>
          </div>
          <Button className="btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            New Campaign
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Visits"
            value={stats?.totalVisits || 0}
            change={stats?.visitsChange || 0}
            icon="👥"
          />
          <StatsCard
            title="Active Campaigns"
            value={stats?.activeCampaigns || 0}
            change={stats?.campaignsChange || 0}
            icon="🚀"
          />
          <StatsCard
            title="Success Rate"
            value={`${stats?.successRate || 0}%`}
            change={stats?.successRateChange || 0}
            icon="✅"
          />
          <StatsCard
            title="Total Cost"
            value={`$${stats?.totalCost || 0}`}
            change={stats?.costChange || 0}
            icon="💰"
          />
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-1">
            <PerformanceChart data={stats?.performanceData || []} />
          </div>
          <div className="lg:col-span-1">
            <RecentActivity activities={recentActivity || []} />
          </div>
        </div>

        {/* Campaigns Table */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Campaigns</h2>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
          <CampaignsTable campaigns={campaigns || []} />
        </div>
      </div>
    </DashboardLayout>
  );
}
