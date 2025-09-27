import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Profile } from './profile.entity';

@Entity('profile_usage')
export class ProfileUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'profile_id' })
  profileId: string;

  @Column({ name: 'session_id' })
  sessionId: string;

  @Column({ name: 'campaign_id' })
  campaignId: string;

  @Column({ name: 'started_at' })
  startedAt: Date;

  @Column({ name: 'ended_at', nullable: true })
  endedAt: Date;

  @Column({ name: 'duration', type: 'int', nullable: true })
  duration: number; // в миллисекундах

  @Column({ name: 'page_views', type: 'int', default: 0 })
  pageViews: number;

  @Column({ type: 'boolean', default: false })
  success: boolean;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string;

  @Column({ name: 'fingerprint_changed', type: 'boolean', default: false })
  fingerprintChanged: boolean;

  @Column({ name: 'detection_risk', type: 'decimal', precision: 5, scale: 4, default: 0.0000 })
  detectionRisk: number;

  @Column({ name: 'cost', type: 'decimal', precision: 10, scale: 4, default: 0.0000 })
  cost: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Profile, profile => profile.usage)
  @JoinColumn({ name: 'profile_id' })
  profile: Profile;
}
