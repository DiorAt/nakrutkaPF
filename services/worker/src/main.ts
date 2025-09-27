import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import * as playwright from 'playwright';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('WorkerService');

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

  const port = configService.get('PORT', 3004);
  
  // Проверяем доступность Playwright браузеров
  try {
    const browser = await playwright.chromium.launch({ headless: true });
    await browser.close();
    logger.log('✅ Playwright браузеры готовы к работе');
  } catch (error) {
    logger.error('❌ Ошибка инициализации Playwright:', error);
    process.exit(1);
  }

  await app.listen(port);
  
  logger.log(`🚀 Worker сервис запущен на порту ${port}`);
  logger.log(`📊 Health check: http://localhost:${port}/api/v1/health`);
}

bootstrap().catch((error) => {
  console.error('Ошибка запуска Worker сервиса:', error);
  process.exit(1);
});
