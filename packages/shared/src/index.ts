// Auth types
export * from './types/auth.types';

// Campaign types
export * from './types/campaign.types';

// Profile types
export * from './types/profile.types';

// Proxy types
export * from './types/proxy.types';

// Billing types
export * from './types/billing.types';

// Common interfaces
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
}

// Error types
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export enum ErrorCodes {
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  RATE_LIMITED = 'RATE_LIMITED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  CAMPAIGN_QUOTA_EXCEEDED = 'CAMPAIGN_QUOTA_EXCEEDED',
  PROXY_UNAVAILABLE = 'PROXY_UNAVAILABLE',
  PROFILE_UNAVAILABLE = 'PROFILE_UNAVAILABLE',
  BILLING_ERROR = 'BILLING_ERROR',
}
