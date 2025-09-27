export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum CampaignType {
  BASIC_SEARCH = 'basic_search',
  DEPTH_NAVIGATION = 'depth_navigation',
  QUICK_BOUNCE = 'quick_bounce',
}

export interface Campaign {
  id: string;
  userId: string;
  name: string;
  description?: string;
  targetUrl: string;
  type: CampaignType;
  status: CampaignStatus;
  keywords: string[];
  dailyQuota: number;
  usedQuota: number;
  proxyGroupId?: string;
  profileGroupId?: string;
  settings: CampaignSettings;
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface CampaignSettings {
  minSessionDuration: number; // seconds
  maxSessionDuration: number; // seconds
  minPageViews: number;
  maxPageViews: number;
  bounceRate: number; // 0-1
  conversionRate?: number; // 0-1
  customActions?: CustomAction[];
  geoTargeting?: GeoTargeting;
  timeTargeting?: TimeTargeting;
}

export interface CustomAction {
  type: 'click' | 'scroll' | 'type' | 'wait' | 'navigate';
  selector?: string;
  text?: string;
  delay?: number;
  probability: number; // 0-1
}

export interface GeoTargeting {
  countries: string[];
  cities?: string[];
  regions?: string[];
}

export interface TimeTargeting {
  timezone: string;
  startHour: number; // 0-23
  endHour: number; // 0-23
  weekdays: number[]; // 0-6 (Sunday-Saturday)
}

export interface CampaignStats {
  campaignId: string;
  totalSessions: number;
  successfulSessions: number;
  failedSessions: number;
  totalPageViews: number;
  averageSessionDuration: number;
  bounceRate: number;
  conversionRate?: number;
  lastRunAt?: Date;
  nextRunAt?: Date;
}
