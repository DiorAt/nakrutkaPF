import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { BrowserProfile } from '../../interfaces/session.interface';

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);
  private readonly apiUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.apiUrl = configService.get('API_URL', 'http://api-gateway:3000/api/v1');
  }

  /**
   * Получает профиль браузера
   */
  async getBrowserProfile(profileId: string): Promise<BrowserProfile> {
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
   * Обновляет статистику использования профиля
   */
  async updateProfileUsage(profileId: string, sessionId: string): Promise<void> {
    try {
      await axios.post(`${this.apiUrl}/profiles/${profileId}/usage`, {
        sessionId,
        usedAt: new Date(),
      }, {
        headers: {
          'Authorization': `Bearer ${this.configService.get('WORKER_API_KEY')}`,
        },
      });
    } catch (error) {
      this.logger.warn(`Ошибка обновления статистики профиля ${profileId}:`, error.message);
    }
  }
}
