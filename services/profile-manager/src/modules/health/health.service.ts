import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from '../../entities/profile.entity';
import { ProfileGroup } from '../../entities/profile-group.entity';
import { Fingerprint } from '../../entities/fingerprint.entity';
import { ProfileUsage } from '../../entities/profile-usage.entity';

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    @InjectRepository(ProfileGroup)
    private readonly profileGroupRepository: Repository<ProfileGroup>,
    @InjectRepository(Fingerprint)
    private readonly fingerprintRepository: Repository<Fingerprint>,
    @InjectRepository(ProfileUsage)
    private readonly usageRepository: Repository<ProfileUsage>,
  ) {}

  async getHealth() {
    const profileCount = await this.profileRepository.count();
    const groupCount = await this.profileGroupRepository.count();
    const fingerprintCount = await this.fingerprintRepository.count();
    const usageCount = await this.usageRepository.count();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'profile-manager',
      version: '1.0.0',
      stats: {
        profiles: profileCount,
        groups: groupCount,
        fingerprints: fingerprintCount,
        usage: usageCount,
      },
    };
  }

  async getReadiness() {
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  async getLiveness() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
