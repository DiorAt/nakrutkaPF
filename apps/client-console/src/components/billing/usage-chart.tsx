import { useState } from 'react';
import { ChartBarIcon } from '@heroicons/react/24/outline';

interface UsageData {
  date: string;
  visits: number;
  sessions: number;
  dataTransfer: number;
  apiCalls: number;
}

interface UsageChartProps {
  usage?: {
    currentMonth: UsageData[];
    previousMonth: UsageData[];
    totalVisits: number;
    totalSessions: number;
    totalDataTransfer: number;
    totalApiCalls: number;
  };
  isLoading: boolean;
}

export function UsageChart({ usage, isLoading }: UsageChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<'visits' | 'sessions' | 'dataTransfer' | 'apiCalls'>('visits');

  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!usage) {
    return (
      <div className="card p-6">
        <div className="text-center text-gray-500">No usage data available</div>
      </div>
    );
  }

  const metrics = [
    { key: 'visits', label: 'Visits', value: usage.totalVisits, color: 'bg-blue-500' },
    { key: 'sessions', label: 'Sessions', value: usage.totalSessions, color: 'bg-green-500' },
    { key: 'dataTransfer', label: 'Data Transfer', value: Math.round(usage.totalDataTransfer / 1024 / 1024), unit: 'MB', color: 'bg-purple-500' },
    { key: 'apiCalls', label: 'API Calls', value: usage.totalApiCalls, color: 'bg-yellow-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div key={metric.key} className="card p-4">
            <div className="flex items-center">
              <div className={`w-3 h-3 ${metric.color} rounded-full mr-3`}></div>
              <div>
                <div className="text-sm text-gray-600">{metric.label}</div>
                <div className="text-lg font-semibold text-gray-900">
                  {metric.value.toLocaleString()} {metric.unit || ''}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <ChartBarIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Usage Over Time</h3>
          </div>
          
          <div className="flex space-x-2">
            {metrics.map((metric) => (
              <button
                key={metric.key}
                onClick={() => setSelectedMetric(metric.key as any)}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  selectedMetric === metric.key
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {metric.label}
              </button>
            ))}
          </div>
        </div>

        {/* Simple bar chart representation */}
        <div className="h-64 flex items-end space-x-2">
          {usage.currentMonth.slice(-7).map((day, index) => {
            const value = day[selectedMetric] as number;
            const maxValue = Math.max(...usage.currentMonth.map(d => d[selectedMetric] as number));
            const height = (value / maxValue) * 100;
            
            return (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-full ${metrics.find(m => m.key === selectedMetric)?.color} rounded-t`}
                  style={{ height: `${height}%` }}
                ></div>
                <div className="text-xs text-gray-500 mt-2">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="text-xs text-gray-700 font-medium">
                  {value.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Usage Details */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Usage Details</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Total Visits This Month</span>
            <span className="text-sm font-medium text-gray-900">
              {usage.totalVisits.toLocaleString()}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Total Sessions This Month</span>
            <span className="text-sm font-medium text-gray-900">
              {usage.totalSessions.toLocaleString()}
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Data Transfer This Month</span>
            <span className="text-sm font-medium text-gray-900">
              {(usage.totalDataTransfer / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-600">API Calls This Month</span>
            <span className="text-sm font-medium text-gray-900">
              {usage.totalApiCalls.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
