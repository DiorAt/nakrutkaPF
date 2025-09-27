import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BrowserService } from '../browser/browser.service';
import {
  SessionTask,
  SessionResult,
  SessionContext,
  SessionMetrics,
  BrowserProfile,
  ProxyConfig,
  CustomAction,
} from '../../interfaces/session.interface';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly apiUrl: string;
  private activeSessions = new Map<string, SessionContext>();

  constructor(
    private readonly browserService: BrowserService,
    private readonly configService: ConfigService,
  ) {
    this.apiUrl = configService.get('API_URL', 'http://api-gateway:3000/api/v1');
  }

  /**
   * Запускает новую сессию браузерной автоматизации
   */
  async startSession(task: SessionTask): Promise<SessionResult> {
    const sessionId = uuidv4();
    const startTime = new Date();

    this.logger.log(`Запуск сессии ${sessionId} для задачи ${task.id}`);

    try {
      // Получаем профиль браузера
      const profile = await this.getBrowserProfile(task.profileId);
      
      // Получаем конфигурацию прокси если указан
      let proxy: ProxyConfig | undefined;
      if (task.proxyId) {
        proxy = await this.getProxyConfig(task.proxyId);
      }

      // Создаем браузер и контекст
      const browser = await this.browserService.createBrowser(sessionId, profile, proxy);
      const context = await this.browserService.createContext(sessionId, browser, profile);
      const page = await this.browserService.createPage(sessionId, context);

      // Создаем контекст сессии
      const sessionContext: SessionContext = {
        task,
        profile,
        proxy,
        browser,
        context,
        page,
        startTime,
        screenshots: [],
      };

      this.activeSessions.set(sessionId, sessionContext);

      // Выполняем сессию
      const result = await this.executeSession(sessionId, sessionContext);

      // Очищаем ресурсы
      await this.cleanupSession(sessionId);

      return result;
    } catch (error) {
      this.logger.error(`Ошибка выполнения сессии ${sessionId}:`, error);
      
      // Очищаем ресурсы в случае ошибки
      await this.cleanupSession(sessionId);

      return {
        sessionId,
        taskId: task.id,
        status: 'failed',
        duration: Date.now() - startTime.getTime(),
        pageViews: 0,
        success: false,
        errorMessage: error.message,
        screenshots: [],
        metrics: this.getEmptyMetrics(),
        completedAt: new Date(),
      };
    }
  }

  /**
   * Выполняет логику сессии
   */
  private async executeSession(
    sessionId: string,
    context: SessionContext,
  ): Promise<SessionResult> {
    const { task, page } = context;
    const startTime = context.startTime;
    let pageViews = 0;
    let screenshots: string[] = [];

    try {
      // Переходим на целевую страницу
      await page.goto(task.targetUrl, { waitUntil: 'networkidle' });
      pageViews++;

      // Делаем первый скриншот
      const firstScreenshot = await this.browserService.takeScreenshot(sessionId, page);
      screenshots.push(firstScreenshot);

      // Выполняем действия в течение заданного времени
      const duration = this.getRandomDuration(task.settings.minDuration, task.settings.maxDuration);
      const endTime = Date.now() + duration * 1000;

      let lastScreenshotTime = Date.now();
      const screenshotInterval = (task.settings.screenshotInterval || 30) * 1000;

      while (Date.now() < endTime && pageViews < task.settings.maxPageViews) {
        // Выполняем случайные действия
        await this.performRandomActions(page, task.settings.customActions);

        // Проверяем bounce rate
        if (Math.random() < task.settings.bounceRate) {
          this.logger.log(`Сессия ${sessionId} завершена по bounce rate`);
          break;
        }

        // Делаем скриншоты через интервалы
        if (Date.now() - lastScreenshotTime >= screenshotInterval) {
          const screenshot = await this.browserService.takeScreenshot(sessionId, page);
          screenshots.push(screenshot);
          lastScreenshotTime = Date.now();
        }

        // Случайно переходим на другие страницы
        if (Math.random() < 0.3 && pageViews < task.settings.maxPageViews) {
          await this.navigateToRandomPage(page, task.targetUrl);
          pageViews++;
        }

        // Небольшая задержка между действиями
        await page.waitForTimeout(this.getRandomDelay(1000, 3000));
      }

      // Получаем финальные метрики
      const metrics = await this.collectMetrics(page);

      const result: SessionResult = {
        sessionId,
        taskId: task.id,
        status: 'completed',
        duration: Date.now() - startTime.getTime(),
        pageViews,
        success: true,
        screenshots,
        metrics,
        completedAt: new Date(),
      };

      // Отправляем результат на API Gateway
      await this.reportSessionResult(result);

      this.logger.log(`Сессия ${sessionId} успешно завершена`);
      return result;
    } catch (error) {
      this.logger.error(`Ошибка выполнения сессии ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Выполняет случайные действия на странице
   */
  private async performRandomActions(
    page: any,
    customActions?: CustomAction[],
  ): Promise<void> {
    if (!customActions || customActions.length === 0) {
      // Стандартные действия
      const actions = ['scroll', 'wait', 'scroll', 'wait'];
      const action = actions[Math.floor(Math.random() * actions.length)];
      await this.browserService.performAction(page, { type: action as any });
      return;
    }

    // Выполняем пользовательские действия
    for (const action of customActions) {
      if (Math.random() < action.probability) {
        await this.browserService.performAction(page, action);
        await page.waitForTimeout(action.delay || 1000);
      }
    }
  }

  /**
   * Переходит на случайную страницу
   */
  private async navigateToRandomPage(page: any, baseUrl: string): Promise<void> {
    try {
      // Находим ссылки на странице
      const links = await page.$$eval('a[href]', (elements: any[]) =>
        elements.map(el => el.href).filter(href => 
          href && href.startsWith(baseUrl) && !href.includes('#')
        )
      );

      if (links.length > 0) {
        const randomLink = links[Math.floor(Math.random() * links.length)];
        await page.goto(randomLink, { waitUntil: 'networkidle' });
      }
    } catch (error) {
      this.logger.warn('Ошибка перехода на случайную страницу:', error.message);
    }
  }

  /**
   * Собирает метрики производительности
   */
  private async collectMetrics(page: any): Promise<SessionMetrics> {
    try {
      const metrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as any;
        const paint = performance.getEntriesByType('paint');
        
        return {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
          firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
          largestContentfulPaint: paint.find(p => p.name === 'largest-contentful-paint')?.startTime,
        };
      });

      return {
        totalRequests: 0, // Будет заполнено через HAR
        failedRequests: 0,
        totalBytes: 0,
        averageResponseTime: 0,
        ...metrics,
      };
    } catch (error) {
      this.logger.warn('Ошибка сбора метрик:', error.message);
      return this.getEmptyMetrics();
    }
  }

  /**
   * Получает профиль браузера с API Gateway
   */
  private async getBrowserProfile(profileId: string): Promise<BrowserProfile> {
    try {
      const response = await axios.get(`${this.apiUrl}/profiles/${profileId}`, {
        headers: {
          'Authorization': `Bearer ${this.configService.get('WORKER_API_KEY')}`,
        },
      });
      return response.data.data.fingerprint;
    } catch (error) {
      this.logger.error(`Ошибка получения профиля ${profileId}:`, error);
      throw error;
    }
  }

  /**
   * Получает конфигурацию прокси с API Gateway
   */
  private async getProxyConfig(proxyId: string): Promise<ProxyConfig> {
    try {
      const response = await axios.get(`${this.apiUrl}/proxies/${proxyId}`, {
        headers: {
          'Authorization': `Bearer ${this.configService.get('WORKER_API_KEY')}`,
        },
      });
      const proxy = response.data.data;
      return {
        id: proxy.id,
        host: proxy.host,
        port: proxy.port,
        username: proxy.username,
        password: proxy.password,
        type: proxy.type,
      };
    } catch (error) {
      this.logger.error(`Ошибка получения прокси ${proxyId}:`, error);
      throw error;
    }
  }

  /**
   * Отправляет результат сессии на API Gateway
   */
  private async reportSessionResult(result: SessionResult): Promise<void> {
    try {
      await axios.post(`${this.apiUrl}/sessions`, result, {
        headers: {
          'Authorization': `Bearer ${this.configService.get('WORKER_API_KEY')}`,
        },
      });
    } catch (error) {
      this.logger.error('Ошибка отправки результата сессии:', error);
    }
  }

  /**
   * Очищает ресурсы сессии
   */
  private async cleanupSession(sessionId: string): Promise<void> {
    try {
      await this.browserService.closeBrowser(sessionId);
      this.activeSessions.delete(sessionId);
    } catch (error) {
      this.logger.error(`Ошибка очистки ресурсов сессии ${sessionId}:`, error);
    }
  }

  /**
   * Получает случайную длительность в заданном диапазоне
   */
  private getRandomDuration(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Получает случайную задержку в заданном диапазоне
   */
  private getRandomDelay(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Возвращает пустые метрики
   */
  private getEmptyMetrics(): SessionMetrics {
    return {
      totalRequests: 0,
      failedRequests: 0,
      totalBytes: 0,
      averageResponseTime: 0,
      domContentLoaded: 0,
      loadComplete: 0,
    };
  }

  /**
   * Получает статистику активных сессий
   */
  getSessionStats(): { activeSessions: number; sessions: string[] } {
    return {
      activeSessions: this.activeSessions.size,
      sessions: Array.from(this.activeSessions.keys()),
    };
  }
}
