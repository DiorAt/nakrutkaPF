import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Subscription } from './subscription.entity';

export enum UsageType {
  VISITS = 'visits',
  CAMPAIGNS = 'campaigns',
  PROFILES = 'profiles',
  PROXIES = 'proxies',
  STORAGE = 'storage',
  BANDWIDTH = 'bandwidth',
}

@Entity('usage')
export class Usage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'subscription_id', nullable: true })
  subscriptionId: string;

  @Column({
    type: 'enum',
    enum: UsageType,
  })
  type: UsageType;

  @Column({ name: 'quantity', type: 'int', default: 0 })
  quantity: number;

  @Column({ name: 'billing_period_start' })
  billingPeriodStart: Date;

  @Column({ name: 'billing_period_end' })
  billingPeriodEnd: Date;

  @Column({ name: 'unit_price', type: 'int', default: 0 })
  unitPrice: number; // в центах

  @Column({ name: 'total_amount', type: 'int', default: 0 })
  totalAmount: number; // в центах

  @Column({ name: 'currency', length: 3, default: 'usd' })
  currency: string;

  @Column({ name: 'metadata', type: 'jsonb', default: '{}' })
  metadata: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Subscription)
  @JoinColumn({ name: 'subscription_id' })
  subscription: Subscription;
}
