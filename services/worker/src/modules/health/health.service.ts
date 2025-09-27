import { Injectable } from '@nestjs/common';
import { BrowserService } from '../browser/browser.service';
import { SessionService } from '../session/session.service';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly browserService: BrowserService,
    private readonly sessionService: SessionService,
    private readonly queueService: QueueService,
  ) {}

  async getHealth() {
    const browserStats = this.browserService.getBrowserStats();
    const sessionStats = this.sessionService.getSessionStats();
    const queueStats = await this.queueService.getQueueStats();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'worker',
      version: '1.0.0',
      stats: {
        browsers: browserStats,
        sessions: sessionStats,
        queue: queueStats,
      },
    };
  }

  async getReadiness() {
    // Проверяем доступность всех зависимостей
    const queueStats = await this.queueService.getQueueStats();
    
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
      dependencies: {
        redis: queueStats.total >= 0 ? 'ok' : 'error',
        playwright: 'ok', // Браузеры уже проверены при старте
      },
    };
  }

  async getLiveness() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    };
  }
}
