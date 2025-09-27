import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan, PlanStatus, PlanType } from '../../entities/plan.entity';
import { StripeService } from '../stripe/stripe.service';

export interface CreatePlanDto {
  name: string;
  description?: string;
  unitAmount: number;
  currency?: string;
  billingInterval?: string;
  trialPeriodDays?: number;
  maxVisitsPerDay?: number;
  maxCampaigns?: number;
  maxProfiles?: number;
  maxProxies?: number;
  features?: string[];
  isPopular?: boolean;
  sortOrder?: number;
  metadata?: Record<string, any>;
}

export interface UpdatePlanDto extends Partial<CreatePlanDto> {
  status?: PlanStatus;
}

@Injectable()
export class PlanService {
  private readonly logger = new Logger(PlanService.name);

  constructor(
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
    private readonly stripeService: StripeService,
  ) {}

  /**
   * Создает новый план
   */
  async createPlan(createDto: CreatePlanDto): Promise<Plan> {
    this.logger.log(`Создание плана: ${createDto.name}`);

    // Создаем продукт в Stripe
    const stripeProduct = await this.stripeService.createProduct({
      name: createDto.name,
      description: createDto.description,
      metadata: {
        type: 'subscription',
        ...createDto.metadata,
      },
    });

    // Создаем цену в Stripe
    const stripePrice = await this.stripeService.createPrice({
      productId: stripeProduct.id,
      unitAmount: createDto.unitAmount,
      currency: createDto.currency || 'usd',
      billingInterval: (createDto.billingInterval as 'month' | 'year') || 'month',
      metadata: {
        planName: createDto.name,
      },
    });

    // Создаем план в базе данных
    const plan = this.planRepository.create({
      ...createDto,
      stripeProductId: stripeProduct.id,
      stripePriceId: stripePrice.id,
      status: PlanStatus.ACTIVE,
      currency: createDto.currency || 'usd',
      billingInterval: createDto.billingInterval || 'month',
      trialPeriodDays: createDto.trialPeriodDays || 0,
      maxVisitsPerDay: createDto.maxVisitsPerDay || 0,
      maxCampaigns: createDto.maxCampaigns || 0,
      maxProfiles: createDto.maxProfiles || 0,
      maxProxies: createDto.maxProxies || 0,
      features: createDto.features || [],
      isPopular: createDto.isPopular || false,
      sortOrder: createDto.sortOrder || 0,
      metadata: createDto.metadata || {},
    });

    const savedPlan = await this.planRepository.save(plan);
    this.logger.log(`План ${savedPlan.id} создан успешно`);

    return savedPlan;
  }

  /**
   * Получает все планы
   */
  async getPlans(options: {
    page?: number;
    limit?: number;
    status?: PlanStatus;
    type?: PlanType;
  } = {}): Promise<{ plans: Plan[]; total: number }> {
    const { page = 1, limit = 10, status, type } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.planRepository
      .createQueryBuilder('plan')
      .where('1=1')
      .orderBy('plan.sortOrder', 'ASC')
      .addOrderBy('plan.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('plan.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('plan.type = :type', { type });
    }

    const [plans, total] = await queryBuilder.getManyAndCount();

    return { plans, total };
  }

  /**
   * Получает план по ID
   */
  async getPlanById(id: string): Promise<Plan> {
    const plan = await this.planRepository.findOne({ where: { id } });

    if (!plan) {
      throw new NotFoundException('План не найден');
    }

    return plan;
  }

  /**
   * Обновляет план
   */
  async updatePlan(id: string, updateDto: UpdatePlanDto): Promise<Plan> {
    const plan = await this.getPlanById(id);

    // Обновляем продукт в Stripe
    if (plan.stripeProductId) {
      await this.stripeService.updateCustomer(plan.stripeProductId, {
        name: updateDto.name || plan.name,
        metadata: {
          description: updateDto.description || plan.description,
          ...updateDto.metadata,
        },
      });
    }

    // Обновляем план в базе данных
    Object.assign(plan, updateDto);
    plan.updatedAt = new Date();

    const updatedPlan = await this.planRepository.save(plan);
    this.logger.log(`План ${id} обновлен`);

    return updatedPlan;
  }

  /**
   * Удаляет план
   */
  async deletePlan(id: string): Promise<void> {
    const plan = await this.getPlanById(id);

    // Проверяем, что план не используется в активных подписках
    const activeSubscriptions = await this.planRepository
      .createQueryBuilder('plan')
      .leftJoin('plan.subscriptions', 'subscription')
      .where('plan.id = :planId', { planId: id })
      .andWhere('subscription.status = :status', { status: 'active' })
      .getCount();

    if (activeSubscriptions > 0) {
      throw new BadRequestException('Нельзя удалить план, который используется в активных подписках');
    }

    // Архивируем план вместо удаления
    plan.status = PlanStatus.ARCHIVED;
    plan.updatedAt = new Date();

    await this.planRepository.save(plan);
    this.logger.log(`План ${id} архивирован`);
  }

  /**
   * Получает популярные планы
   */
  async getPopularPlans(): Promise<Plan[]> {
    return this.planRepository.find({
      where: { 
        status: PlanStatus.ACTIVE,
        isPopular: true,
      },
      order: { sortOrder: 'ASC' },
    });
  }

  /**
   * Получает планы по типу
   */
  async getPlansByType(type: PlanType): Promise<Plan[]> {
    return this.planRepository.find({
      where: { 
        status: PlanStatus.ACTIVE,
        type,
      },
      order: { sortOrder: 'ASC' },
    });
  }

  /**
   * Получает статистику планов
   */
  async getPlanStats(): Promise<any> {
    const stats = await this.planRepository
      .createQueryBuilder('plan')
      .leftJoin('plan.subscriptions', 'subscription')
      .select([
        'plan.id as planId',
        'plan.name as planName',
        'COUNT(subscription.id) as subscriptionCount',
        'SUM(CASE WHEN subscription.status = \'active\' THEN 1 ELSE 0 END) as activeSubscriptions',
        'AVG(plan.unitAmount) as averagePrice',
      ])
      .groupBy('plan.id, plan.name')
      .getRawMany();

    return stats.map(stat => ({
      planId: stat.planId,
      planName: stat.planName,
      subscriptionCount: parseInt(stat.subscriptionCount) || 0,
      activeSubscriptions: parseInt(stat.activeSubscriptions) || 0,
      averagePrice: parseFloat(stat.averagePrice) || 0,
    }));
  }

  /**
   * Создает предустановленные планы
   */
  async createDefaultPlans(): Promise<void> {
    const defaultPlans = [
      {
        name: 'Starter',
        description: 'Perfect for getting started with web traffic simulation',
        unitAmount: 4900, // $49.00
        currency: 'usd',
        billingInterval: 'month',
        maxVisitsPerDay: 500,
        maxCampaigns: 5,
        maxProfiles: 10,
        maxProxies: 5,
        features: ['Basic Analytics', 'Email Support', 'Standard Profiles'],
        isPopular: false,
        sortOrder: 1,
      },
      {
        name: 'Pro',
        description: 'Advanced features for growing businesses',
        unitAmount: 19900, // $199.00
        currency: 'usd',
        billingInterval: 'month',
        maxVisitsPerDay: 5000,
        maxCampaigns: 25,
        maxProfiles: 50,
        maxProxies: 25,
        features: ['Advanced Analytics', 'Priority Support', 'Custom Profiles', 'API Access'],
        isPopular: true,
        sortOrder: 2,
      },
      {
        name: 'Enterprise',
        description: 'Full-featured solution for large-scale operations',
        unitAmount: 69900, // $699.00
        currency: 'usd',
        billingInterval: 'month',
        maxVisitsPerDay: 30000,
        maxCampaigns: 100,
        maxProfiles: 200,
        maxProxies: 100,
        features: ['Enterprise Analytics', '24/7 Support', 'Custom Profiles', 'API Access', 'White-label', 'Dedicated Manager'],
        isPopular: false,
        sortOrder: 3,
      },
    ];

    for (const planData of defaultPlans) {
      const existingPlan = await this.planRepository.findOne({
        where: { name: planData.name },
      });

      if (!existingPlan) {
        await this.createPlan(planData);
        this.logger.log(`Создан план по умолчанию: ${planData.name}`);
      }
    }

    this.logger.log('Все планы по умолчанию созданы');
  }
}
