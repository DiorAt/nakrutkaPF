import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Proxy } from './proxy.entity';

@Entity('proxy_usage')
export class ProxyUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'proxy_id' })
  proxyId: string;

  @Column({ name: 'session_id' })
  sessionId: string;

  @Column({ name: 'campaign_id' })
  campaignId: string;

  @Column({ name: 'started_at' })
  startedAt: Date;

  @Column({ name: 'ended_at', nullable: true })
  endedAt: Date;

  @Column({ name: 'bytes_transferred', type: 'bigint', default: 0 })
  bytesTransferred: number;

  @Column({ name: 'requests_count', type: 'int', default: 0 })
  requestsCount: number;

  @Column({ type: 'boolean', default: false })
  success: boolean;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string;

  @Column({ name: 'average_response_time', type: 'int', nullable: true })
  averageResponseTime: number;

  @Column({ name: 'cost', type: 'decimal', precision: 10, scale: 4, default: 0.0000 })
  cost: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Proxy, proxy => proxy.usage)
  @JoinColumn({ name: 'proxy_id' })
  proxy: Proxy;
}
