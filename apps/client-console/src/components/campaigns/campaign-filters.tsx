import { useState } from 'react';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

interface CampaignFiltersProps {
  filters: {
    search: string;
    status: string;
    type: string;
  };
  onFilterChange: (filters: any) => void;
}

export function CampaignFilters({ filters, onFilterChange }: CampaignFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filters</h3>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <FunnelIcon className="w-4 h-4 mr-1" />
          Advanced
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="label">Search</label>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              className="input pl-10"
              placeholder="Search campaigns..."
              value={filters.search}
              onChange={(e) => onFilterChange({ search: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label">Status</label>
          <select
            className="input"
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div>
          <label className="label">Type</label>
          <select
            className="input"
            value={filters.type}
            onChange={(e) => onFilterChange({ type: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="basic">Basic</option>
            <option value="depth">Depth</option>
            <option value="bounce">Bounce</option>
          </select>
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Created After</label>
              <input
                type="date"
                className="input"
                onChange={(e) => onFilterChange({ createdAfter: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Created Before</label>
              <input
                type="date"
                className="input"
                onChange={(e) => onFilterChange({ createdBefore: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
