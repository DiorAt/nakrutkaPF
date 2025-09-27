import { useState } from 'react';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

interface ProfileFiltersProps {
  filters: {
    search: string;
    status: string;
    age: string;
  };
  onFilterChange: (filters: any) => void;
}

export function ProfileFilters({ filters, onFilterChange }: ProfileFiltersProps) {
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
              placeholder="Search profiles..."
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
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="aging">Aging</option>
          </select>
        </div>

        <div>
          <label className="label">Age</label>
          <select
            className="input"
            value={filters.age}
            onChange={(e) => onFilterChange({ age: e.target.value })}
          >
            <option value="">All Ages</option>
            <option value="new">New (0-7 days)</option>
            <option value="fresh">Fresh (8-30 days)</option>
            <option value="mature">Mature (31-90 days)</option>
            <option value="old">Old (90+ days)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
