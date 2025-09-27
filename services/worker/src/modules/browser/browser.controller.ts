import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BrowserService } from './browser.service';

@ApiTags('browser')
@Controller('browser')
export class BrowserController {
  constructor(private readonly browserService: BrowserService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Получить статистику браузеров' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  getBrowserStats() {
    return this.browserService.getBrowserStats();
  }

  @Post('test')
  @ApiOperation({ summary: 'Тестировать браузер' })
  @ApiResponse({ status: 200, description: 'Тест выполнен успешно' })
  async testBrowser(@Body() testConfig: any) {
    // Простой тест запуска браузера
    const sessionId = 'test-' + Date.now();
    const testProfile = {
      id: 'test',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      viewport: { width: 1920, height: 1080 },
      timezone: 'Europe/Moscow',
      locale: 'ru-RU',
      platform: 'Win32',
      webglVendor: 'Google Inc.',
      webglRenderer: 'ANGLE (Intel, Intel(R) HD Graphics 620 Direct3D11 vs_5_0 ps_5_0)',
      canvas: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      audio: 'test-audio-context',
      fonts: ['Arial', 'Helvetica'],
      plugins: ['Chrome PDF Plugin'],
      cookieEnabled: true,
      doNotTrack: '1',
      hardwareConcurrency: 4,
    };

    try {
      const browser = await this.browserService.createBrowser(sessionId, testProfile);
      await this.browserService.closeBrowser(sessionId);
      
      return {
        success: true,
        message: 'Браузер тест прошел успешно',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Ошибка теста браузера: ' + error.message,
      };
    }
  }
}
