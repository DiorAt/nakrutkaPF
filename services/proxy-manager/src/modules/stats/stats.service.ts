import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proxy } from '../../entities/proxy.entity';
import { ProxyGroup } from '../../entities/proxy-group.entity';
import { ProxyUsage } from '../../entities/proxy-usage.entity';

@Injectable()
export class StatsService {
  private readonly logger = new Logger(StatsService.name);

  constructor(
    @InjectRepository(Proxy)
    private readonly proxyRepository: Repository<Proxy>,
    @InjectRepository(ProxyGroup)
    private readonly proxyGroupRepository: Repository<ProxyGroup>,
    @InjectRepository(ProxyUsage)
    private readonly usageRepository: Repository<ProxyUsage>,
  ) {}

  /**
   * Получает общую статистику прокси
   */
  async getOverallStats(): Promise<any> {
    const proxyStats = await this.proxyRepository
      .createQueryBuilder('proxy')
      .select([
        'COUNT(*) as totalProxies',
        'COUNT(CASE WHEN proxy.status = \'active\' THEN 1 END) as activeProxies',
        'COUNT(CASE WHEN proxy.status = \'blocked\' THEN 1 END) as blockedProxies',
        'AVG(proxy.successRate) as avgSuccessRate',
        'AVG(proxy.averageResponseTime) as avgResponseTime',
      ])
      .getRawOne();

    const groupStats = await this.proxyGroupRepository
      .createQueryBuilder('group')
      .select([
        'COUNT(*) as totalGroups',
        'COUNT(CASE WHEN group.isActive = true THEN 1 END) as activeGroups',
      ])
      .getRawOne();

    const usageStats = await this.usageRepository
      .createQueryBuilder('usage')
      .select([
        'SUM(usage.bytesTransferred) as totalBytesTransferred',
        'COUNT(*) as totalSessions',
        'SUM(usage.cost) as totalCost',
      ])
      .getRawOne();

    return {
      proxies: {
        total: parseInt(proxyStats.totalProxies) || 0,
        active: parseInt(proxyStats.activeProxies) || 0,
        blocked: parseInt(proxyStats.blockedProxies) || 0,
        averageSuccessRate: parseFloat(proxyStats.avgsuccessRate) || 0,
        averageResponseTime: parseFloat(proxyStats.avgresponsetime) || 0,
      },
      groups: {
        total: parseInt(groupStats.totalGroups) || 0,
        active: parseInt(groupStats.activeGroups) || 0,
      },
      usage: {
        totalBytesTransferred: parseInt(usageStats.totalbytestransferred) || 0,
        totalSessions: parseInt(usageStats.totalsessions) || 0,
        totalCost: parseFloat(usageStats.totalcost) || 0,
      },
    };
  }
}
