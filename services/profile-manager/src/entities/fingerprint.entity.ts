import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Profile } from './profile.entity';

export enum FingerprintType {
  CANVAS = 'canvas',
  AUDIO = 'audio',
  WEBGL = 'webgl',
  FONTS = 'fonts',
  PLUGINS = 'plugins',
  SCREEN = 'screen',
  TIMEZONE = 'timezone',
  LANGUAGE = 'language',
  WEBRTC = 'webrtc',
  BATTERY = 'battery',
  HARDWARE = 'hardware',
  COMPOSITE = 'composite',
}

@Entity('fingerprints')
export class Fingerprint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'profile_id' })
  profileId: string;

  @Column({
    type: 'enum',
    enum: FingerprintType,
  })
  type: FingerprintType;

  @Column({ name: 'fingerprint_hash', length: 64 })
  fingerprintHash: string;

  @Column({ type: 'text' })
  data: string;

  @Column({ name: 'uniqueness_score', type: 'decimal', precision: 5, scale: 4, default: 0.0000 })
  uniquenessScore: number;

  @Column({ name: 'risk_score', type: 'decimal', precision: 5, scale: 4, default: 0.0000 })
  riskScore: number;

  @Column({ name: 'is_unique', type: 'boolean', default: true })
  isUnique: boolean;

  @Column({ name: 'collision_count', type: 'int', default: 0 })
  collisionCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => Profile, profile => profile.fingerprints)
  @JoinColumn({ name: 'profile_id' })
  profile: Profile;
}
