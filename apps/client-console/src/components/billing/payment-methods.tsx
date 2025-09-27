import { CreditCardIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';

interface PaymentMethod {
  id: string;
  type: 'card';
  card: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

interface PaymentMethodsProps {
  paymentMethods: PaymentMethod[];
  isLoading: boolean;
}

export function PaymentMethods({ paymentMethods, isLoading }: PaymentMethodsProps) {
  const handleAddPaymentMethod = () => {
    // Add payment method would be implemented here
    console.log('Add payment method');
  };

  const handleDeletePaymentMethod = (methodId: string) => {
    if (confirm('Are you sure you want to delete this payment method?')) {
      // Delete payment method would be implemented here
      console.log('Delete payment method', methodId);
    }
  };

  const handleSetDefault = (methodId: string) => {
    // Set default payment method would be implemented here
    console.log('Set default payment method', methodId);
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Payment Methods</h3>
        <Button onClick={handleAddPaymentMethod} className="btn-primary">
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Payment Method
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {paymentMethods.map((method) => (
          <div key={method.id} className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <CreditCardIcon className="w-6 h-6 text-gray-400 mr-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {method.card.brand.toUpperCase()} •••• {method.card.last4}
                  </div>
                  <div className="text-sm text-gray-500">
                    Expires {method.card.expMonth}/{method.card.expYear}
                  </div>
                </div>
              </div>
              {method.isDefault && (
                <span className="badge badge-success">Default</span>
              )}
            </div>

            <div className="flex space-x-2">
              {!method.isDefault && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSetDefault(method.id)}
                >
                  Set Default
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDeletePaymentMethod(method.id)}
                className="text-red-600 hover:text-red-700"
              >
                <TrashIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {paymentMethods.length === 0 && (
        <div className="card p-12 text-center">
          <CreditCardIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No payment methods</h3>
          <p className="text-gray-500 mb-4">
            Add a payment method to manage your subscription
          </p>
          <Button onClick={handleAddPaymentMethod} className="btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Payment Method
          </Button>
        </div>
      )}
    </div>
  );
}
