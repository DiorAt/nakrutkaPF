import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Subscription } from './subscription.entity';

export enum PlanStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

export enum PlanType {
  SUBSCRIPTION = 'subscription',
  ONE_TIME = 'one_time',
  USAGE_BASED = 'usage_based',
}

@Entity('plans')
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'stripe_price_id', nullable: true })
  stripePriceId: string;

  @Column({ name: 'stripe_product_id', nullable: true })
  stripeProductId: string;

  @Column({
    type: 'enum',
    enum: PlanType,
    default: PlanType.SUBSCRIPTION,
  })
  type: PlanType;

  @Column({
    type: 'enum',
    enum: PlanStatus,
    default: PlanStatus.ACTIVE,
  })
  status: PlanStatus;

  @Column({ name: 'unit_amount', type: 'int' })
  unitAmount: number; // в центах

  @Column({ name: 'currency', length: 3, default: 'usd' })
  currency: string;

  @Column({ name: 'billing_interval', length: 20, default: 'month' })
  billingInterval: string;

  @Column({ name: 'trial_period_days', type: 'int', default: 0 })
  trialPeriodDays: number;

  @Column({ name: 'max_visits_per_day', type: 'int', default: 0 })
  maxVisitsPerDay: number;

  @Column({ name: 'max_campaigns', type: 'int', default: 0 })
  maxCampaigns: number;

  @Column({ name: 'max_profiles', type: 'int', default: 0 })
  maxProfiles: number;

  @Column({ name: 'max_proxies', type: 'int', default: 0 })
  maxProxies: number;

  @Column({ name: 'features', type: 'jsonb', default: '[]' })
  features: string[];

  @Column({ name: 'is_popular', type: 'boolean', default: false })
  isPopular: boolean;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  @Column({ name: 'metadata', type: 'jsonb', default: '{}' })
  metadata: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => Subscription, subscription => subscription.plan)
  subscriptions: Subscription[];
}
