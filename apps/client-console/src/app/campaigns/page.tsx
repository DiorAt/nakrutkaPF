'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { CampaignsTable } from '@/components/campaigns/campaigns-table';
import { CampaignFilters } from '@/components/campaigns/campaign-filters';
import { CreateCampaignModal } from '@/components/campaigns/create-campaign-modal';
import { Button } from '@/components/ui/button';
import { PlusIcon } from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

export default function CampaignsPage() {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
    page: 1,
    limit: 20,
  });
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: campaigns, isLoading, refetch } = useQuery({
    queryKey: ['campaigns', filters],
    queryFn: () => apiService.getCampaigns(filters),
  });

  const handleFilterChange = (newFilters: any) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
            <p className="text-gray-600 mt-1">
              Manage your web traffic simulation campaigns
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            New Campaign
          </Button>
        </div>

        {/* Filters */}
        <CampaignFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        {/* Campaigns Table */}
        <CampaignsTable
          campaigns={campaigns?.data?.campaigns || []}
          total={campaigns?.data?.total || 0}
          page={filters.page}
          limit={filters.limit}
          onPageChange={handlePageChange}
          onCampaignUpdate={refetch}
          isLoading={isLoading}
        />

        {/* Create Campaign Modal */}
        {showCreateModal && (
          <CreateCampaignModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
              refetch();
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
