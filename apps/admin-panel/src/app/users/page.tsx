'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/components/layout/admin-layout';
import { UsersTable } from '@/components/users/users-table';
import { UserFilters } from '@/components/users/user-filters';
import { CreateUserModal } from '@/components/users/create-user-modal';
import { Button } from '@/components/ui/button';
import { PlusIcon } from '@heroicons/react/24/outline';
import { adminApi } from '@/lib/api';

export default function UsersPage() {
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    status: '',
    page: 1,
    limit: 20,
  });
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: users, isLoading, refetch } = useQuery({
    queryKey: ['admin-users', filters],
    queryFn: () => adminApi.getUsers(filters),
  });

  const handleFilterChange = (newFilters: any) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Users</h1>
            <p className="text-gray-600 mt-1">
              Manage platform users and their permissions
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add User
          </Button>
        </div>

        {/* Filters */}
        <UserFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        {/* Users Table */}
        <UsersTable
          users={users?.data?.users || []}
          total={users?.data?.total || 0}
          page={filters.page}
          limit={filters.limit}
          onPageChange={handlePageChange}
          onUserUpdate={refetch}
          isLoading={isLoading}
        />

        {/* Create User Modal */}
        {showCreateModal && (
          <CreateUserModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
              refetch();
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
}
