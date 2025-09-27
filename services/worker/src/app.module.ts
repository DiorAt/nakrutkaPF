import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

import { BrowserModule } from './modules/browser/browser.module';
import { SessionModule } from './modules/session/session.module';
import { ProxyModule } from './modules/proxy/proxy.module';
import { ProfileModule } from './modules/profile/profile.module';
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
    BrowserModule,
    SessionModule,
    ProxyModule,
    ProfileModule,
    QueueModule,
    HealthModule,
  ],
})
export class AppModule {}
