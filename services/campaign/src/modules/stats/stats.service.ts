import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campaign } from '../../entities/campaign.entity';
import { Session } from '../../entities/session.entity';

@Injectable()
export class StatsService {
  private readonly logger = new Logger(StatsService.name);

  constructor(
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
  ) {}

  /**
   * Получает общую статистику пользователя
   */
  async getUserStats(userId: string): Promise<any> {
    const campaigns = await this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.userId = :userId', { userId })
      .getMany();

    const sessions = await this.sessionRepository
      .createQueryBuilder('session')
      .where('session.userId = :userId', { userId })
      .getMany();

    return {
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter(c => c.status === 'active').length,
      totalSessions: sessions.length,
      successfulSessions: sessions.filter(s => s.success).length,
      totalVisits: sessions.reduce((sum, s) => sum + s.pageViews, 0),
      successRate: sessions.length > 0 ? 
        (sessions.filter(s => s.success).length / sessions.length) * 100 : 0,
    };
  }
}
