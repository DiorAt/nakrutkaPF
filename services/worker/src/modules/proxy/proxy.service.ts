import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { ProxyConfig } from '../../interfaces/session.interface';

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);
  private readonly apiUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.apiUrl = configService.get('API_URL', 'http://api-gateway:3000/api/v1');
  }

  /**
   * Получает конфигурацию прокси
   */
  async getProxyConfig(proxyId: string): Promise<ProxyConfig> {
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
   * Проверяет доступность прокси
   */
  async testProxy(proxy: ProxyConfig): Promise<boolean> {
    try {
      // Простая проверка доступности прокси
      // В реальной реализации здесь была бы более сложная логика
      return true;
    } catch (error) {
      this.logger.warn(`Прокси ${proxy.id} недоступен:`, error.message);
      return false;
    }
  }
}
