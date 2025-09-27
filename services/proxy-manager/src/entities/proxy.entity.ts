import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ProxyGroup } from './proxy-group.entity';
import { ProxyHealthCheck } from './proxy-health-check.entity';
import { ProxyUsage } from './proxy-usage.entity';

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

@Entity('proxies')
export class Proxy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  host: string;

  @Column({ type: 'int' })
  port: number;

  @Column({ length: 255 })
  username: string;

  @Column({ length: 255 })
  password: string;

  @Column({
    type: 'enum',
    enum: ProxyType,
    default: ProxyType.RESIDENTIAL,
  })
  type: ProxyType;

  @Column({
    type: 'enum',
    enum: ProxyStatus,
    default: ProxyStatus.ACTIVE,
  })
  status: ProxyStatus;

  @Column({ length: 2 })
  country: string;

  @Column({ length: 255, nullable: true })
  city: string;

  @Column({ length: 255, nullable: true })
  region: string;

  @Column({ length: 255, nullable: true })
  isp: string;

  @Column({ length: 255 })
  provider: string;

  @Column({ name: 'last_checked_at', nullable: true })
  lastCheckedAt: Date;

  @Column({ name: 'success_rate', type: 'decimal', precision: 5, scale: 2, default: 0.00 })
  successRate: number;

  @Column({ name: 'average_response_time', type: 'int', default: 0 })
  averageResponseTime: number;

  @Column({ name: 'total_requests', type: 'int', default: 0 })
  totalRequests: number;

  @Column({ name: 'failed_requests', type: 'int', default: 0 })
  failedRequests: number;

  @Column({ name: 'expires_at', nullable: true })
  expiresAt: Date;

  @Column({ name: 'cost_per_gb', type: 'decimal', precision: 10, scale: 4, nullable: true })
  costPerGb: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    bandwidth?: number;
    uptime?: number;
    speed?: number;
    location?: {
      lat: number;
      lng: number;
    };
    [key: string]: any;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => ProxyGroup, group => group.proxies)
  groups: ProxyGroup[];

  @OneToMany(() => ProxyHealthCheck, healthCheck => healthCheck.proxy)
  healthChecks: ProxyHealthCheck[];

  @OneToMany(() => ProxyUsage, usage => usage.proxy)
  usage: ProxyUsage[];
}
