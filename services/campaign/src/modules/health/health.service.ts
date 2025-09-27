import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campaign } from '../../entities/campaign.entity';
import { Session } from '../../entities/session.entity';

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
  ) {}

  async getHealth() {
    const campaignCount = await this.campaignRepository.count();
    const sessionCount = await this.sessionRepository.count();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'campaign',
      version: '1.0.0',
      stats: {
        campaigns: campaignCount,
        sessions: sessionCount,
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
