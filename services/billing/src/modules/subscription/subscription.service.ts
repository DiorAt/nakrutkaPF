import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription, SubscriptionStatus, BillingInterval } from '../../entities/subscription.entity';
import { Plan } from '../../entities/plan.entity';
import { User } from '../../entities/user.entity';
import { StripeService } from '../stripe/stripe.service';

export interface CreateSubscriptionDto {
  planId: string;
  quantity?: number;
  trialPeriodDays?: number;
  paymentMethodId?: string;
}

export interface UpdateSubscriptionDto {
  quantity?: number;
  planId?: string;
  cancelAtPeriodEnd?: boolean;
}

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly stripeService: StripeService,
  ) {}

  /**
   * Создает новую подписку
   */
  async createSubscription(userId: string, createDto: CreateSubscriptionDto): Promise<Subscription> {
    this.logger.log(`Создание подписки для пользователя ${userId}`);

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    const plan = await this.planRepository.findOne({ where: { id: createDto.planId } });
    if (!plan) {
      throw new NotFoundException('План не найден');
    }

    // Проверяем, что у пользователя нет активной подписки
    const existingSubscription = await this.subscriptionRepository.findOne({
      where: { userId, status: SubscriptionStatus.ACTIVE },
    });

    if (existingSubscription) {
      throw new BadRequestException('У пользователя уже есть активная подписка');
    }

    // Создаем подписку в Stripe
    const stripeSubscription = await this.stripeService.createSubscription({
      customerId: user.stripeCustomerId,
      priceId: plan.stripePriceId,
      quantity: createDto.quantity || 1,
      trialPeriodDays: createDto.trialPeriodDays || plan.trialPeriodDays,
      paymentMethodId: createDto.paymentMethodId,
    });

    // Создаем подписку в базе данных
    const subscription = this.subscriptionRepository.create({
      userId,
      planId: plan.id,
      stripeSubscriptionId: stripeSubscription.id,
      stripeCustomerId: user.stripeCustomerId,
      status: stripeSubscription.status === 'active' ? SubscriptionStatus.ACTIVE : SubscriptionStatus.TRIALING,
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      trialStart: stripeSubscription.trial_start ? new Date(stripeSubscription.trial_start * 1000) : null,
      trialEnd: stripeSubscription.trial_end ? new Date(stripeSubscription.trial_end * 1000) : null,
      quantity: createDto.quantity || 1,
      unitAmount: plan.unitAmount,
      currency: plan.currency,
      billingInterval: plan.billingInterval as BillingInterval,
      metadata: stripeSubscription.metadata,
    });

    const savedSubscription = await this.subscriptionRepository.save(subscription);
    this.logger.log(`Подписка ${savedSubscription.id} создана успешно`);

    return savedSubscription;
  }

  /**
   * Получает подписки пользователя
   */
  async getUserSubscriptions(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      status?: SubscriptionStatus;
    } = {},
  ): Promise<{ subscriptions: Subscription[]; total: number }> {
    const { page = 1, limit = 10, status } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.subscriptionRepository
      .createQueryBuilder('subscription')
      .leftJoinAndSelect('subscription.plan', 'plan')
      .where('subscription.userId = :userId', { userId })
      .orderBy('subscription.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('subscription.status = :status', { status });
    }

    const [subscriptions, total] = await queryBuilder.getManyAndCount();

    return { subscriptions, total };
  }

  /**
   * Получает подписку по ID
   */
  async getSubscriptionById(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id, userId },
      relations: ['plan', 'invoices', 'payments'],
    });

    if (!subscription) {
      throw new NotFoundException('Подписка не найдена');
    }

    return subscription;
  }

  /**
   * Обновляет подписку
   */
  async updateSubscription(
    id: string,
    userId: string,
    updateDto: UpdateSubscriptionDto,
  ): Promise<Subscription> {
    const subscription = await this.getSubscriptionById(id, userId);

    // Обновляем подписку в Stripe
    if (subscription.stripeSubscriptionId) {
      await this.stripeService.updateSubscription(subscription.stripeSubscriptionId, {
        quantity: updateDto.quantity,
        priceId: updateDto.planId ? (await this.planRepository.findOne({ where: { id: updateDto.planId } }))?.stripePriceId : undefined,
        cancelAtPeriodEnd: updateDto.cancelAtPeriodEnd,
      });
    }

    // Обновляем подписку в базе данных
    if (updateDto.quantity) {
      subscription.quantity = updateDto.quantity;
    }

    if (updateDto.planId) {
      const plan = await this.planRepository.findOne({ where: { id: updateDto.planId } });
      if (plan) {
        subscription.planId = plan.id;
        subscription.unitAmount = plan.unitAmount;
        subscription.billingInterval = plan.billingInterval as BillingInterval;
      }
    }

    if (updateDto.cancelAtPeriodEnd !== undefined) {
      subscription.cancelAtPeriodEnd = updateDto.cancelAtPeriodEnd;
    }

    subscription.updatedAt = new Date();

    const updatedSubscription = await this.subscriptionRepository.save(subscription);
    this.logger.log(`Подписка ${id} обновлена`);

    return updatedSubscription;
  }

  /**
   * Отменяет подписку
   */
  async cancelSubscription(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.getSubscriptionById(id, userId);

    // Отменяем подписку в Stripe
    if (subscription.stripeSubscriptionId) {
      await this.stripeService.cancelSubscription(subscription.stripeSubscriptionId);
    }

    // Обновляем статус в базе данных
    subscription.status = SubscriptionStatus.CANCELED;
    subscription.canceledAt = new Date();
    subscription.updatedAt = new Date();

    const updatedSubscription = await this.subscriptionRepository.save(subscription);
    this.logger.log(`Подписка ${id} отменена`);

    return updatedSubscription;
  }

  /**
   * Возобновляет подписку
   */
  async resumeSubscription(id: string, userId: string): Promise<Subscription> {
    const subscription = await this.getSubscriptionById(id, userId);

    if (subscription.status !== SubscriptionStatus.CANCELED) {
      throw new BadRequestException('Подписка не отменена');
    }

    // Возобновляем подписку в Stripe
    if (subscription.stripeSubscriptionId) {
      await this.stripeService.resumeSubscription(subscription.stripeSubscriptionId);
    }

    // Обновляем статус в базе данных
    subscription.status = SubscriptionStatus.ACTIVE;
    subscription.canceledAt = null;
    subscription.cancelAtPeriodEnd = false;
    subscription.updatedAt = new Date();

    const updatedSubscription = await this.subscriptionRepository.save(subscription);
    this.logger.log(`Подписка ${id} возобновлена`);

    return updatedSubscription;
  }

  /**
   * Получает активную подписку пользователя
   */
  async getActiveSubscription(userId: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findOne({
      where: { userId, status: SubscriptionStatus.ACTIVE },
      relations: ['plan'],
    });
  }

  /**
   * Проверяет лимиты подписки
   */
  async checkSubscriptionLimits(userId: string, type: 'visits' | 'campaigns' | 'profiles' | 'proxies'): Promise<{
    allowed: boolean;
    limit: number;
    used: number;
    remaining: number;
  }> {
    const subscription = await this.getActiveSubscription(userId);

    if (!subscription) {
      return {
        allowed: false,
        limit: 0,
        used: 0,
        remaining: 0,
      };
    }

    const plan = subscription.plan;
    let limit = 0;

    switch (type) {
      case 'visits':
        limit = plan.maxVisitsPerDay;
        break;
      case 'campaigns':
        limit = plan.maxCampaigns;
        break;
      case 'profiles':
        limit = plan.maxProfiles;
        break;
      case 'proxies':
        limit = plan.maxProxies;
        break;
    }

    // Здесь должна быть логика подсчета использованных ресурсов
    // Пока что возвращаем заглушку
    const used = 0;
    const remaining = Math.max(0, limit - used);

    return {
      allowed: remaining > 0,
      limit,
      used,
      remaining,
    };
  }

  /**
   * Получает статистику подписки
   */
  async getSubscriptionStats(id: string, userId: string): Promise<any> {
    const subscription = await this.getSubscriptionById(id, userId);

    const totalInvoices = await this.subscriptionRepository
      .createQueryBuilder('subscription')
      .leftJoin('subscription.invoices', 'invoice')
      .where('subscription.id = :id', { id })
      .getCount();

    const totalPayments = await this.subscriptionRepository
      .createQueryBuilder('subscription')
      .leftJoin('subscription.payments', 'payment')
      .where('subscription.id = :id', { id })
      .andWhere('payment.status = :status', { status: 'succeeded' })
      .getCount();

    return {
      subscriptionId: id,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      trialStart: subscription.trialStart,
      trialEnd: subscription.trialEnd,
      quantity: subscription.quantity,
      unitAmount: subscription.unitAmount,
      currency: subscription.currency,
      billingInterval: subscription.billingInterval,
      totalInvoices,
      totalPayments,
      plan: subscription.plan,
    };
  }

  /**
   * Обрабатывает webhook от Stripe
   */
  async handleStripeWebhook(event: any): Promise<void> {
    const { type, data } = event;

    switch (type) {
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(data.object);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(data.object);
        break;
      case 'invoice.payment_succeeded':
        await this.handleInvoicePaymentSucceeded(data.object);
        break;
      case 'invoice.payment_failed':
        await this.handleInvoicePaymentFailed(data.object);
        break;
      default:
        this.logger.debug(`Необработанный webhook: ${type}`);
    }
  }

  private async handleSubscriptionUpdated(stripeSubscription: any): Promise<void> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { stripeSubscriptionId: stripeSubscription.id },
    });

    if (subscription) {
      subscription.status = this.mapStripeStatus(stripeSubscription.status);
      subscription.currentPeriodStart = new Date(stripeSubscription.current_period_start * 1000);
      subscription.currentPeriodEnd = new Date(stripeSubscription.current_period_end * 1000);
      subscription.updatedAt = new Date();

      await this.subscriptionRepository.save(subscription);
      this.logger.log(`Подписка ${subscription.id} обновлена через webhook`);
    }
  }

  private async handleSubscriptionDeleted(stripeSubscription: any): Promise<void> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { stripeSubscriptionId: stripeSubscription.id },
    });

    if (subscription) {
      subscription.status = SubscriptionStatus.CANCELED;
      subscription.canceledAt = new Date();
      subscription.updatedAt = new Date();

      await this.subscriptionRepository.save(subscription);
      this.logger.log(`Подписка ${subscription.id} отменена через webhook`);
    }
  }

  private async handleInvoicePaymentSucceeded(stripeInvoice: any): Promise<void> {
    // Логика обработки успешного платежа
    this.logger.log(`Платеж успешен для invoice ${stripeInvoice.id}`);
  }

  private async handleInvoicePaymentFailed(stripeInvoice: any): Promise<void> {
    // Логика обработки неудачного платежа
    this.logger.log(`Платеж неудачен для invoice ${stripeInvoice.id}`);
  }

  private mapStripeStatus(stripeStatus: string): SubscriptionStatus {
    const statusMap = {
      active: SubscriptionStatus.ACTIVE,
      canceled: SubscriptionStatus.CANCELED,
      incomplete: SubscriptionStatus.INACTIVE,
      incomplete_expired: SubscriptionStatus.INACTIVE,
      past_due: SubscriptionStatus.PAST_DUE,
      trialing: SubscriptionStatus.TRIALING,
      unpaid: SubscriptionStatus.UNPAID,
    };

    return statusMap[stripeStatus] || SubscriptionStatus.INACTIVE;
  }
}
