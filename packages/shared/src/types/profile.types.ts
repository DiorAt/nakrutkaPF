export enum ProfileStatus {
  ACTIVE = 'active',
  AGING = 'aging',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
}

export interface BrowserProfile {
  id: string;
  userId: string;
  name: string;
  description?: string;
  status: ProfileStatus;
  fingerprint: BrowserFingerprint;
  createdAt: Date;
  updatedAt: Date;
  lastUsedAt?: Date;
  ageInDays: number;
  totalSessions: number;
}

export interface BrowserFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  webglVendor: string;
  webglRenderer: string;
  canvas: string;
  audio: string;
  fonts: string[];
  plugins: string[];
  cookieEnabled: boolean;
  doNotTrack: string;
  hardwareConcurrency: number;
  deviceMemory?: number;
  connection?: ConnectionInfo;
  webRTC?: WebRTCInfo;
}

export interface ConnectionInfo {
  effectiveType: string;
  downlink: number;
  rtt: number;
}

export interface WebRTCInfo {
  localIPs: string[];
  publicIP?: string;
}

export interface ProfileGroup {
  id: string;
  userId: string;
  name: string;
  description?: string;
  profileIds: string[];
  rotationStrategy: RotationStrategy;
  createdAt: Date;
  updatedAt: Date;
}

export enum RotationStrategy {
  ROUND_ROBIN = 'round_robin',
  RANDOM = 'random',
  LEAST_USED = 'least_used',
  WEIGHTED = 'weighted',
}

export interface ProfileUsage {
  profileId: string;
  sessionId: string;
  campaignId: string;
  startedAt: Date;
  endedAt?: Date;
  duration?: number;
  pageViews: number;
  success: boolean;
  errorMessage?: string;
}
