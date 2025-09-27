interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  services: {
    name: string;
    status: 'up' | 'down' | 'degraded';
    responseTime?: number;
    lastCheck: string;
  }[];
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
}

interface SystemHealthWidgetProps {
  health?: SystemHealth;
}

export function SystemHealthWidget({ health }: SystemHealthWidgetProps) {
  if (!health) {
    return (
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
        <div className="text-center text-gray-500">Loading...</div>
      </div>
    );
  }

  const getOverallStatusColor = () => {
    switch (health.status) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'critical':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getServiceStatusIcon = (status: string) => {
    switch (status) {
      case 'up':
        return '🟢';
      case 'down':
        return '🔴';
      case 'degraded':
        return '🟡';
      default:
        return '⚪';
    }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">System Health</h3>
        <span className={`text-sm font-medium ${getOverallStatusColor()}`}>
          {health.status.toUpperCase()}
        </span>
      </div>

      {/* System Metrics */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <div className="text-sm text-gray-500">Uptime</div>
          <div className="text-lg font-semibold">{Math.round(health.uptime)}%</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Memory Usage</div>
          <div className="text-lg font-semibold">{health.memoryUsage}%</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">CPU Usage</div>
          <div className="text-lg font-semibold">{health.cpuUsage}%</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Services</div>
          <div className="text-lg font-semibold">
            {health.services.filter(s => s.status === 'up').length}/{health.services.length}
          </div>
        </div>
      </div>

      {/* Services Status */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Services</h4>
        <div className="space-y-2">
          {health.services.map((service, index) => (
            <div key={index} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-md">
              <div className="flex items-center">
                <span className="mr-2">{getServiceStatusIcon(service.status)}</span>
                <span className="text-sm font-medium text-gray-900">{service.name}</span>
              </div>
              <div className="text-sm text-gray-500">
                {service.responseTime ? `${service.responseTime}ms` : '-'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
