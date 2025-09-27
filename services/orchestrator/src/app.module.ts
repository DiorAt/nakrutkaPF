import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

import { CampaignModule } from './modules/campaign/campaign.module';
import { WorkerModule } from './modules/worker/worker.module';
import { TaskModule } from './modules/task/task.module';
import { QueueModule } from './modules/queue/queue.module';
import { HealthModule } from './modules/health/health.module';
import { LoggerModule } from './core/logger/logger.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ScheduleModule.forRoot(),
    LoggerModule,
    CampaignModule,
    WorkerModule,
    TaskModule,
    QueueModule,
    HealthModule,
  ],
})
export class AppModule {}
