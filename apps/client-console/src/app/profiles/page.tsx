'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { ProfilesTable } from '@/components/profiles/profiles-table';
import { ProfileFilters } from '@/components/profiles/profile-filters';
import { CreateProfileModal } from '@/components/profiles/create-profile-modal';
import { Button } from '@/components/ui/button';
import { PlusIcon } from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

export default function ProfilesPage() {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    age: '',
    page: 1,
    limit: 20,
  });
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: profiles, isLoading, refetch } = useQuery({
    queryKey: ['profiles', filters],
    queryFn: () => apiService.getProfiles(filters),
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
            <h1 className="text-3xl font-bold text-gray-900">Browser Profiles</h1>
            <p className="text-gray-600 mt-1">
              Manage your browser profiles and fingerprints
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            New Profile
          </Button>
        </div>

        {/* Filters */}
        <ProfileFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        {/* Profiles Table */}
        <ProfilesTable
          profiles={profiles?.data?.profiles || []}
          total={profiles?.data?.total || 0}
          page={filters.page}
          limit={filters.limit}
          onPageChange={handlePageChange}
          onProfileUpdate={refetch}
          isLoading={isLoading}
        />

        {/* Create Profile Modal */}
        {showCreateModal && (
          <CreateProfileModal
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
