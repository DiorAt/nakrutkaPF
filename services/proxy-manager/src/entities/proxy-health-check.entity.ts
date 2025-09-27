import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Proxy } from './proxy.entity';

@Entity('proxy_health_checks')
export class ProxyHealthCheck {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'proxy_id' })
  proxyId: string;

  @Column({ name: 'checked_at' })
  checkedAt: Date;

  @Column({ name: 'is_healthy', type: 'boolean' })
  isHealthy: boolean;

  @Column({ name: 'response_time', type: 'int' })
  responseTime: number; // в миллисекундах

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string;

  @Column({ name: 'target_url', nullable: true })
  targetUrl: string;

  @Column({ name: 'http_status_code', type: 'int', nullable: true })
  httpStatusCode: number;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress: string;

  @Column({ name: 'location', nullable: true })
  location: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Proxy, proxy => proxy.healthChecks)
  @JoinColumn({ name: 'proxy_id' })
  proxy: Proxy;
}
