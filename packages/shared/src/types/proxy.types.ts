export enum ProxyStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLOCKED = 'blocked',
  TESTING = 'testing',
  FAILED = 'failed',
}

export enum ProxyType {
  RESIDENTIAL = 'residential',
  DATACENTER = 'datacenter',
  MOBILE = 'mobile',
  ISP = 'isp',
}

export interface Proxy {
  id: string;
  host: string;
  port: number;
  username: string;
  password: string;
  type: ProxyType;
  status: ProxyStatus;
  country: string;
  city?: string;
  region?: string;
  isp?: string;
  provider: string;
  lastCheckedAt?: Date;
  successRate: number;
  averageResponseTime: number;
  totalRequests: number;
  failedRequests: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

export interface ProxyGroup {
  id: string;
  userId: string;
  name: string;
  description?: string;
  proxyIds: string[];
  rotationStrategy: ProxyRotationStrategy;
  healthCheckInterval: number; // minutes
  maxFailures: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProxyRotationStrategy {
  ROUND_ROBIN = 'round_robin',
  RANDOM = 'random',
  LEAST_USED = 'least_used',
  BY_COUNTRY = 'by_country',
  BY_SPEED = 'by_speed',
}

export interface ProxyUsage {
  proxyId: string;
  sessionId: string;
  campaignId: string;
  startedAt: Date;
  endedAt?: Date;
  bytesTransferred: number;
  requestsCount: number;
  success: boolean;
  errorMessage?: string;
  responseTime?: number;
}

export interface ProxyHealthCheck {
  proxyId: string;
  checkedAt: Date;
  isHealthy: boolean;
  responseTime: number;
  errorMessage?: string;
  targetUrl?: string;
}
