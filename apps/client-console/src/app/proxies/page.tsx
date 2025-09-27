'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { ProxiesTable } from '@/components/proxies/proxies-table';
import { ProxyFilters } from '@/components/proxies/proxy-filters';
import { ImportProxiesModal } from '@/components/proxies/import-proxies-modal';
import { Button } from '@/components/ui/button';
import { PlusIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

export default function ProxiesPage() {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    country: '',
    type: '',
    page: 1,
    limit: 20,
  });
  const [showImportModal, setShowImportModal] = useState(false);

  const { data: proxies, isLoading, refetch } = useQuery({
    queryKey: ['proxies', filters],
    queryFn: () => apiService.getProxies(filters),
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
            <h1 className="text-3xl font-bold text-gray-900">Proxy Management</h1>
            <p className="text-gray-600 mt-1">
              Manage your proxy servers and health monitoring
            </p>
          </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => setShowImportModal(true)}
              variant="outline"
            >
              <CloudArrowUpIcon className="w-5 h-5 mr-2" />
              Import Proxies
            </Button>
            <Button
              onClick={() => {
                // Manual proxy creation would be implemented here
                console.log('Create proxy');
              }}
              className="btn-primary"
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              Add Proxy
            </Button>
          </div>
        </div>

        {/* Filters */}
        <ProxyFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        {/* Proxies Table */}
        <ProxiesTable
          proxies={proxies?.data?.proxies || []}
          total={proxies?.data?.total || 0}
          page={filters.page}
          limit={filters.limit}
          onPageChange={handlePageChange}
          onProxyUpdate={refetch}
          isLoading={isLoading}
        />

        {/* Import Proxies Modal */}
        {showImportModal && (
          <ImportProxiesModal
            isOpen={showImportModal}
            onClose={() => setShowImportModal(false)}
            onSuccess={() => {
              setShowImportModal(false);
              refetch();
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
