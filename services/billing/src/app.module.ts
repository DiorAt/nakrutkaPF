import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SubscriptionModule } from './modules/subscription/subscription.module';
import { InvoiceModule } from './modules/invoice/invoice.module';
import { PaymentModule } from './modules/payment/payment.module';
import { PlanModule } from './modules/plan/plan.module';
import { WebhookModule } from './modules/webhook/webhook.module';
import { UsageModule } from './modules/usage/usage.module';
import { StatsModule } from './modules/stats/stats.module';
import { HealthModule } from './modules/health/health.module';
import { LoggerModule } from './core/logger/logger.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 5432,
        username: process.env.DB_USERNAME || 'priliv',
        password: process.env.DB_PASSWORD || 'priliv123',
        database: process.env.DB_DATABASE || 'priliv',
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: process.env.NODE_ENV !== 'production',
        logging: process.env.NODE_ENV === 'development',
      }),
    }),
    LoggerModule,
    SubscriptionModule,
    InvoiceModule,
    PaymentModule,
    PlanModule,
    WebhookModule,
    UsageModule,
    StatsModule,
    HealthModule,
  ],
})
export class AppModule {}
