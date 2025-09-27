export interface SessionTask {
  id: string;
  campaignId: string;
  userId: string;
  targetUrl: string;
  profileId: string;
  proxyId?: string;
  settings: SessionSettings;
  priority: number;
  createdAt: Date;
  scheduledAt: Date;
}

export interface SessionSettings {
  minDuration: number; // секунды
  maxDuration: number; // секунды
  minPageViews: number;
  maxPageViews: number;
  bounceRate: number; // 0-1
  customActions?: CustomAction[];
  screenshotInterval?: number; // секунды
  recordVideo?: boolean;
  recordHAR?: boolean;
}

export interface CustomAction {
  type: 'click' | 'scroll' | 'type' | 'wait' | 'navigate';
  selector?: string;
  text?: string;
  delay?: number;
  probability: number; // 0-1
  description?: string;
}

export interface SessionResult {
  sessionId: string;
  taskId: string;
  status: 'completed' | 'failed' | 'timeout' | 'cancelled';
  duration: number; // миллисекунды
  pageViews: number;
  success: boolean;
  errorMessage?: string;
  screenshots: string[];
  videoUrl?: string;
  harData?: any;
  metrics: SessionMetrics;
  completedAt: Date;
}

export interface SessionMetrics {
  totalRequests: number;
  failedRequests: number;
  totalBytes: number;
  averageResponseTime: number;
  domContentLoaded: number;
  loadComplete: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
}

export interface BrowserProfile {
  id: string;
  userAgent: string;
  viewport: { width: number; height: number };
  timezone: string;
  locale: string;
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
  connection?: {
    effectiveType: string;
    downlink: number;
    rtt: number;
  };
}

export interface ProxyConfig {
  id: string;
  host: string;
  port: number;
  username: string;
  password: string;
  type: 'http' | 'https' | 'socks4' | 'socks5';
}

export interface SessionContext {
  task: SessionTask;
  profile: BrowserProfile;
  proxy?: ProxyConfig;
  browser?: any;
  context?: any;
  page?: any;
  startTime: Date;
  screenshots: string[];
  harData?: any;
}
