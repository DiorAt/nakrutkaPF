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
import { ProfileGroup } from './profile-group.entity';
import { Fingerprint } from './fingerprint.entity';
import { ProfileUsage } from './profile-usage.entity';

export enum ProfileStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  AGING = 'aging',
  EXPIRED = 'expired',
  BLOCKED = 'blocked',
}

export enum ProfileType {
  RESIDENTIAL = 'residential',
  MOBILE = 'mobile',
  DESKTOP = 'desktop',
  TABLET = 'tablet',
}

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'profile_group_id', nullable: true })
  profileGroupId: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: ProfileType,
    default: ProfileType.DESKTOP,
  })
  type: ProfileType;

  @Column({
    type: 'enum',
    enum: ProfileStatus,
    default: ProfileStatus.ACTIVE,
  })
  status: ProfileStatus;

  @Column({ name: 'user_agent', type: 'text' })
  userAgent: string;

  @Column({ length: 2 })
  country: string;

  @Column({ length: 255, nullable: true })
  city: string;

  @Column({ length: 255, nullable: true })
  region: string;

  @Column({ name: 'timezone', length: 50 })
  timezone: string;

  @Column({ name: 'language', length: 10 })
  language: string;

  @Column({ name: 'platform', length: 50 })
  platform: string;

  @Column({ name: 'browser_name', length: 50 })
  browserName: string;

  @Column({ name: 'browser_version', length: 20 })
  browserVersion: string;

  @Column({ name: 'os_name', length: 50 })
  osName: string;

  @Column({ name: 'os_version', length: 20 })
  osVersion: string;

  @Column({ name: 'screen_width', type: 'int' })
  screenWidth: number;

  @Column({ name: 'screen_height', type: 'int' })
  screenHeight: number;

  @Column({ name: 'color_depth', type: 'int', default: 24 })
  colorDepth: number;

  @Column({ name: 'pixel_ratio', type: 'decimal', precision: 3, scale: 2, default: 1.0 })
  pixelRatio: number;

  @Column({ name: 'hardware_concurrency', type: 'int', default: 4 })
  hardwareConcurrency: number;

  @Column({ name: 'device_memory', type: 'int', default: 8 })
  deviceMemory: number;

  @Column({ name: 'webgl_vendor', length: 255, nullable: true })
  webglVendor: string;

  @Column({ name: 'webgl_renderer', length: 255, nullable: true })
  webglRenderer: string;

  @Column({ name: 'canvas_fingerprint', type: 'text', nullable: true })
  canvasFingerprint: string;

  @Column({ name: 'audio_fingerprint', type: 'text', nullable: true })
  audioFingerprint: string;

  @Column({ name: 'fonts', type: 'text', array: true, default: '{}' })
  fonts: string[];

  @Column({ name: 'plugins', type: 'jsonb', default: '[]' })
  plugins: any[];

  @Column({ name: 'cookies', type: 'jsonb', default: '{}' })
  cookies: Record<string, any>;

  @Column({ name: 'local_storage', type: 'jsonb', default: '{}' })
  localStorage: Record<string, any>;

  @Column({ name: 'session_storage', type: 'jsonb', default: '{}' })
  sessionStorage: Record<string, any>;

  @Column({ name: 'indexed_db', type: 'jsonb', default: '{}' })
  indexedDB: Record<string, any>;

  @Column({ name: 'web_rtc_ip', nullable: true })
  webRTCIP: string;

  @Column({ name: 'webrtc_fingerprint', type: 'text', nullable: true })
  webrtcFingerprint: string;

  @Column({ name: 'battery_level', type: 'decimal', precision: 3, scale: 2, nullable: true })
  batteryLevel: number;

  @Column({ name: 'charging', type: 'boolean', nullable: true })
  charging: boolean;

  @Column({ name: 'do_not_track', type: 'boolean', default: false })
  doNotTrack: boolean;

  @Column({ name: 'ad_blocker', type: 'boolean', default: false })
  adBlocker: boolean;

  @Column({ name: 'last_used_at', nullable: true })
  lastUsedAt: Date;

  @Column({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'expires_at', nullable: true })
  expiresAt: Date;

  @Column({ name: 'age', type: 'int', default: 0 })
  age: number; // в днях

  @Column({ name: 'usage_count', type: 'int', default: 0 })
  usageCount: number;

  @Column({ name: 'success_rate', type: 'decimal', precision: 5, scale: 2, default: 0.00 })
  successRate: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata: {
    fingerprint?: string;
    riskScore?: number;
    uniqueness?: number;
    [key: string]: any;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdDate: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => ProfileGroup)
  @JoinColumn({ name: 'profile_group_id' })
  profileGroup: ProfileGroup;

  @OneToMany(() => Fingerprint, fingerprint => fingerprint.profile)
  fingerprints: Fingerprint[];

  @OneToMany(() => ProfileUsage, usage => usage.profile)
  usage: ProfileUsage[];
}
