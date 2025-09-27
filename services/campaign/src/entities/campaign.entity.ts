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
import { User } from './user.entity';
import { Session } from './session.entity';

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

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'target_url', type: 'text' })
  targetUrl: string;

  @Column({
    type: 'enum',
    enum: CampaignType,
    default: CampaignType.BASIC_SEARCH,
  })
  type: CampaignType;

  @Column({
    type: 'enum',
    enum: CampaignStatus,
    default: CampaignStatus.DRAFT,
  })
  status: CampaignStatus;

  @Column({ type: 'text', array: true, default: '{}' })
  keywords: string[];

  @Column({ name: 'daily_quota', type: 'int', default: 0 })
  dailyQuota: number;

  @Column({ name: 'used_quota', type: 'int', default: 0 })
  usedQuota: number;

  @Column({ name: 'proxy_group_id', nullable: true })
  proxyGroupId: string;

  @Column({ name: 'profile_group_id', nullable: true })
  profileGroupId: string;

  @Column({ type: 'jsonb', default: '{}' })
  settings: {
    minSessionDuration: number;
    maxSessionDuration: number;
    minPageViews: number;
    maxPageViews: number;
    bounceRate: number;
    customActions?: any[];
    geoTargeting?: any;
    timeTargeting?: any;
  };

  @Column({ name: 'started_at', nullable: true })
  startedAt: Date;

  @Column({ name: 'completed_at', nullable: true })
  completedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => Session, session => session.campaign)
  sessions: Session[];
}
