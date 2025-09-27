import Link from 'next/link';
import { CheckIcon } from '@heroicons/react/24/outline';

const plans = [
  {
    name: 'Starter',
    price: 49,
    period: 'month',
    description: 'Perfect for small projects and testing',
    features: [
      '500 visits per day',
      '5 concurrent campaigns',
      '10 browser profiles',
      'Basic proxy support',
      'Email support',
      'HAR & Screenshot capture',
      'Basic analytics',
    ],
    popular: false,
    cta: 'Start Free Trial',
  },
  {
    name: 'Pro',
    price: 199,
    period: 'month',
    description: 'Ideal for growing businesses',
    features: [
      '5,000 visits per day',
      '25 concurrent campaigns',
      '50 browser profiles',
      'Advanced proxy rotation',
      'Priority support',
      'Video recording',
      'Advanced analytics',
      'API access',
      'Custom integrations',
    ],
    popular: true,
    cta: 'Start Free Trial',
  },
  {
    name: 'Enterprise',
    price: 699,
    period: 'month',
    description: 'For large-scale operations',
    features: [
      '30,000 visits per day',
      'Unlimited campaigns',
      'Unlimited profiles',
      'Dedicated proxy pools',
      '24/7 dedicated support',
      'Full session replay',
      'Custom analytics',
      'Full API access',
      'White-label options',
      'Custom integrations',
      'SLA guarantee',
    ],
    popular: false,
    cta: 'Contact Sales',
  },
];

export function Pricing() {
  return (
    <section className="section-padding bg-gray-50">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the plan that fits your needs. All plans include our core features 
            with no hidden fees or setup costs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative card ${
                plan.popular
                  ? 'ring-2 ring-primary-500 scale-105'
                  : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900">${plan.price}</span>
                  <span className="text-gray-600">/{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.name === 'Enterprise' ? '/contact' : '/app'}
                className={`w-full ${
                  plan.popular ? 'btn-primary' : 'btn-secondary'
                } text-center block`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">
            Need a custom plan? We've got you covered.
          </p>
          <Link href="/contact" className="text-primary-600 hover:text-primary-700 font-medium">
            Contact our sales team →
          </Link>
        </div>
      </div>
    </section>
  );
}
