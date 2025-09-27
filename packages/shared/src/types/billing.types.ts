export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
  TRIALING = 'trialing',
  INCOMPLETE = 'incomplete',
}

export enum PlanType {
  STARTER = 'starter',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  type: PlanType;
  price: number; // in cents
  currency: string;
  interval: 'month' | 'year';
  features: PlanFeatures;
  limits: PlanLimits;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlanFeatures {
  dailyVisits: number;
  campaigns: number;
  profiles: number;
  proxies: number;
  workers: number;
  storageGB: number;
  supportLevel: 'email' | 'priority' | 'dedicated';
  customIntegrations: boolean;
  apiAccess: boolean;
  whiteLabel: boolean;
}

export interface PlanLimits {
  maxConcurrentSessions: number;
  maxSessionDuration: number; // seconds
  maxPageViewsPerSession: number;
  dataRetentionDays: number;
  apiRateLimit: number; // requests per minute
}

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt?: Date;
  trialStart?: Date;
  trialEnd?: Date;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Invoice {
  id: string;
  userId: string;
  subscriptionId: string;
  amount: number; // in cents
  currency: string;
  status: InvoiceStatus;
  dueDate: Date;
  paidAt?: Date;
  stripeInvoiceId?: string;
  items: InvoiceItem[];
  createdAt: Date;
  updatedAt: Date;
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  PAID = 'paid',
  VOID = 'void',
  UNCOLLECTIBLE = 'uncollectible',
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number; // in cents
  amount: number; // in cents
  period?: {
    start: Date;
    end: Date;
  };
}

export interface UsageMetrics {
  userId: string;
  date: Date;
  visits: number;
  sessions: number;
  dataTransfer: number; // bytes
  storageUsed: number; // bytes
  apiCalls: number;
}
