import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { PencilIcon, TrashIcon, PlayIcon, PauseIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { apiService } from '@/lib/api';

interface Campaign {
  id: string;
  name: string;
  description?: string;
  targetUrl: string;
  type: 'basic' | 'depth' | 'bounce';
  status: 'draft' | 'active' | 'paused' | 'completed' | 'failed';
  dailyQuota: number;
  usedQuota: number;
  keywords: string[];
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
}

interface CampaignsTableProps {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onCampaignUpdate: () => void;
  isLoading: boolean;
}

export function CampaignsTable({
  campaigns,
  total,
  page,
  limit,
  onPageChange,
  onCampaignUpdate,
  isLoading,
}: CampaignsTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      draft: 'badge badge-info',
      active: 'badge badge-success',
      paused: 'badge badge-warning',
      completed: 'badge badge-info',
      failed: 'badge badge-error',
    };
    return statusClasses[status as keyof typeof statusClasses] || 'badge badge-info';
  };

  const getTypeBadge = (type: string) => {
    const typeClasses = {
      basic: 'badge badge-info',
      depth: 'badge badge-warning',
      bounce: 'badge badge-error',
    };
    return typeClasses[type as keyof typeof typeClasses] || 'badge badge-info';
  };

  const handleStartCampaign = async (campaignId: string) => {
    setActionLoading(campaignId);
    try {
      await apiService.startCampaign(campaignId);
      onCampaignUpdate();
    } catch (error) {
      console.error('Error starting campaign:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handlePauseCampaign = async (campaignId: string) => {
    setActionLoading(campaignId);
    try {
      await apiService.pauseCampaign(campaignId);
      onCampaignUpdate();
    } catch (error) {
      console.error('Error pausing campaign:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    if (confirm('Are you sure you want to delete this campaign?')) {
      setActionLoading(campaignId);
      try {
        await apiService.deleteCampaign(campaignId);
        onCampaignUpdate();
      } catch (error) {
        console.error('Error deleting campaign:', error);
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
              <th>Campaign</th>
              <th>Type</th>
              <th>Status</th>
              <th>Progress</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {campaigns.map((campaign) => (
              <tr key={campaign.id}>
                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                    <div className="text-sm text-gray-500 truncate max-w-xs" title={campaign.targetUrl}>
                      {campaign.targetUrl}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getTypeBadge(campaign.type)}>
                    {campaign.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getStatusBadge(campaign.status)}>
                    {campaign.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{
                          width: `${(campaign.usedQuota / campaign.dailyQuota) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">
                      {campaign.usedQuota}/{campaign.dailyQuota}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDistanceToNow(new Date(campaign.createdAt), { addSuffix: true })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    {campaign.status === 'draft' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStartCampaign(campaign.id)}
                        disabled={actionLoading === campaign.id}
                      >
                        <PlayIcon className="w-4 h-4" />
                      </Button>
                    )}
                    {campaign.status === 'active' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePauseCampaign(campaign.id)}
                        disabled={actionLoading === campaign.id}
                      >
                        <PauseIcon className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Edit campaign would be implemented here
                        console.log('Edit campaign', campaign.id);
                      }}
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      disabled={actionLoading === campaign.id}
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
