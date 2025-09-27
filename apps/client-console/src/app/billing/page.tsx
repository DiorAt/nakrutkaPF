'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { BillingOverview } from '@/components/billing/billing-overview';
import { InvoicesTable } from '@/components/billing/invoices-table';
import { PaymentMethods } from '@/components/billing/payment-methods';
import { UsageChart } from '@/components/billing/usage-chart';
import { apiService } from '@/lib/api';

export default function BillingPage() {
  const [activeTab, setActiveTab] = useState('overview');

  const { data: billing, isLoading: billingLoading } = useQuery({
    queryKey: ['billing-overview'],
    queryFn: () => apiService.getBillingOverview(),
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => apiService.getInvoices(),
  });

  const { data: usage, isLoading: usageLoading } = useQuery({
    queryKey: ['usage-metrics'],
    queryFn: () => apiService.getUsageMetrics(),
  });

  const tabs = [
    { id: 'overview', name: 'Overview', count: null },
    { id: 'invoices', name: 'Invoices', count: invoices?.data?.total || 0 },
    { id: 'payment', name: 'Payment Methods', count: null },
    { id: 'usage', name: 'Usage', count: null },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Billing & Usage</h1>
          <p className="text-gray-600 mt-1">
            Manage your subscription, invoices, and usage
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm`}
              >
                {tab.name}
                {tab.count !== null && (
                  <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'overview' && (
            <BillingOverview
              billing={billing?.data}
              isLoading={billingLoading}
            />
          )}
          
          {activeTab === 'invoices' && (
            <InvoicesTable
              invoices={invoices?.data?.invoices || []}
              isLoading={invoicesLoading}
            />
          )}
          
          {activeTab === 'payment' && (
            <PaymentMethods
              paymentMethods={billing?.data?.paymentMethods || []}
              isLoading={billingLoading}
            />
          )}
          
          {activeTab === 'usage' && (
            <UsageChart
              usage={usage?.data}
              isLoading={usageLoading}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
