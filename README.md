# Priliv Platform - Web Traffic Simulation

A comprehensive web traffic simulation platform built with microservices architecture, featuring advanced browser automation, proxy management, and campaign orchestration.

## 🚀 Features

### Core Functionality
- **Campaign Management**: Create and manage web traffic simulation campaigns
- **Browser Automation**: Headful Playwright-based browser automation
- **Proxy Integration**: Support for residential and datacenter proxies
- **Profile Management**: Browser fingerprint management and rotation
- **Real-time Monitoring**: Live campaign monitoring and analytics
- **Session Replay**: HAR files, screenshots, and video recordings

### Security & Compliance
- **TLS Everywhere**: End-to-end encryption
- **Database Encryption**: PostgreSQL with encryption at rest
- **RBAC**: Role-based access control with least privilege
- **GDPR/CCPA Ready**: Privacy policy and data processing agreements
- **Rate Limiting**: API rate limiting and DDoS protection

### Architecture
- **Microservices**: NestJS-based API Gateway and services
- **Containerized**: Docker and Kubernetes ready
- **Scalable**: Horizontal scaling with worker fleet
- **Observable**: Prometheus, Grafana, and structured logging

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Services](#services)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Testing](#testing)
- [Security](#security)
- [Monitoring](#monitoring)
- [Contributing](#contributing)

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Public Site   │    │ Client Console  │    │  Admin Panel    │
│   (Next.js)     │    │   (Next.js)     │    │   (Next.js)     │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      API Gateway          │
                    │      (NestJS)             │
                    └─────────────┬─────────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
┌───────▼───────┐    ┌────────────▼────────────┐    ┌──────▼──────┐
│ Auth Service  │    │   Campaign Service      │    │ Billing     │
│   (NestJS)    │    │     (NestJS)            │    │ Service     │
└───────────────┘    └────────────┬────────────┘    └─────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │     Orchestrator         │
                    │     (NestJS)             │
                    └─────────────┬─────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │    Worker Fleet           │
                    │  (Playwright Containers) │
                    └───────────────────────────┘
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
┌───────▼───────┐    ┌────────────▼────────────┐    ┌──────▼──────┐
│Profile Manager│    │   Proxy Manager         │    │   Storage   │
│   (NestJS)    │    │     (NestJS)            │    │ (MinIO/S3)  │
└───────────────┘    └─────────────────────────┘    └─────────────┘
```

## 🔧 Services

### API Gateway (`services/api-gateway`)
- Main entry point for all API requests
- Authentication and authorization
- Rate limiting and request validation
- OpenAPI/Swagger documentation

### Auth Service (`services/auth-service`)
- Telegram bot authentication
- JWT token management
- User session handling
- RBAC implementation

### Campaign Service (`services/campaign-service`)
- Campaign lifecycle management
- Quota tracking and enforcement
- Campaign scheduling and orchestration

### Orchestrator (`services/orchestrator`)
- Task distribution and scheduling
- Worker fleet management
- Session orchestration
- Load balancing

### Worker Fleet (`services/worker`)
- Containerized Playwright instances
- Browser automation execution
- Session recording and analytics
- Proxy integration

### Proxy Manager (`services/proxy-manager`)
- Proxy inventory management
- Health checks and monitoring
- Rotation strategies
- Cost tracking

### Profile Manager (`services/profile-manager`)
- Browser fingerprint storage
- Profile aging and rotation
- Fingerprint generation
- Usage tracking

### Billing Service (`services/billing-service`)
- Stripe integration
- Subscription management
- Invoice generation
- Usage metering

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Kubernetes cluster (for production)

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/your-org/priliv-platform.git
cd priliv-platform
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp env.example .env
# Edit .env with your configuration
```

4. **Start services with Docker Compose**
```bash
docker-compose up -d
```

5. **Access the applications**
- API Gateway: http://localhost:3000
- Client Console: http://localhost:3001
- API Docs: http://localhost:3000/api/docs
- Grafana: http://localhost:3003 (admin/admin)

### Manual Setup

1. **Start databases**
```bash
docker-compose up -d postgres redis minio
```

2. **Install and build packages**
```bash
npm install
npm run build
```

3. **Start API Gateway**
```bash
cd services/api-gateway
npm run start:dev
```

4. **Start Client Console**
```bash
cd apps/client-console
npm run dev
```

## ⚙️ Configuration

### Environment Variables

Key configuration options:

```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/priliv
REDIS_URL=redis://:pass@localhost:6379

# Security
JWT_SECRET=your-secret-key
TELEGRAM_BOT_TOKEN=your-bot-token

# Storage
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin

# Billing
STRIPE_SECRET_KEY=sk_test_...
```

### Database Schema

The platform uses PostgreSQL with the following main entities:
- `users` - User accounts and authentication
- `campaigns` - Traffic simulation campaigns
- `browser_profiles` - Browser fingerprint profiles
- `proxies` - Proxy server inventory
- `sessions` - Individual automation sessions
- `subscriptions` - Billing and subscription data

## 🚀 Deployment

### Kubernetes Deployment

1. **Create namespace and secrets**
```bash
kubectl apply -f k8s/namespaces/
kubectl apply -f k8s/secrets/
```

2. **Deploy services**
```bash
kubectl apply -f k8s/services/
kubectl apply -f k8s/deployments/
```

3. **Configure ingress**
```bash
kubectl apply -f k8s/ingress/
```

### Production Considerations

- Use managed databases (AWS RDS, Google Cloud SQL)
- Configure SSL/TLS certificates with cert-manager
- Set up monitoring and alerting
- Implement backup strategies
- Configure auto-scaling
- Use secrets management (HashiCorp Vault)

## 📚 API Documentation

### Authentication
All API endpoints require authentication via JWT tokens obtained through Telegram authentication.

```bash
# Authenticate with Telegram
POST /api/v1/auth/telegram
{
  "id": 123456789,
  "first_name": "John",
  "last_name": "Doe",
  "auth_date": 1234567890,
  "hash": "auth_hash"
}

# Response
{
  "success": true,
  "data": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token",
    "user": { ... }
  }
}
```

### Campaign Management
```bash
# Create campaign
POST /api/v1/campaigns
Authorization: Bearer <token>
{
  "name": "My Campaign",
  "targetUrl": "https://example.com",
  "type": "basic_search",
  "dailyQuota": 1000,
  "keywords": ["keyword1", "keyword2"]
}

# Get campaigns
GET /api/v1/campaigns
Authorization: Bearer <token>
```

### Session Management
```bash
# Start campaign
POST /api/v1/campaigns/{id}/start
Authorization: Bearer <token>

# Get campaign stats
GET /api/v1/campaigns/{id}/stats
Authorization: Bearer <token>
```

Full API documentation is available at `/api/docs` when running the API Gateway.

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

### Integration Tests
```bash
npm run test:e2e
```

### Load Testing
```bash
# Using k6
k6 run tests/load/api-load-test.js
```

### Test Coverage
```bash
npm run test:cov
```

## 🔒 Security

### Authentication & Authorization
- Telegram OAuth integration
- JWT tokens with refresh mechanism
- Role-based access control (RBAC)
- API rate limiting

### Data Protection
- Database encryption at rest
- TLS 1.3 for all communications
- Secure cookie handling
- Input validation and sanitization

### Compliance
- GDPR data processing agreements
- CCPA privacy policy templates
- Data retention policies
- Audit logging

## 📊 Monitoring

### Metrics
- Application performance metrics
- Business metrics (campaigns, sessions)
- Infrastructure metrics
- Custom Prometheus metrics

### Logging
- Structured JSON logging
- Centralized log aggregation
- Log retention policies
- Security event logging

### Alerting
- Campaign failure alerts
- System health alerts
- Security incident alerts
- Performance degradation alerts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow conventional commits
- Ensure security best practices

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- Documentation: [docs.priliv.com](https://docs.priliv.com)
- Issues: [GitHub Issues](https://github.com/your-org/priliv-platform/issues)
- Discord: [Join our community](https://discord.gg/priliv)
- Email: support@priliv.com

## 🗺️ Roadmap

### Q1 2024
- [ ] Advanced campaign types
- [ ] Machine learning optimization
- [ ] Mobile app support
- [ ] Advanced analytics

### Q2 2024
- [ ] White-label solutions
- [ ] Enterprise features
- [ ] API marketplace
- [ ] Advanced integrations

---

Built with ❤️ by the Priliv team
