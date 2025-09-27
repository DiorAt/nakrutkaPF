import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Campaign, CampaignStatus, CampaignType } from '../../entities/campaign.entity';
import { Session, SessionStatus } from '../../entities/session.entity';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

export interface CreateCampaignDto {
  name: string;
  description?: string;
  targetUrl: string;
  type: CampaignType;
  keywords: string[];
  dailyQuota: number;
  proxyGroupId?: string;
  profileGroupId?: string;
  settings: {
    minSessionDuration: number;
    maxSessionDuration: number;
    minPageViews: number;
    maxPageViews: number;
    bounceRate: number;
    customActions?: any[];
  };
}

export interface UpdateCampaignDto extends Partial<CreateCampaignDto> {
  status?: CampaignStatus;
}

@Injectable()
export class CampaignService {
  private readonly logger = new Logger(CampaignService.name);
  private readonly orchestratorUrl: string;

  constructor(
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    private readonly configService: ConfigService,
  ) {
    this.orchestratorUrl = configService.get('ORCHESTRATOR_URL', 'http://orchestrator:3005/api/v1');
  }

  /**
   * Создает новую кампанию
   */
  async createCampaign(userId: string, createDto: CreateCampaignDto): Promise<Campaign> {
    this.logger.log(`Создание кампании для пользователя ${userId}`);

    const campaign = this.campaignRepository.create({
      userId,
      ...createDto,
      status: CampaignStatus.DRAFT,
      usedQuota: 0,
    });

    const savedCampaign = await this.campaignRepository.save(campaign);
    this.logger.log(`Кампания ${savedCampaign.id} создана успешно`);

    return savedCampaign;
  }

  /**
   * Получает кампании пользователя
   */
  async getUserCampaigns(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      status?: CampaignStatus;
    } = {},
  ): Promise<{ campaigns: Campaign[]; total: number }> {
    const { page = 1, limit = 10, status } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.campaignRepository
      .createQueryBuilder('campaign')
      .where('campaign.userId = :userId', { userId })
      .orderBy('campaign.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('campaign.status = :status', { status });
    }

    const [campaigns, total] = await queryBuilder.getManyAndCount();

    return { campaigns, total };
  }

  /**
   * Получает кампанию по ID
   */
  async getCampaignById(id: string, userId: string): Promise<Campaign> {
    const campaign = await this.campaignRepository.findOne({
      where: { id, userId },
      relations: ['sessions'],
    });

    if (!campaign) {
      throw new NotFoundException('Кампания не найдена');
    }

    return campaign;
  }

  /**
   * Обновляет кампанию
   */
  async updateCampaign(
    id: string,
    userId: string,
    updateDto: UpdateCampaignDto,
  ): Promise<Campaign> {
    const campaign = await this.getCampaignById(id, userId);

    Object.assign(campaign, updateDto);
    campaign.updatedAt = new Date();

    const updatedCampaign = await this.campaignRepository.save(campaign);
    this.logger.log(`Кампания ${id} обновлена`);

    return updatedCampaign;
  }

  /**
   * Удаляет кампанию
   */
  async deleteCampaign(id: string, userId: string): Promise<void> {
    const campaign = await this.getCampaignById(id, userId);

    // Проверяем, что кампания не активна
    if (campaign.status === CampaignStatus.ACTIVE) {
      throw new BadRequestException('Нельзя удалить активную кампанию');
    }

    await this.campaignRepository.remove(campaign);
    this.logger.log(`Кампания ${id} удалена`);
  }

  /**
   * Запускает кампанию
   */
  async startCampaign(id: string, userId: string): Promise<Campaign> {
    const campaign = await this.getCampaignById(id, userId);

    if (campaign.status !== CampaignStatus.DRAFT && campaign.status !== CampaignStatus.PAUSED) {
      throw new BadRequestException('Кампания уже запущена или завершена');
    }

    // Проверяем квоты пользователя
    await this.checkUserQuotas(userId, campaign.dailyQuota);

    campaign.status = CampaignStatus.ACTIVE;
    campaign.startedAt = new Date();
    campaign.updatedAt = new Date();

    const updatedCampaign = await this.campaignRepository.save(campaign);

    // Запускаем создание задач в Orchestrator
    await this.scheduleCampaignTasks(updatedCampaign);

    this.logger.log(`Кампания ${id} запущена`);
    return updatedCampaign;
  }

  /**
   * Приостанавливает кампанию
   */
  async pauseCampaign(id: string, userId: string): Promise<Campaign> {
    const campaign = await this.getCampaignById(id, userId);

    if (campaign.status !== CampaignStatus.ACTIVE) {
      throw new BadRequestException('Кампания не активна');
    }

    campaign.status = CampaignStatus.PAUSED;
    campaign.updatedAt = new Date();

    const updatedCampaign = await this.campaignRepository.save(campaign);

    // Останавливаем задачи в Orchestrator
    await this.stopCampaignTasks(updatedCampaign);

    this.logger.log(`Кампания ${id} приостановлена`);
    return updatedCampaign;
  }

  /**
   * Останавливает кампанию
   */
  async stopCampaign(id: string, userId: string): Promise<Campaign> {
    const campaign = await this.getCampaignById(id, userId);

    campaign.status = CampaignStatus.COMPLETED;
    campaign.completedAt = new Date();
    campaign.updatedAt = new Date();

    const updatedCampaign = await this.campaignRepository.save(campaign);

    // Останавливаем задачи в Orchestrator
    await this.stopCampaignTasks(updatedCampaign);

    this.logger.log(`Кампания ${id} остановлена`);
    return updatedCampaign;
  }

  /**
   * Получает статистику кампании
   */
  async getCampaignStats(id: string, userId: string): Promise<any> {
    const campaign = await this.getCampaignById(id, userId);

    const stats = await this.sessionRepository
      .createQueryBuilder('session')
      .select([
        'COUNT(*) as totalSessions',
        'COUNT(CASE WHEN session.success = true THEN 1 END) as successfulSessions',
        'COUNT(CASE WHEN session.success = false THEN 1 END) as failedSessions',
        'AVG(session.duration) as averageDuration',
        'AVG(session.pageViews) as averagePageViews',
      ])
      .where('session.campaignId = :campaignId', { campaignId: id })
      .getRawOne();

    return {
      campaignId: id,
      totalSessions: parseInt(stats.totalSessions) || 0,
      successfulSessions: parseInt(stats.successfulSessions) || 0,
      failedSessions: parseInt(stats.failedSessions) || 0,
      averageDuration: parseFloat(stats.averageDuration) || 0,
      averagePageViews: parseFloat(stats.averagePageViews) || 0,
      successRate: stats.totalSessions > 0 ? 
        (stats.successfulSessions / stats.totalSessions) * 100 : 0,
      usedQuota: campaign.usedQuota,
      dailyQuota: campaign.dailyQuota,
      quotaUsage: campaign.dailyQuota > 0 ? 
        (campaign.usedQuota / campaign.dailyQuota) * 100 : 0,
    };
  }

  /**
   * Создает задачи для кампании в Orchestrator
   */
  private async scheduleCampaignTasks(campaign: Campaign): Promise<void> {
    try {
      const tasks = [];

      // Создаем задачи на основе дневной квоты
      const sessionsPerHour = Math.ceil(campaign.dailyQuota / 24);
      
      for (let hour = 0; hour < 24; hour++) {
        const scheduledAt = new Date();
        scheduledAt.setHours(hour, Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));

        for (let i = 0; i < sessionsPerHour; i++) {
          const task = {
            campaignId: campaign.id,
            userId: campaign.userId,
            targetUrl: campaign.targetUrl,
            profileId: campaign.profileGroupId, // Будет заменено на конкретный профиль
            proxyId: campaign.proxyGroupId, // Будет заменено на конкретный прокси
            settings: campaign.settings,
            priority: 5,
            scheduledAt,
          };

          tasks.push(task);
        }
      }

      // Отправляем задачи в Orchestrator
      await axios.post(`${this.orchestratorUrl}/task/session`, { tasks });

      this.logger.log(`Создано ${tasks.length} задач для кампании ${campaign.id}`);
    } catch (error) {
      this.logger.error(`Ошибка создания задач для кампании ${campaign.id}:`, error);
      throw error;
    }
  }

  /**
   * Останавливает задачи кампании в Orchestrator
   */
  private async stopCampaignTasks(campaign: Campaign): Promise<void> {
    try {
      // Здесь должна быть логика остановки задач в Orchestrator
      this.logger.log(`Остановлены задачи для кампании ${campaign.id}`);
    } catch (error) {
      this.logger.error(`Ошибка остановки задач для кампании ${campaign.id}:`, error);
    }
  }

  /**
   * Проверяет квоты пользователя
   */
  private async checkUserQuotas(userId: string, requestedQuota: number): Promise<void> {
    // Здесь должна быть проверка подписки пользователя и его лимитов
    // Пока что простая заглушка
    this.logger.debug(`Проверка квот для пользователя ${userId}: ${requestedQuota}`);
  }

  /**
   * Обрабатывает завершение сессии
   */
  async handleSessionCompletion(sessionId: string, result: any): Promise<void> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId },
      relations: ['campaign'],
    });

    if (!session) {
      this.logger.warn(`Сессия ${sessionId} не найдена`);
      return;
    }

    // Обновляем сессию
    session.status = result.success ? SessionStatus.COMPLETED : SessionStatus.FAILED;
    session.endedAt = new Date();
    session.duration = result.duration;
    session.pageViews = result.pageViews;
    session.success = result.success;
    session.errorMessage = result.errorMessage;
    session.harData = result.harData;
    session.screenshots = result.screenshots;
    session.videoUrl = result.videoUrl;
    session.updatedAt = new Date();

    await this.sessionRepository.save(session);

    // Обновляем квоты кампании
    if (session.campaign && result.success) {
      await this.campaignRepository.increment(
        { id: session.campaignId },
        'usedQuota',
        1,
      );
    }

    this.logger.log(`Сессия ${sessionId} обработана: ${result.success ? 'успешно' : 'с ошибкой'}`);
  }

  /**
   * Проверяет квоты кампаний каждый час
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkCampaignQuotas(): Promise<void> {
    this.logger.debug('Проверка квот кампаний');

    const activeCampaigns = await this.campaignRepository.find({
      where: { status: CampaignStatus.ACTIVE },
    });

    for (const campaign of activeCampaigns) {
      if (campaign.usedQuota >= campaign.dailyQuota) {
        campaign.status = CampaignStatus.COMPLETED;
        campaign.completedAt = new Date();
        await this.campaignRepository.save(campaign);
        
        this.logger.log(`Кампания ${campaign.id} завершена по достижению квоты`);
      }
    }
  }

  /**
   * Сброс дневных квот в полночь
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async resetDailyQuotas(): Promise<void> {
    this.logger.log('Сброс дневных квот');

    await this.campaignRepository.update(
      { status: CampaignStatus.ACTIVE },
      { usedQuota: 0 },
    );
  }
}
