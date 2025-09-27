export function Stats() {
  const stats = [
    { name: 'Active Users', value: '10,000+', change: '+12%' },
    { name: 'Sessions Processed', value: '50M+', change: '+25%' },
    { name: 'Success Rate', value: '99.8%', change: '+0.2%' },
    { name: 'Uptime', value: '99.9%', change: '+0.1%' },
  ];

  return (
    <section className="section-padding bg-primary-600">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Trusted by Thousands of Users
          </h2>
          <p className="text-xl text-primary-100">
            Join the growing community of professionals using Priliv for web traffic simulation
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.name} className="text-center">
              <div className="text-4xl font-bold text-white mb-2">
                {stat.value}
              </div>
              <div className="text-primary-100 mb-1">
                {stat.name}
              </div>
              <div className="text-sm text-green-300">
                {stat.change} from last month
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
