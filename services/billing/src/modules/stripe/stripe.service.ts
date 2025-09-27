import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe;

  constructor(private readonly configService: ConfigService) {
    this.stripe = new Stripe(
      this.configService.get('STRIPE_SECRET_KEY'),
      {
        apiVersion: '2023-10-16',
      }
    );
  }

  /**
   * Создает клиента в Stripe
   */
  async createCustomer(customerData: {
    email: string;
    name: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Customer> {
    try {
      const customer = await this.stripe.customers.create({
        email: customerData.email,
        name: customerData.name,
        metadata: customerData.metadata || {},
      });

      this.logger.log(`Клиент Stripe создан: ${customer.id}`);
      return customer;
    } catch (error) {
      this.logger.error('Ошибка создания клиента Stripe:', error);
      throw error;
    }
  }

  /**
   * Обновляет клиента в Stripe
   */
  async updateCustomer(customerId: string, updateData: {
    email?: string;
    name?: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Customer> {
    try {
      const customer = await this.stripe.customers.update(customerId, updateData);
      this.logger.log(`Клиент Stripe обновлен: ${customerId}`);
      return customer;
    } catch (error) {
      this.logger.error('Ошибка обновления клиента Stripe:', error);
      throw error;
    }
  }

  /**
   * Создает подписку в Stripe
   */
  async createSubscription(subscriptionData: {
    customerId: string;
    priceId: string;
    quantity?: number;
    trialPeriodDays?: number;
    paymentMethodId?: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Subscription> {
    try {
      const subscriptionParams: Stripe.SubscriptionCreateParams = {
        customer: subscriptionData.customerId,
        items: [{
          price: subscriptionData.priceId,
          quantity: subscriptionData.quantity || 1,
        }],
        metadata: subscriptionData.metadata || {},
        expand: ['latest_invoice.payment_intent'],
      };

      if (subscriptionData.trialPeriodDays && subscriptionData.trialPeriodDays > 0) {
        subscriptionParams.trial_period_days = subscriptionData.trialPeriodDays;
      }

      if (subscriptionData.paymentMethodId) {
        subscriptionParams.default_payment_method = subscriptionData.paymentMethodId;
      }

      const subscription = await this.stripe.subscriptions.create(subscriptionParams);
      this.logger.log(`Подписка Stripe создана: ${subscription.id}`);
      return subscription;
    } catch (error) {
      this.logger.error('Ошибка создания подписки Stripe:', error);
      throw error;
    }
  }

  /**
   * Обновляет подписку в Stripe
   */
  async updateSubscription(subscriptionId: string, updateData: {
    quantity?: number;
    priceId?: string;
    cancelAtPeriodEnd?: boolean;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Subscription> {
    try {
      const updateParams: Stripe.SubscriptionUpdateParams = {
        metadata: updateData.metadata || {},
      };

      if (updateData.quantity !== undefined) {
        updateParams.items = [{
          id: (await this.stripe.subscriptions.retrieve(subscriptionId)).items.data[0].id,
          quantity: updateData.quantity,
        }];
      }

      if (updateData.priceId) {
        updateParams.items = [{
          id: (await this.stripe.subscriptions.retrieve(subscriptionId)).items.data[0].id,
          price: updateData.priceId,
        }];
      }

      if (updateData.cancelAtPeriodEnd !== undefined) {
        updateParams.cancel_at_period_end = updateData.cancelAtPeriodEnd;
      }

      const subscription = await this.stripe.subscriptions.update(subscriptionId, updateParams);
      this.logger.log(`Подписка Stripe обновлена: ${subscriptionId}`);
      return subscription;
    } catch (error) {
      this.logger.error('Ошибка обновления подписки Stripe:', error);
      throw error;
    }
  }

  /**
   * Отменяет подписку в Stripe
   */
  async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      const subscription = await this.stripe.subscriptions.cancel(subscriptionId);
      this.logger.log(`Подписка Stripe отменена: ${subscriptionId}`);
      return subscription;
    } catch (error) {
      this.logger.error('Ошибка отмены подписки Stripe:', error);
      throw error;
    }
  }

  /**
   * Возобновляет подписку в Stripe
   */
  async resumeSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      const subscription = await this.stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: false,
      });
      this.logger.log(`Подписка Stripe возобновлена: ${subscriptionId}`);
      return subscription;
    } catch (error) {
      this.logger.error('Ошибка возобновления подписки Stripe:', error);
      throw error;
    }
  }

  /**
   * Создает цену в Stripe
   */
  async createPrice(priceData: {
    productId: string;
    unitAmount: number;
    currency: string;
    billingInterval: 'month' | 'year';
    metadata?: Record<string, string>;
  }): Promise<Stripe.Price> {
    try {
      const price = await this.stripe.prices.create({
        product: priceData.productId,
        unit_amount: priceData.unitAmount,
        currency: priceData.currency,
        recurring: {
          interval: priceData.billingInterval,
        },
        metadata: priceData.metadata || {},
      });

      this.logger.log(`Цена Stripe создана: ${price.id}`);
      return price;
    } catch (error) {
      this.logger.error('Ошибка создания цены Stripe:', error);
      throw error;
    }
  }

  /**
   * Создает продукт в Stripe
   */
  async createProduct(productData: {
    name: string;
    description?: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Product> {
    try {
      const product = await this.stripe.products.create({
        name: productData.name,
        description: productData.description,
        metadata: productData.metadata || {},
      });

      this.logger.log(`Продукт Stripe создан: ${product.id}`);
      return product;
    } catch (error) {
      this.logger.error('Ошибка создания продукта Stripe:', error);
      throw error;
    }
  }

  /**
   * Создает платежный метод
   */
  async createPaymentMethod(paymentMethodData: {
    type: 'card';
    card: {
      number: string;
      exp_month: number;
      exp_year: number;
      cvc: string;
    };
  }): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.create(paymentMethodData);
      this.logger.log(`Платежный метод Stripe создан: ${paymentMethod.id}`);
      return paymentMethod;
    } catch (error) {
      this.logger.error('Ошибка создания платежного метода Stripe:', error);
      throw error;
    }
  }

  /**
   * Привязывает платежный метод к клиенту
   */
  async attachPaymentMethod(paymentMethodId: string, customerId: string): Promise<Stripe.PaymentMethod> {
    try {
      const paymentMethod = await this.stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });
      this.logger.log(`Платежный метод привязан к клиенту: ${customerId}`);
      return paymentMethod;
    } catch (error) {
      this.logger.error('Ошибка привязки платежного метода:', error);
      throw error;
    }
  }

  /**
   * Создает платежное намерение
   */
  async createPaymentIntent(paymentIntentData: {
    amount: number;
    currency: string;
    customerId?: string;
    paymentMethodId?: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.PaymentIntent> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: paymentIntentData.amount,
        currency: paymentIntentData.currency,
        customer: paymentIntentData.customerId,
        payment_method: paymentIntentData.paymentMethodId,
        metadata: paymentIntentData.metadata || {},
        automatic_payment_methods: {
          enabled: true,
        },
      });

      this.logger.log(`Платежное намерение Stripe создано: ${paymentIntent.id}`);
      return paymentIntent;
    } catch (error) {
      this.logger.error('Ошибка создания платежного намерения Stripe:', error);
      throw error;
    }
  }

  /**
   * Подтверждает платежное намерение
   */
  async confirmPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId);
      this.logger.log(`Платежное намерение Stripe подтверждено: ${paymentIntentId}`);
      return paymentIntent;
    } catch (error) {
      this.logger.error('Ошибка подтверждения платежного намерения Stripe:', error);
      throw error;
    }
  }

  /**
   * Создает возврат
   */
  async createRefund(refundData: {
    paymentIntentId: string;
    amount?: number;
    reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
    metadata?: Record<string, string>;
  }): Promise<Stripe.Refund> {
    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: refundData.paymentIntentId,
        amount: refundData.amount,
        reason: refundData.reason,
        metadata: refundData.metadata || {},
      });

      this.logger.log(`Возврат Stripe создан: ${refund.id}`);
      return refund;
    } catch (error) {
      this.logger.error('Ошибка создания возврата Stripe:', error);
      throw error;
    }
  }

  /**
   * Получает подписку по ID
   */
  async getSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
      return subscription;
    } catch (error) {
      this.logger.error('Ошибка получения подписки Stripe:', error);
      throw error;
    }
  }

  /**
   * Получает клиента по ID
   */
  async getCustomer(customerId: string): Promise<Stripe.Customer> {
    try {
      const customer = await this.stripe.customers.retrieve(customerId) as Stripe.Customer;
      return customer;
    } catch (error) {
      this.logger.error('Ошибка получения клиента Stripe:', error);
      throw error;
    }
  }

  /**
   * Получает инвойс по ID
   */
  async getInvoice(invoiceId: string): Promise<Stripe.Invoice> {
    try {
      const invoice = await this.stripe.invoices.retrieve(invoiceId);
      return invoice;
    } catch (error) {
      this.logger.error('Ошибка получения инвойса Stripe:', error);
      throw error;
    }
  }

  /**
   * Верифицирует webhook подпись
   */
  verifyWebhookSignature(payload: string, signature: string): Stripe.Event {
    try {
      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.configService.get('STRIPE_WEBHOOK_SECRET')
      );
      return event;
    } catch (error) {
      this.logger.error('Ошибка верификации webhook подписи:', error);
      throw error;
    }
  }
}
