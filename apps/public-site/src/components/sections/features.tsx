import { 
  GlobeAltIcon, 
  ShieldCheckIcon, 
  ChartBarIcon, 
  CogIcon,
  ServerIcon,
  PlayIcon 
} from '@heroicons/react/24/outline';

const features = [
  {
    name: 'Browser Automation',
    description: 'Advanced Playwright-based automation with realistic human behavior patterns and anti-detection measures.',
    icon: GlobeAltIcon,
  },
  {
    name: 'Proxy Management',
    description: 'Comprehensive proxy rotation with health monitoring, geolocation targeting, and performance analytics.',
    icon: ServerIcon,
  },
  {
    name: 'Profile Management',
    description: 'Sophisticated browser fingerprinting with aging profiles, device simulation, and behavioral patterns.',
    icon: ShieldCheckIcon,
  },
  {
    name: 'Real-time Analytics',
    description: 'Detailed session monitoring with HAR files, screenshots, video recordings, and performance metrics.',
    icon: ChartBarIcon,
  },
  {
    name: 'Campaign Management',
    description: 'Flexible campaign creation with multiple scenarios: basic search, depth browsing, and quick bounce.',
    icon: PlayIcon,
  },
  {
    name: 'API Integration',
    description: 'RESTful API with comprehensive documentation, webhooks, and SDKs for seamless integration.',
    icon: CogIcon,
  },
];

export function Features() {
  return (
    <section id="features" className="section-padding bg-white">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Web Traffic Simulation
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to generate realistic web traffic with advanced automation, 
            comprehensive monitoring, and detailed analytics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div key={feature.name} className="feature-card">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-primary-600" />
                  </div>
                </div>
                <h3 className="ml-4 text-xl font-semibold text-gray-900">
                  {feature.name}
                </h3>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Additional features section */}
        <div className="mt-20">
          <div className="bg-gray-50 rounded-2xl p-8 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-3xl font-bold text-gray-900 mb-6">
                  Advanced Security & Compliance
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-3">
                      <h4 className="text-lg font-medium text-gray-900">TLS Everywhere</h4>
                      <p className="text-gray-600">End-to-end encryption for all communications and data storage.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-3">
                      <h4 className="text-lg font-medium text-gray-900">GDPR Compliant</h4>
                      <p className="text-gray-600">Full compliance with data protection regulations and privacy policies.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-3">
                      <h4 className="text-lg font-medium text-gray-900">Role-Based Access</h4>
                      <p className="text-gray-600">Granular permissions and access control for team collaboration.</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Security Score</span>
                      <span className="text-2xl font-bold text-green-600">98%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '98%' }}></div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">256-bit</div>
                        <div className="text-sm text-gray-600">Encryption</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">99.9%</div>
                        <div className="text-sm text-gray-600">Uptime SLA</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
