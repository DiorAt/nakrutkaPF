import { CreditCardIcon, DocumentTextIcon, ChartBarIcon } from '@heroicons/react/24/outline';

interface BillingOverviewProps {
  billing?: {
    currentPlan: {
      name: string;
      price: number;
      interval: string;
      features: string[];
    };
    nextBillingDate: string;
    usage: {
      visits: number;
      maxVisits: number;
      campaigns: number;
      maxCampaigns: number;
    };
    recentInvoices: Array<{
      id: string;
      amount: number;
      status: string;
      date: string;
    }>;
  };
  isLoading: boolean;
}

export function BillingOverview({ billing, isLoading }: BillingOverviewProps) {
  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!billing) {
    return (
      <div className="card p-6">
        <div className="text-center text-gray-500">No billing information available</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Current Plan</h3>
          <button className="btn-secondary">Change Plan</button>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-2xl font-bold text-gray-900">{billing.currentPlan.name}</h4>
            <p className="text-gray-600">
              ${billing.currentPlan.price}/{billing.currentPlan.interval}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Next billing: {new Date(billing.nextBillingDate).toLocaleDateString()}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-primary-600">
              ${billing.currentPlan.price}
            </div>
            <div className="text-sm text-gray-500">per {billing.currentPlan.interval}</div>
          </div>
        </div>
      </div>

      {/* Usage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center mb-4">
            <ChartBarIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Usage This Month</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Visits</span>
                <span className="text-gray-900">
                  {billing.usage.visits.toLocaleString()} / {billing.usage.maxVisits.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full"
                  style={{
                    width: `${(billing.usage.visits / billing.usage.maxVisits) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Campaigns</span>
                <span className="text-gray-900">
                  {billing.usage.campaigns} / {billing.usage.maxCampaigns}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{
                    width: `${(billing.usage.campaigns / billing.usage.maxCampaigns) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center mb-4">
            <CreditCardIcon className="w-6 h-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Payment Method</h3>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Card ending in 4242</span>
              <span className="text-sm text-gray-900">Expires 12/25</span>
            </div>
            <button className="text-sm text-primary-600 hover:text-primary-700">
              Update Payment Method
            </button>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Invoices</h3>
          <button className="text-sm text-primary-600 hover:text-primary-700">
            View All
          </button>
        </div>
        
        <div className="space-y-3">
          {billing.recentInvoices.map((invoice) => (
            <div key={invoice.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center">
                <DocumentTextIcon className="w-5 h-5 text-gray-400 mr-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    Invoice #{invoice.id.slice(-8)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(invoice.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  ${(invoice.amount / 100).toFixed(2)}
                </div>
                <div className="text-sm">
                  <span className={`badge ${
                    invoice.status === 'paid' ? 'badge-success' : 'badge-warning'
                  }`}>
                    {invoice.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
