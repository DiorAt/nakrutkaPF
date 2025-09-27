import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProfileModule } from './modules/profile/profile.module';
import { ProfileGroupModule } from './modules/profile-group/profile-group.module';
import { FingerprintModule } from './modules/fingerprint/fingerprint.module';
import { GeneratorModule } from './modules/generator/generator.module';
import { AgingModule } from './modules/aging/aging.module';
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
    ProfileModule,
    ProfileGroupModule,
    FingerprintModule,
    GeneratorModule,
    AgingModule,
    StatsModule,
    HealthModule,
  ],
})
export class AppModule {}
