import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session, SessionStatus } from '../../entities/session.entity';
import { Campaign } from '../../entities/campaign.entity';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);

  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
  ) {}

  /**
   * Создает новую сессию
   */
  async createSession(sessionData: {
    userId: string;
    campaignId?: string;
    profileId: string;
    proxyId?: string;
    targetUrl: string;
  }): Promise<Session> {
    const session = this.sessionRepository.create({
      ...sessionData,
      status: SessionStatus.PENDING,
    });

    const savedSession = await this.sessionRepository.save(session);
    this.logger.log(`Сессия ${savedSession.id} создана`);

    return savedSession;
  }

  /**
   * Получает сессии пользователя
   */
  async getUserSessions(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      campaignId?: string;
      status?: SessionStatus;
    } = {},
  ): Promise<{ sessions: Session[]; total: number }> {
    const { page = 1, limit = 10, campaignId, status } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.sessionRepository
      .createQueryBuilder('session')
      .leftJoinAndSelect('session.campaign', 'campaign')
      .where('session.userId = :userId', { userId })
      .orderBy('session.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (campaignId) {
      queryBuilder.andWhere('session.campaignId = :campaignId', { campaignId });
    }

    if (status) {
      queryBuilder.andWhere('session.status = :status', { status });
    }

    const [sessions, total] = await queryBuilder.getManyAndCount();

    return { sessions, total };
  }

  /**
   * Получает сессию по ID
   */
  async getSessionById(id: string, userId: string): Promise<Session> {
    const session = await this.sessionRepository.findOne({
      where: { id, userId },
      relations: ['campaign'],
    });

    if (!session) {
      throw new Error('Сессия не найдена');
    }

    return session;
  }

  /**
   * Обновляет статус сессии
   */
  async updateSessionStatus(
    id: string,
    status: SessionStatus,
    data?: {
      duration?: number;
      pageViews?: number;
      success?: boolean;
      errorMessage?: string;
      harData?: any;
      screenshots?: string[];
      videoUrl?: string;
    },
  ): Promise<Session> {
    const session = await this.sessionRepository.findOne({ where: { id } });

    if (!session) {
      throw new Error('Сессия не найдена');
    }

    session.status = status;
    
    if (data) {
      Object.assign(session, data);
    }

    if (status === SessionStatus.COMPLETED || status === SessionStatus.FAILED) {
      session.endedAt = new Date();
      if (session.startedAt) {
        session.duration = session.endedAt.getTime() - session.startedAt.getTime();
      }
    }

    session.updatedAt = new Date();

    const updatedSession = await this.sessionRepository.save(session);
    this.logger.log(`Сессия ${id} обновлена: ${status}`);

    return updatedSession;
  }

  /**
   * Получает статистику сессий
   */
  async getSessionStats(userId: string, campaignId?: string): Promise<any> {
    const queryBuilder = this.sessionRepository
      .createQueryBuilder('session')
      .where('session.userId = :userId', { userId });

    if (campaignId) {
      queryBuilder.andWhere('session.campaignId = :campaignId', { campaignId });
    }

    const stats = await queryBuilder
      .select([
        'COUNT(*) as totalSessions',
        'COUNT(CASE WHEN session.success = true THEN 1 END) as successfulSessions',
        'COUNT(CASE WHEN session.success = false THEN 1 END) as failedSessions',
        'AVG(session.duration) as averageDuration',
        'AVG(session.pageViews) as averagePageViews',
      ])
      .getRawOne();

    return {
      totalSessions: parseInt(stats.totalSessions) || 0,
      successfulSessions: parseInt(stats.successfulSessions) || 0,
      failedSessions: parseInt(stats.failedSessions) || 0,
      averageDuration: parseFloat(stats.averageDuration) || 0,
      averagePageViews: parseFloat(stats.averagePageViews) || 0,
      successRate: stats.totalSessions > 0 ? 
        (stats.successfulSessions / stats.totalSessions) * 100 : 0,
    };
  }
}
