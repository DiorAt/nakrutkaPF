import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { User } from './user.entity';
import { Proxy } from './proxy.entity';

export enum ProxyRotationStrategy {
  ROUND_ROBIN = 'round_robin',
  RANDOM = 'random',
  LEAST_USED = 'least_used',
  BY_COUNTRY = 'by_country',
  BY_SPEED = 'by_speed',
}

@Entity('proxy_groups')
export class ProxyGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: ProxyRotationStrategy,
    default: ProxyRotationStrategy.ROUND_ROBIN,
  })
  rotationStrategy: ProxyRotationStrategy;

  @Column({ name: 'health_check_interval', type: 'int', default: 60 })
  healthCheckInterval: number; // в минутах

  @Column({ name: 'max_failures', type: 'int', default: 3 })
  maxFailures: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  filters: {
    countries?: string[];
    types?: string[];
    minSuccessRate?: number;
    maxResponseTime?: number;
  };

  @Column({ type: 'decimal', precision: 10, scale: 4, default: 0.0000 })
  totalCost: number;

  @Column({ type: 'bigint', default: 0 })
  totalUsage: number; // в байтах

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToMany(() => Proxy, proxy => proxy.groups)
  @JoinTable({
    name: 'proxy_group_members',
    joinColumn: { name: 'proxy_group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'proxy_id', referencedColumnName: 'id' },
  })
  proxies: Proxy[];
}
