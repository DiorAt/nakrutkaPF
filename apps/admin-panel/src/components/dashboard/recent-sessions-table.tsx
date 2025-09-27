import { formatDistanceToNow } from 'date-fns';

interface Session {
  id: string;
  userId: string;
  campaignId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  targetUrl: string;
  startedAt: string;
  endedAt?: string;
  duration?: number;
  pageViews: number;
  success: boolean;
  errorMessage?: string;
}

interface RecentSessionsTableProps {
  sessions: Session[];
}

export function RecentSessionsTable({ sessions }: RecentSessionsTableProps) {
  const getStatusBadge = (status: string) => {
    const statusClasses = {
      pending: 'badge badge-info',
      running: 'badge badge-warning',
      completed: 'badge badge-success',
      failed: 'badge badge-error',
    };
    return statusClasses[status as keyof typeof statusClasses] || 'badge badge-info';
  };

  return (
    <div className="card p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Sessions</h3>
      <div className="overflow-hidden">
        <table className="table">
          <thead className="bg-gray-50">
            <tr>
              <th>User</th>
              <th>Campaign</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Started</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sessions.map((session) => (
              <tr key={session.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {session.userId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="truncate max-w-xs" title={session.targetUrl}>
                    {session.targetUrl}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getStatusBadge(session.status)}>
                    {session.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {session.duration ? `${Math.round(session.duration / 1000)}s` : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDistanceToNow(new Date(session.startedAt), { addSuffix: true })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
