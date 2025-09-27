import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as playwright from 'playwright';
import { BrowserProfile, ProxyConfig } from '../../interfaces/session.interface';

@Injectable()
export class BrowserService {
  private readonly logger = new Logger(BrowserService.name);
  private browsers = new Map<string, playwright.Browser>();
  private contexts = new Map<string, playwright.BrowserContext>();
  private pages = new Map<string, playwright.Page>();

  constructor(private readonly configService: ConfigService) {}

  /**
   * Создает новый браузер с заданным профилем
   */
  async createBrowser(
    sessionId: string,
    profile: BrowserProfile,
    proxy?: ProxyConfig,
  ): Promise<playwright.Browser> {
    try {
      const launchOptions: playwright.LaunchOptions = {
        headless: false, // headful для визуализации
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding',
          '--disable-features=TranslateUI',
          '--disable-ipc-flooding-protection',
          '--disable-hang-monitor',
          '--disable-prompt-on-repost',
          '--disable-sync',
          '--disable-default-apps',
          '--disable-extensions',
          '--disable-component-extensions-with-background-pages',
          '--disable-background-networking',
          '--disable-client-side-phishing-detection',
          '--disable-sync-preferences',
          '--disable-features=TranslateUI,BlinkGenPropertyTrees',
          '--user-agent=' + profile.userAgent,
        ],
      };

      // Добавляем прокси если указан
      if (proxy) {
        launchOptions.proxy = {
          server: `${proxy.type}://${proxy.host}:${proxy.port}`,
          username: proxy.username,
          password: proxy.password,
        };
      }

      const browser = await playwright.chromium.launch(launchOptions);
      this.browsers.set(sessionId, browser);

      this.logger.log(`Браузер создан для сессии ${sessionId}`);
      return browser;
    } catch (error) {
      this.logger.error(`Ошибка создания браузера для сессии ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Создает контекст браузера с профилем
   */
  async createContext(
    sessionId: string,
    browser: playwright.Browser,
    profile: BrowserProfile,
  ): Promise<playwright.BrowserContext> {
    try {
      const contextOptions: playwright.BrowserContextOptions = {
        viewport: profile.viewport,
        userAgent: profile.userAgent,
        locale: profile.locale,
        timezoneId: profile.timezone,
        permissions: ['geolocation'],
        geolocation: { latitude: 0, longitude: 0 },
        extraHTTPHeaders: {
          'Accept-Language': `${profile.locale},en-US;q=0.9`,
          'DNT': profile.doNotTrack,
        },
        // Эмулируем устройство
        deviceScaleFactor: 1,
        isMobile: false,
        hasTouch: false,
      };

      const context = await browser.newContext(contextOptions);
      this.contexts.set(sessionId, context);

      // Настраиваем fingerprint
      await this.setupFingerprint(context, profile);

      this.logger.log(`Контекст создан для сессии ${sessionId}`);
      return context;
    } catch (error) {
      this.logger.error(`Ошибка создания контекста для сессии ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Создает новую страницу
   */
  async createPage(
    sessionId: string,
    context: playwright.BrowserContext,
  ): Promise<playwright.Page> {
    try {
      const page = await context.newPage();
      this.pages.set(sessionId, page);

      // Настраиваем перехват запросов
      await this.setupRequestInterception(page);

      this.logger.log(`Страница создана для сессии ${sessionId}`);
      return page;
    } catch (error) {
      this.logger.error(`Ошибка создания страницы для сессии ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Настраивает fingerprint браузера
   */
  private async setupFingerprint(
    context: playwright.BrowserContext,
    profile: BrowserProfile,
  ): Promise<void> {
    // Добавляем скрипт для эмуляции WebGL
    await context.addInitScript(`
      const getParameter = WebGLRenderingContext.prototype.getParameter;
      WebGLRenderingContext.prototype.getParameter = function(parameter) {
        if (parameter === 37445) {
          return '${profile.webglVendor}';
        }
        if (parameter === 37446) {
          return '${profile.webglRenderer}';
        }
        return getParameter.call(this, parameter);
      };
    `);

    // Эмулируем Canvas fingerprint
    await context.addInitScript(`
      const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL = function() {
        return '${profile.canvas}';
      };
    `);

    // Эмулируем AudioContext
    await context.addInitScript(`
      const originalCreateAnalyser = AudioContext.prototype.createAnalyser;
      AudioContext.prototype.createAnalyser = function() {
        const analyser = originalCreateAnalyser.call(this);
        const originalGetFloatFrequencyData = analyser.getFloatFrequencyData;
        analyser.getFloatFrequencyData = function(array) {
          originalGetFloatFrequencyData.call(this, array);
          // Изменяем данные для уникального fingerprint
          for (let i = 0; i < array.length; i++) {
            array[i] = Math.random() * 0.1;
          }
        };
        return analyser;
      };
    `);
  }

  /**
   * Настраивает перехват запросов для логирования
   */
  private async setupRequestInterception(page: playwright.Page): Promise<void> {
    await page.route('**/*', async (route) => {
      const request = route.request();
      const response = await route.fetch();
      
      // Логируем запросы (можно настроить фильтрацию)
      if (request.url().includes('analytics') || request.url().includes('tracking')) {
        this.logger.debug(`Запрос: ${request.method()} ${request.url()}`);
      }
      
      await route.fulfill({ response });
    });
  }

  /**
   * Выполняет действие на странице
   */
  async performAction(
    page: playwright.Page,
    action: {
      type: 'click' | 'scroll' | 'type' | 'wait' | 'navigate';
      selector?: string;
      text?: string;
      delay?: number;
    },
  ): Promise<void> {
    try {
      switch (action.type) {
        case 'click':
          if (action.selector) {
            await page.click(action.selector);
          }
          break;
        case 'scroll':
          await page.evaluate(() => {
            window.scrollBy(0, window.innerHeight / 2);
          });
          break;
        case 'type':
          if (action.selector && action.text) {
            await page.fill(action.selector, action.text);
          }
          break;
        case 'wait':
          await page.waitForTimeout(action.delay || 1000);
          break;
        case 'navigate':
          if (action.text) {
            await page.goto(action.text);
          }
          break;
      }
    } catch (error) {
      this.logger.warn(`Ошибка выполнения действия ${action.type}:`, error.message);
    }
  }

  /**
   * Делает скриншот страницы
   */
  async takeScreenshot(
    sessionId: string,
    page: playwright.Page,
    fullPage = false,
  ): Promise<string> {
    try {
      const screenshotPath = `/app/screenshots/${sessionId}-${Date.now()}.png`;
      await page.screenshot({
        path: screenshotPath,
        fullPage,
      });
      return screenshotPath;
    } catch (error) {
      this.logger.error(`Ошибка создания скриншота для сессии ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Получает HAR данные
   */
  async getHARData(page: playwright.Page): Promise<any> {
    try {
      return await page.evaluate(() => {
        return performance.getEntriesByType('navigation')[0];
      });
    } catch (error) {
      this.logger.error('Ошибка получения HAR данных:', error);
      return null;
    }
  }

  /**
   * Закрывает браузер и очищает ресурсы
   */
  async closeBrowser(sessionId: string): Promise<void> {
    try {
      const browser = this.browsers.get(sessionId);
      if (browser) {
        await browser.close();
        this.browsers.delete(sessionId);
      }

      this.contexts.delete(sessionId);
      this.pages.delete(sessionId);

      this.logger.log(`Браузер закрыт для сессии ${sessionId}`);
    } catch (error) {
      this.logger.error(`Ошибка закрытия браузера для сессии ${sessionId}:`, error);
    }
  }

  /**
   * Получает статистику активных браузеров
   */
  getBrowserStats(): { activeBrowsers: number; activeContexts: number; activePages: number } {
    return {
      activeBrowsers: this.browsers.size,
      activeContexts: this.contexts.size,
      activePages: this.pages.size,
    };
  }
}
