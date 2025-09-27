import { Injectable, Logger } from '@nestjs/common';
import { StripeService } from '../stripe/stripe.service';
import { SubscriptionService } from '../subscription/subscription.service';
import Stripe from 'stripe';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private readonly stripeService: StripeService,
    private readonly subscriptionService: SubscriptionService,
  ) {}

  /**
   * Обрабатывает события от Stripe
   */
  async handleStripeEvent(event: Stripe.Event): Promise<void> {
    this.logger.log(`Обработка Stripe события: ${event.type}`);

    try {
      switch (event.type) {
        case 'customer.created':
          await this.handleCustomerCreated(event.data.object as Stripe.Customer);
          break;
        case 'customer.updated':
          await this.handleCustomerUpdated(event.data.object as Stripe.Customer);
          break;
        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
        case 'invoice.created':
          await this.handleInvoiceCreated(event.data.object as Stripe.Invoice);
          break;
        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;
        case 'invoice.payment_failed':
          await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
          break;
        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
          break;
        default:
          this.logger.debug(`Необработанное событие: ${event.type}`);
      }
    } catch (error) {
      this.logger.error(`Ошибка обработки события ${event.type}:`, error);
      throw error;
    }
  }

  private async handleCustomerCreated(customer: Stripe.Customer): Promise<void> {
    this.logger.log(`Клиент создан: ${customer.id}`);
    // Логика обработки создания клиента
  }

  private async handleCustomerUpdated(customer: Stripe.Customer): Promise<void> {
    this.logger.log(`Клиент обновлен: ${customer.id}`);
    // Логика обработки обновления клиента
  }

  private async handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
    this.logger.log(`Подписка создана: ${subscription.id}`);
    // Логика обработки создания подписки
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    this.logger.log(`Подписка обновлена: ${subscription.id}`);
    await this.subscriptionService.handleStripeWebhook({ type: 'customer.subscription.updated', data: { object: subscription } });
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    this.logger.log(`Подписка удалена: ${subscription.id}`);
    await this.subscriptionService.handleStripeWebhook({ type: 'customer.subscription.deleted', data: { object: subscription } });
  }

  private async handleInvoiceCreated(invoice: Stripe.Invoice): Promise<void> {
    this.logger.log(`Инвойс создан: ${invoice.id}`);
    // Логика обработки создания инвойса
  }

  private async handleInvoicePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    this.logger.log(`Платеж по инвойсу успешен: ${invoice.id}`);
    await this.subscriptionService.handleStripeWebhook({ type: 'invoice.payment_succeeded', data: { object: invoice } });
  }

  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    this.logger.log(`Платеж по инвойсу неудачен: ${invoice.id}`);
    await this.subscriptionService.handleStripeWebhook({ type: 'invoice.payment_failed', data: { object: invoice } });
  }

  private async handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    this.logger.log(`Платежное намерение успешно: ${paymentIntent.id}`);
    // Логика обработки успешного платежа
  }

  private async handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    this.logger.log(`Платежное намерение неудачно: ${paymentIntent.id}`);
    // Логика обработки неудачного платежа
  }
}
