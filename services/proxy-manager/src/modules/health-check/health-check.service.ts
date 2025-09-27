import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Proxy, ProxyStatus } from '../../entities/proxy.entity';
import { ProxyHealthCheck } from '../../entities/proxy-health-check.entity';
import axios from 'axios';

@Injectable()
export class HealthCheckService {
  private readonly logger = new Logger(HealthCheckService.name);

  constructor(
    @InjectRepository(Proxy)
    private readonly proxyRepository: Repository<Proxy>,
    @InjectRepository(ProxyHealthCheck)
    private readonly healthCheckRepository: Repository<ProxyHealthCheck>,
  ) {}

  /**
   * Выполняет health check для всех активных прокси
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async performHealthChecks(): Promise<void> {
    this.logger.debug('Начинаем health check всех активных прокси');

    const activeProxies = await this.proxyRepository.find({
      where: { status: ProxyStatus.ACTIVE },
    });

    const results = await Promise.allSettled(
      activeProxies.map(proxy => this.checkProxyHealth(proxy))
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    this.logger.log(`Health check завершен: ${successful} успешных, ${failed} неудачных`);
  }

  /**
   * Проверяет здоровье конкретного прокси
   */
  async checkProxyHealth(proxy: Proxy): Promise<void> {
    const startTime = Date.now();
    let isHealthy = false;
    let errorMessage: string | undefined;
    let ipAddress: string | undefined;

    try {
      const proxyConfig = {
        host: proxy.host,
        port: proxy.port,
        auth: {
          username: proxy.username,
          password: proxy.password,
        },
        protocol: 'http',
      };

      const response = await axios.get('https://httpbin.org/ip', {
        proxy: proxyConfig,
        timeout: 10000,
        validateStatus: () => true,
      });

      const responseTime = Date.now() - startTime;

      if (response.status === 200 && response.data?.origin) {
        isHealthy = true;
        ipAddress = response.data.origin;
        
        // Обновляем статус прокси если он был заблокирован
        if (proxy.status === ProxyStatus.BLOCKED) {
          proxy.status = ProxyStatus.ACTIVE;
          await this.proxyRepository.save(proxy);
        }
      } else {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }

      // Записываем результат health check
      await this.recordHealthCheck(proxy.id, {
        isHealthy,
        responseTime,
        errorMessage,
        targetUrl: 'https://httpbin.org/ip',
        ipAddress,
      });

    } catch (error) {
      const responseTime = Date.now() - startTime;
      errorMessage = error.message;

      // Записываем неудачный health check
      await this.recordHealthCheck(proxy.id, {
        isHealthy: false,
        responseTime,
        errorMessage,
        targetUrl: 'https://httpbin.org/ip',
      });

      // Проверяем, нужно ли заблокировать прокси
      await this.checkProxyFailureCount(proxy);
    }
  }

  /**
   * Проверяет количество неудач и блокирует прокси при необходимости
   */
  private async checkProxyFailureCount(proxy: Proxy): Promise<void> {
    const recentFailures = await this.healthCheckRepository
      .createQueryBuilder('check')
      .where('check.proxyId = :proxyId', { proxyId: proxy.id })
      .andWhere('check.isHealthy = false')
      .andWhere('check.checkedAt > :since', { since: new Date(Date.now() - 60 * 60 * 1000) }) // последний час
      .getCount();

    if (recentFailures >= 5) {
      proxy.status = ProxyStatus.BLOCKED;
      await this.proxyRepository.save(proxy);
      this.logger.warn(`Прокси ${proxy.id} заблокирован из-за ${recentFailures} неудач`);
    }
  }

  /**
   * Записывает результат health check
   */
  private async recordHealthCheck(
    proxyId: string,
    data: {
      isHealthy: boolean;
      responseTime: number;
      errorMessage?: string;
      targetUrl?: string;
      ipAddress?: string;
    },
  ): Promise<ProxyHealthCheck> {
    const healthCheck = this.healthCheckRepository.create({
      proxyId,
      checkedAt: new Date(),
      ...data,
    });

    return this.healthCheckRepository.save(healthCheck);
  }

  /**
   * Получает статистику health checks
   */
  async getHealthCheckStats(): Promise<any> {
    const totalChecks = await this.healthCheckRepository.count();
    const healthyChecks = await this.healthCheckRepository.count({ where: { isHealthy: true } });
    const failedChecks = await this.healthCheckRepository.count({ where: { isHealthy: false } });

    const avgResponseTime = await this.healthCheckRepository
      .createQueryBuilder('check')
      .select('AVG(check.responseTime)', 'avg')
      .where('check.isHealthy = true')
      .getRawOne();

    return {
      totalChecks,
      healthyChecks,
      failedChecks,
      successRate: totalChecks > 0 ? (healthyChecks / totalChecks) * 100 : 0,
      averageResponseTime: parseFloat(avgResponseTime?.avg) || 0,
    };
  }

  /**
   * Получает историю health checks для прокси
   */
  async getProxyHealthHistory(
    proxyId: string,
    limit: number = 100,
  ): Promise<ProxyHealthCheck[]> {
    return this.healthCheckRepository.find({
      where: { proxyId },
      order: { checkedAt: 'DESC' },
      take: limit,
    });
  }
}
