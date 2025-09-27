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
import { Profile } from './profile.entity';

export enum ProfileRotationStrategy {
  ROUND_ROBIN = 'round_robin',
  RANDOM = 'random',
  LEAST_USED = 'least_used',
  BY_COUNTRY = 'by_country',
  BY_AGE = 'by_age',
  BY_SUCCESS_RATE = 'by_success_rate',
}

@Entity('profile_groups')
export class ProfileGroup {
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
    enum: ProfileRotationStrategy,
    default: ProfileRotationStrategy.ROUND_ROBIN,
  })
  rotationStrategy: ProfileRotationStrategy;

  @Column({ name: 'aging_enabled', type: 'boolean', default: true })
  agingEnabled: boolean;

  @Column({ name: 'max_age_days', type: 'int', default: 30 })
  maxAgeDays: number;

  @Column({ name: 'min_age_days', type: 'int', default: 1 })
  minAgeDays: number;

  @Column({ name: 'auto_generate', type: 'boolean', default: false })
  autoGenerate: boolean;

  @Column({ name: 'target_count', type: 'int', default: 10 })
  targetCount: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  filters: {
    countries?: string[];
    types?: string[];
    minSuccessRate?: number;
    maxAge?: number;
    minAge?: number;
    platforms?: string[];
    browsers?: string[];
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

  @ManyToMany(() => Profile, profile => profile.profileGroup)
  @JoinTable({
    name: 'profile_group_members',
    joinColumn: { name: 'profile_group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'profile_id', referencedColumnName: 'id' },
  })
  profiles: Profile[];
}
