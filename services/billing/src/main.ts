import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('BillingService');

  // Глобальные пайпы
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Устанавливаем глобальный префикс
  app.setGlobalPrefix('api/v1');

  const port = configService.get('PORT', 3009);
  await app.listen(port);
  
  logger.log(`🚀 Billing сервис запущен на порту ${port}`);
  logger.log(`📊 Health check: http://localhost:${port}/api/v1/health`);
}

bootstrap().catch((error) => {
  console.error('Ошибка запуска Billing сервиса:', error);
  process.exit(1);
});
