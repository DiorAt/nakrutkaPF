import { XMarkIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';

interface User {
  id: string;
  email?: string;
  telegramId?: number;
  firstName: string;
  lastName?: string;
  username?: string;
  role: 'admin' | 'super_admin' | 'user';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  campaignsCount?: number;
  sessionsCount?: number;
}

interface UserDetailsModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

export function UserDetailsModal({ user, isOpen, onClose }: UserDetailsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900">User Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* User Info */}
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-full bg-primary-500 flex items-center justify-center">
              <span className="text-2xl font-medium text-white">
                {user.firstName[0]}{user.lastName?.[0] || ''}
              </span>
            </div>
            <div>
              <h4 className="text-xl font-semibold text-gray-900">
                {user.firstName} {user.lastName}
              </h4>
              <p className="text-gray-600">{user.email || `@${user.username}`}</p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-sm font-medium text-gray-500 mb-2">Account Information</h5>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm text-gray-600">User ID</dt>
                  <dd className="text-sm text-gray-900 font-mono">{user.id}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Role</dt>
                  <dd className="text-sm text-gray-900 capitalize">{user.role.replace('_', ' ')}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Status</dt>
                  <dd className="text-sm">
                    <span className={`badge ${user.isActive ? 'badge-success' : 'badge-error'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </dd>
                </div>
                {user.telegramId && (
                  <div>
                    <dt className="text-sm text-gray-600">Telegram ID</dt>
                    <dd className="text-sm text-gray-900">{user.telegramId}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <h5 className="text-sm font-medium text-gray-500 mb-2">Activity</h5>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm text-gray-600">Campaigns</dt>
                  <dd className="text-sm text-gray-900">{user.campaignsCount || 0}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Sessions</dt>
                  <dd className="text-sm text-gray-900">{user.sessionsCount || 0}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Last Login</dt>
                  <dd className="text-sm text-gray-900">
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleString()
                      : 'Never'
                    }
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Created</dt>
                  <dd className="text-sm text-gray-900">
                    {new Date(user.createdAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-gray-200">
          <Button onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
