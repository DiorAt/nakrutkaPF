export interface WorkerNode {
  id: string;
  host: string;
  port: number;
  status: 'online' | 'offline' | 'busy' | 'error';
  maxConcurrentSessions: number;
  currentSessions: number;
  lastHeartbeat: Date;
  capabilities: string[];
  load: number; // 0-100
  region?: string;
  version: string;
}

export interface Task {
  id: string;
  campaignId: string;
  userId: string;
  type: 'session' | 'health_check' | 'cleanup';
  priority: number; // 1-10, где 10 - наивысший приоритет
  payload: any;
  scheduledAt: Date;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  status: 'pending' | 'assigned' | 'running' | 'completed' | 'failed' | 'cancelled';
  assignedWorker?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionTask extends Task {
  type: 'session';
  payload: {
    targetUrl: string;
    profileId: string;
    proxyId?: string;
    settings: {
      minDuration: number;
      maxDuration: number;
      minPageViews: number;
      maxPageViews: number;
      bounceRate: number;
      customActions?: any[];
    };
  };
}

export interface CampaignSchedule {
  id: string;
  campaignId: string;
  userId: string;
  schedule: {
    type: 'interval' | 'cron' | 'once';
    value: string; // cron expression или interval в минутах
    timezone: string;
    enabled: boolean;
  };
  quota: {
    daily: number;
    hourly: number;
    usedDaily: number;
    usedHourly: number;
    resetAt: Date;
  };
  lastRun?: Date;
  nextRun?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkerStats {
  totalWorkers: number;
  onlineWorkers: number;
  busyWorkers: number;
  offlineWorkers: number;
  totalCapacity: number;
  usedCapacity: number;
  averageLoad: number;
  tasksProcessed: number;
  tasksFailed: number;
  successRate: number;
}

export interface TaskDistribution {
  workerId: string;
  tasks: Task[];
  load: number;
  capacity: number;
}

export interface LoadBalancingStrategy {
  type: 'round_robin' | 'least_loaded' | 'weighted' | 'geographic';
  weights?: Record<string, number>;
  regions?: string[];
}
