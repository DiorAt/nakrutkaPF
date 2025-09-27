# 🚀 Priliv Platform - Advanced Web Traffic Simulation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

> **Complete microservices platform for realistic web traffic simulation with browser automation, proxy management, and detailed analytics.**

## 🌟 Features

### 🎯 Core Functionality
- **Browser Automation** - Advanced Playwright-based automation with anti-detection
- **Proxy Management** - Comprehensive proxy rotation with health monitoring
- **Profile Management** - Sophisticated browser fingerprinting and aging
- **Campaign Management** - Multiple scenarios: basic search, depth browsing, quick bounce
- **Real-time Analytics** - HAR files, screenshots, video recordings, performance metrics
- **Billing System** - Stripe integration with subscription management

### 🏗️ Architecture
- **Microservices** - NestJS-based services with clean architecture
- **Monorepo** - Turborepo for optimized builds and caching
- **Containerized** - Docker containers for all services
- **Kubernetes Ready** - Complete K8s deployment configurations
- **TypeScript** - End-to-end type safety
- **Modern UI** - React/Next.js with Tailwind CSS

## 📁 Project Structure

```
priliv-platform/
├── apps/                          # Frontend Applications
│   ├── admin-panel/              # Admin management interface
│   ├── client-console/           # User dashboard and controls
│   └── public-site/              # Marketing website
├── services/                      # Backend Microservices
│   ├── api-gateway/              # Main API gateway
│   ├── billing/                  # Billing and subscription service
│   ├── campaign/                 # Campaign management service
│   ├── orchestrator/             # Task orchestration service
│   ├── profile-manager/          # Browser profile management
│   ├── proxy-manager/            # Proxy management service
│   ├── telegram-bot/             # Telegram bot service
│   └── worker/                   # Browser automation workers
├── packages/                      # Shared Packages
│   └── shared/                   # Common types and utilities
├── k8s/                          # Kubernetes Configurations
└── docker-compose.yml            # Local development setup
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker & Docker Compose
- Git

### 1. Clone Repository
```bash
git clone https://github.com/DiorAt/nakrutkaPF.git
cd nakrutkaPF
```

### 2. Environment Setup
```bash
# Copy environment template
cp env.example .env

# Edit environment variables
nano .env
```

### 3. Start Development Environment
```bash
# Start all services with Docker Compose
docker-compose up -d

# Or start individual services
npm run dev
```

### 4. Access Applications
- **Public Site**: http://localhost:3003
- **Client Console**: http://localhost:3001  
- **Admin Panel**: http://localhost:3002
- **API Gateway**: http://localhost:3000
- **Telegram Bot**: http://localhost:3004

## 🛠️ Development

### Available Scripts
```bash
# Development
npm run dev              # Start all services in development mode
npm run build            # Build all applications
npm run test             # Run all tests
npm run lint             # Lint all code
npm run clean            # Clean build artifacts

# Docker
npm run docker:build     # Build all Docker images
npm run docker:up        # Start all services
npm run docker:down      # Stop all services

# Kubernetes
npm run k8s:deploy       # Deploy to Kubernetes
npm run k8s:delete       # Delete from Kubernetes
```

### Service Development
```bash
# Start specific service
cd apps/client-console
npm run dev

# Start backend service
cd services/api-gateway
npm run start:dev
```

## 🏗️ Architecture Overview

### Frontend Applications
- **Admin Panel** - User management, system monitoring, analytics
- **Client Console** - Campaign creation, profile management, billing
- **Public Site** - Marketing pages, pricing, documentation

### Backend Services
- **API Gateway** - Authentication, routing, rate limiting
- **Billing Service** - Stripe integration, subscription management
- **Campaign Service** - Campaign lifecycle management
- **Profile Manager** - Browser fingerprinting and aging
- **Proxy Manager** - Proxy health monitoring and rotation
- **Worker Service** - Playwright browser automation
- **Orchestrator** - Task scheduling and distribution
- **Telegram Bot** - User authentication and notifications

### Data Layer
- **PostgreSQL** - Primary database
- **Redis** - Caching and message queuing
- **MinIO/S3** - File storage for HAR, screenshots, videos

## 🔧 Configuration

### Environment Variables
Key environment variables to configure:

```bash
# Database
POSTGRES_PASSWORD=your_password
REDIS_PASSWORD=your_redis_password

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_bot_token

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret
STRIPE_WEBHOOK_SECRET=your_webhook_secret

# MinIO/S3
MINIO_ACCESS_KEY=your_access_key
MINIO_SECRET_KEY=your_secret_key
```

### Docker Configuration
All services are containerized and configured in `docker-compose.yml`:

```yaml
services:
  postgres:     # PostgreSQL database
  redis:        # Redis cache and queue
  minio:        # Object storage
  api-gateway:  # Main API service
  client-console: # User interface
  admin-panel:  # Admin interface
  public-site:  # Marketing site
  telegram-bot: # Bot service
  # ... other services
```

## 🚀 Deployment

### Docker Deployment
```bash
# Production build
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment
```bash
# Deploy to Kubernetes
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n priliv
```

### Environment-Specific Configs
- **Development**: `docker-compose.yml`
- **Production**: `docker-compose.prod.yml`
- **Kubernetes**: `k8s/` directory

## 📊 Monitoring & Observability

### Health Checks
All services include health check endpoints:
- API Gateway: `/health`
- Services: `/health`

### Metrics & Logging
- **Prometheus** - Metrics collection
- **Grafana** - Metrics visualization
- **Structured Logging** - JSON logs with correlation IDs

### Monitoring Stack
```yaml
# Included in docker-compose.yml
prometheus:    # Metrics collection
grafana:       # Dashboards and visualization
```

## 🔒 Security

### Authentication & Authorization
- **JWT Tokens** - Secure API authentication
- **Telegram OAuth** - Social login integration
- **Role-Based Access** - Admin, user, super_admin roles
- **Rate Limiting** - API protection

### Data Protection
- **TLS Everywhere** - End-to-end encryption
- **Database Encryption** - At-rest encryption
- **Input Validation** - Comprehensive data validation
- **CORS Protection** - Cross-origin request security

### Compliance
- **GDPR Ready** - Data protection compliance
- **CCPA Ready** - California privacy compliance
- **Security Headers** - Helmet.js protection

## 🧪 Testing

### Test Coverage
- **Unit Tests** - Jest for all services
- **Integration Tests** - API endpoint testing
- **E2E Tests** - Playwright for critical flows
- **Load Testing** - k6 for performance testing

### Running Tests
```bash
# All tests
npm run test

# Specific service tests
cd services/api-gateway
npm run test

# E2E tests
npm run test:e2e
```

## 📈 Performance

### Optimization Features
- **Code Splitting** - Lazy loading for better performance
- **Image Optimization** - Next.js image optimization
- **Caching** - Redis caching for API responses
- **CDN Ready** - Static asset optimization

### Performance Metrics
- **Initial Load**: < 2 seconds
- **API Response**: < 200ms
- **Bundle Size**: Optimized for production

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Code Standards
- **TypeScript** - Strict type checking
- **ESLint** - Code quality enforcement
- **Prettier** - Code formatting
- **Conventional Commits** - Standardized commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- **API Docs** - Available at `/docs` endpoint
- **Component Library** - Storybook documentation
- **Architecture Guide** - Detailed system design

### Community
- **Issues** - GitHub Issues for bug reports
- **Discussions** - GitHub Discussions for questions
- **Discord** - Community chat (coming soon)

### Professional Support
For enterprise support and custom development:
- **Email**: support@priliv.com
- **Telegram**: @priliv_support

## 🎯 Roadmap

### Upcoming Features
- [ ] **Mobile App** - React Native application
- [ ] **Advanced Analytics** - Machine learning insights
- [ ] **API Marketplace** - Third-party integrations
- [ ] **White-label Solution** - Custom branding options

### Version History
- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Enhanced analytics and reporting
- **v1.2.0** - Mobile app and advanced features

---

## 🏆 Acknowledgments

Built with ❤️ using:
- [Next.js](https://nextjs.org/) - React framework
- [NestJS](https://nestjs.com/) - Node.js framework
- [Playwright](https://playwright.dev/) - Browser automation
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Docker](https://www.docker.com/) - Containerization
- [Kubernetes](https://kubernetes.io/) - Orchestration

---

**Ready to revolutionize web traffic simulation? Get started today! 🚀**

[![Deploy to Production](https://img.shields.io/badge/Deploy-Production-green?style=for-the-badge)](https://github.com/DiorAt/nakrutkaPF/deployments)
[![View Documentation](https://img.shields.io/badge/View-Documentation-blue?style=for-the-badge)](https://github.com/DiorAt/nakrutkaPF/wiki)
[![Join Community](https://img.shields.io/badge/Join-Community-purple?style=for-the-badge)](https://github.com/DiorAt/nakrutkaPF/discussions)