import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export function CTA() {
  return (
    <section className="section-padding bg-primary-600">
      <div className="container">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who trust Priliv for their web traffic simulation needs. 
            Start your free trial today and see the difference.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/app"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors inline-flex items-center justify-center"
            >
              Start Free Trial
              <ArrowRightIcon className="w-5 h-5 ml-2" />
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-primary-600 transition-colors inline-flex items-center justify-center"
            >
              Contact Sales
            </Link>
          </div>
          
          <div className="mt-8 text-sm text-primary-100">
            <p>✓ 14-day free trial • ✓ No credit card required • ✓ Cancel anytime</p>
          </div>
        </div>
      </div>
    </section>
  );
}
