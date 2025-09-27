import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proxy } from '../../entities/proxy.entity';

@Injectable()
export class ProviderService {
  private readonly logger = new Logger(ProviderService.name);

  constructor(
    @InjectRepository(Proxy)
    private readonly proxyRepository: Repository<Proxy>,
  ) {}

  /**
   * Получает список провайдеров
   */
  async getProviders(): Promise<string[]> {
    const providers = await this.proxyRepository
      .createQueryBuilder('proxy')
      .select('DISTINCT proxy.provider', 'provider')
      .getRawMany();

    return providers.map(p => p.provider);
  }

  /**
   * Получает статистику по провайдерам
   */
  async getProviderStats(): Promise<any[]> {
    const stats = await this.proxyRepository
      .createQueryBuilder('proxy')
      .select([
        'proxy.provider as provider',
        'COUNT(*) as total',
        'COUNT(CASE WHEN proxy.status = \'active\' THEN 1 END) as active',
        'COUNT(CASE WHEN proxy.status = \'blocked\' THEN 1 END) as blocked',
        'AVG(proxy.successRate) as avgSuccessRate',
        'AVG(proxy.averageResponseTime) as avgResponseTime',
      ])
      .groupBy('proxy.provider')
      .getRawMany();

    return stats.map(stat => ({
      provider: stat.provider,
      total: parseInt(stat.total),
      active: parseInt(stat.active),
      blocked: parseInt(stat.blocked),
      averageSuccessRate: parseFloat(stat.avgsuccessrate) || 0,
      averageResponseTime: parseFloat(stat.avgresponsetime) || 0,
    }));
  }
}
