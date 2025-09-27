import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { apiService } from '@/lib/api';

interface Profile {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive' | 'aging';
  ageInDays: number;
  totalSessions: number;
  lastUsedAt?: string;
  createdAt: string;
  updatedAt: string;
  fingerprint: {
    userAgent: string;
    viewport: { width: number; height: number };
    locale: string;
    timezone: string;
  };
}

interface ProfilesTableProps {
  profiles: Profile[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onProfileUpdate: () => void;
  isLoading: boolean;
}

export function ProfilesTable({
  profiles,
  total,
  page,
  limit,
  onPageChange,
  onProfileUpdate,
  isLoading,
}: ProfilesTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'badge badge-success',
      inactive: 'badge badge-error',
      aging: 'badge badge-warning',
    };
    return statusClasses[status as keyof typeof statusClasses] || 'badge badge-info';
  };

  const handleDeleteProfile = async (profileId: string) => {
    if (confirm('Are you sure you want to delete this profile?')) {
      setActionLoading(profileId);
      try {
        await apiService.deleteProfile(profileId);
        onProfileUpdate();
      } catch (error) {
        console.error('Error deleting profile:', error);
      } finally {
        setActionLoading(null);
      }
    }
  };

  const totalPages = Math.ceil(total / limit);

  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="overflow-hidden">
        <table className="table">
          <thead className="bg-gray-50">
            <tr>
              <th>Profile</th>
              <th>Status</th>
              <th>Age</th>
              <th>Sessions</th>
              <th>Last Used</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {profiles.map((profile) => (
              <tr key={profile.id}>
                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{profile.name}</div>
                    <div className="text-sm text-gray-500">{profile.description}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      {profile.fingerprint.userAgent}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getStatusBadge(profile.status)}>
                    {profile.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {profile.ageInDays} days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {profile.totalSessions}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {profile.lastUsedAt
                    ? formatDistanceToNow(new Date(profile.lastUsedAt), { addSuffix: true })
                    : 'Never'
                  }
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // View profile details would be implemented here
                        console.log('View profile', profile.id);
                      }}
                    >
                      <EyeIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Edit profile would be implemented here
                        console.log('Edit profile', profile.id);
                      }}
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteProfile(profile.id)}
                      disabled={actionLoading === profile.id}
                      className="text-red-600 hover:text-red-700"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gray-700">
            Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, total)} of {total} results
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
