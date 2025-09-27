import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { PencilIcon, TrashIcon, EyeIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { apiService } from '@/lib/api';

interface Proxy {
  id: string;
  host: string;
  port: number;
  username: string;
  type: 'http' | 'https' | 'socks4' | 'socks5';
  status: 'active' | 'inactive' | 'testing' | 'failed';
  country: string;
  city?: string;
  region?: string;
  isp?: string;
  provider: string;
  successRate: number;
  averageResponseTime: number;
  totalRequests: number;
  failedRequests: number;
  lastCheckedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface ProxiesTableProps {
  proxies: Proxy[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onProxyUpdate: () => void;
  isLoading: boolean;
}

export function ProxiesTable({
  proxies,
  total,
  page,
  limit,
  onPageChange,
  onProxyUpdate,
  isLoading,
}: ProxiesTableProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'badge badge-success',
      inactive: 'badge badge-error',
      testing: 'badge badge-warning',
      failed: 'badge badge-error',
    };
    return statusClasses[status as keyof typeof statusClasses] || 'badge badge-info';
  };

  const getTypeBadge = (type: string) => {
    const typeClasses = {
      http: 'badge badge-info',
      https: 'badge badge-success',
      socks4: 'badge badge-warning',
      socks5: 'badge badge-error',
    };
    return typeClasses[type as keyof typeof typeClasses] || 'badge badge-info';
  };

  const handleTestProxy = async (proxyId: string) => {
    setActionLoading(proxyId);
    try {
      await apiService.testProxy(proxyId);
      onProxyUpdate();
    } catch (error) {
      console.error('Error testing proxy:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteProxy = async (proxyId: string) => {
    if (confirm('Are you sure you want to delete this proxy?')) {
      setActionLoading(proxyId);
      try {
        await apiService.deleteProxy(proxyId);
        onProxyUpdate();
      } catch (error) {
        console.error('Error deleting proxy:', error);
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
              <th>Proxy</th>
              <th>Type</th>
              <th>Status</th>
              <th>Location</th>
              <th>Success Rate</th>
              <th>Response Time</th>
              <th>Last Checked</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {proxies.map((proxy) => (
              <tr key={proxy.id}>
                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {proxy.host}:{proxy.port}
                    </div>
                    <div className="text-sm text-gray-500">{proxy.provider}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getTypeBadge(proxy.type)}>
                    {proxy.type.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getStatusBadge(proxy.status)}>
                    {proxy.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div>
                    <div className="font-medium">{proxy.country}</div>
                    {proxy.city && <div className="text-gray-500">{proxy.city}</div>}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center">
                    {proxy.successRate >= 80 ? (
                      <CheckCircleIcon className="w-4 h-4 text-green-500 mr-1" />
                    ) : (
                      <XCircleIcon className="w-4 h-4 text-red-500 mr-1" />
                    )}
                    {proxy.successRate.toFixed(1)}%
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {proxy.averageResponseTime}ms
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {proxy.lastCheckedAt
                    ? formatDistanceToNow(new Date(proxy.lastCheckedAt), { addSuffix: true })
                    : 'Never'
                  }
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestProxy(proxy.id)}
                      disabled={actionLoading === proxy.id}
                    >
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // View proxy details would be implemented here
                        console.log('View proxy', proxy.id);
                      }}
                    >
                      <EyeIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        // Edit proxy would be implemented here
                        console.log('Edit proxy', proxy.id);
                      }}
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteProxy(proxy.id)}
                      disabled={actionLoading === proxy.id}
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
