import { Controller, Post, Req, Res, Headers, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { WebhookService } from './webhook.service';
import { StripeService } from '../stripe/stripe.service';

@Controller('webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    private readonly webhookService: WebhookService,
    private readonly stripeService: StripeService,
  ) {}

  @Post('stripe')
  async handleStripeWebhook(
    @Req() req: Request,
    @Res() res: Response,
    @Headers('stripe-signature') signature: string,
  ) {
    try {
      const payload = req.body;
      const event = this.stripeService.verifyWebhookSignature(payload, signature);

      await this.webhookService.handleStripeEvent(event);

      res.status(200).json({ received: true });
    } catch (error) {
      this.logger.error('Ошибка обработки Stripe webhook:', error);
      res.status(400).json({ error: 'Webhook error' });
    }
  }
}
