import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '../../entities/subscription.entity';
import { Plan } from '../../entities/plan.entity';
import { Invoice } from '../../entities/invoice.entity';
import { Payment } from '../../entities/payment.entity';

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
  ) {}

  async getHealth() {
    const subscriptionCount = await this.subscriptionRepository.count();
    const planCount = await this.planRepository.count();
    const invoiceCount = await this.invoiceRepository.count();
    const paymentCount = await this.paymentRepository.count();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'billing',
      version: '1.0.0',
      stats: {
        subscriptions: subscriptionCount,
        plans: planCount,
        invoices: invoiceCount,
        payments: paymentCount,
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
