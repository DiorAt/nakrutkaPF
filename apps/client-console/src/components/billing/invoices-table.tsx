import { formatDistanceToNow } from 'date-fns';
import { DocumentTextIcon, DownloadIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';

interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  dueDate: string;
  paidAt?: string;
  createdAt: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
}

interface InvoicesTableProps {
  invoices: Invoice[];
  isLoading: boolean;
}

export function InvoicesTable({ invoices, isLoading }: InvoicesTableProps) {
  const getStatusBadge = (status: string) => {
    const statusClasses = {
      draft: 'badge badge-info',
      open: 'badge badge-warning',
      paid: 'badge badge-success',
      void: 'badge badge-error',
      uncollectible: 'badge badge-error',
    };
    return statusClasses[status as keyof typeof statusClasses] || 'badge badge-info';
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    // Download invoice would be implemented here
    console.log('Download invoice', invoiceId);
  };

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
              <th>Invoice</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Paid Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <DocumentTextIcon className="w-5 h-5 text-gray-400 mr-3" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        #{invoice.id.slice(-8)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(invoice.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${(invoice.amount / 100).toFixed(2)} {invoice.currency.toUpperCase()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={getStatusBadge(invoice.status)}>
                    {invoice.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(invoice.dueDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {invoice.paidAt
                    ? new Date(invoice.paidAt).toLocaleDateString()
                    : '-'
                  }
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadInvoice(invoice.id)}
                  >
                    <DownloadIcon className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {invoices.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No invoices found
        </div>
      )}
    </div>
  );
}
