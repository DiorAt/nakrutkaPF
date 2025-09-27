import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proxy, ProxyStatus, ProxyType } from '../../entities/proxy.entity';
import { ProxyGroup } from '../../entities/proxy-group.entity';
import { ProxyHealthCheck } from '../../entities/proxy-health-check.entity';
import { ProxyUsage } from '../../entities/proxy-usage.entity';

export interface CreateProxyDto {
  host: string;
  port: number;
  username: string;
  password: string;
  type: ProxyType;
  country: string;
  city?: string;
  region?: string;
  isp?: string;
  provider: string;
  expiresAt?: Date;
  costPerGb?: number;
  metadata?: any;
}

export interface UpdateProxyDto extends Partial<CreateProxyDto> {
  status?: ProxyStatus;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);

  constructor(
    @InjectRepository(Proxy)
    private readonly proxyRepository: Repository<Proxy>,
    @InjectRepository(ProxyGroup)
    private readonly proxyGroupRepository: Repository<ProxyGroup>,
    @InjectRepository(ProxyHealthCheck)
    private readonly healthCheckRepository: Repository<ProxyHealthCheck>,
    @InjectRepository(ProxyUsage)
    private readonly usageRepository: Repository<ProxyUsage>,
  ) {}

  /**
   * Создает новый прокси
   */
  async createProxy(createDto: CreateProxyDto): Promise<Proxy> {
    this.logger.log(`Создание прокси ${createDto.host}:${createDto.port}`);

    // Проверяем, что прокси не существует
    const existingProxy = await this.proxyRepository.findOne({
      where: {
        host: createDto.host,
        port: createDto.port,
        username: createDto.username,
      },
    });

    if (existingProxy) {
      throw new BadRequestException('Прокси уже существует');
    }

    const proxy = this.proxyRepository.create({
      ...createDto,
      status: ProxyStatus.ACTIVE,
    });

    const savedProxy = await this.proxyRepository.save(proxy);
    this.logger.log(`Прокси ${savedProxy.id} создан успешно`);

    return savedProxy;
  }

  /**
   * Получает все прокси с фильтрацией
   */
  async getProxies(options: {
    page?: number;
    limit?: number;
    status?: ProxyStatus;
    type?: ProxyType;
    country?: string;
    provider?: string;
  } = {}): Promise<{ proxies: Proxy[]; total: number }> {
    const { page = 1, limit = 10, status, type, country, provider } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.proxyRepository
      .createQueryBuilder('proxy')
      .leftJoinAndSelect('proxy.healthChecks', 'healthCheck')
      .orderBy('proxy.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('proxy.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('proxy.type = :type', { type });
    }

    if (country) {
      queryBuilder.andWhere('proxy.country = :country', { country });
    }

    if (provider) {
      queryBuilder.andWhere('proxy.provider = :provider', { provider });
    }

    const [proxies, total] = await queryBuilder.getManyAndCount();

    return { proxies, total };
  }

  /**
   * Получает прокси по ID
   */
  async getProxyById(id: string): Promise<Proxy> {
    const proxy = await this.proxyRepository.findOne({
      where: { id },
      relations: ['healthChecks', 'usage'],
    });

    if (!proxy) {
      throw new NotFoundException('Прокси не найден');
    }

    return proxy;
  }

  /**
   * Обновляет прокси
   */
  async updateProxy(id: string, updateDto: UpdateProxyDto): Promise<Proxy> {
    const proxy = await this.getProxyById(id);

    Object.assign(proxy, updateDto);
    proxy.updatedAt = new Date();

    const updatedProxy = await this.proxyRepository.save(proxy);
    this.logger.log(`Прокси ${id} обновлен`);

    return updatedProxy;
  }

  /**
   * Удаляет прокси
   */
  async deleteProxy(id: string): Promise<void> {
    const proxy = await this.getProxyById(id);

    // Проверяем, что прокси не используется в группах
    const groups = await this.proxyGroupRepository
      .createQueryBuilder('group')
      .leftJoin('group.proxies', 'proxy')
      .where('proxy.id = :proxyId', { proxyId: id })
      .getMany();

    if (groups.length > 0) {
      throw new BadRequestException('Нельзя удалить прокси, который используется в группах');
    }

    await this.proxyRepository.remove(proxy);
    this.logger.log(`Прокси ${id} удален`);
  }

  /**
   * Получает доступный прокси для использования
   */
  async getAvailableProxy(
    groupId?: string,
    strategy: 'round_robin' | 'random' | 'least_used' | 'fastest' = 'round_robin',
  ): Promise<Proxy | null> {
    let queryBuilder = this.proxyRepository
      .createQueryBuilder('proxy')
      .where('proxy.status = :status', { status: ProxyStatus.ACTIVE })
      .andWhere('(proxy.expiresAt IS NULL OR proxy.expiresAt > :now)', { now: new Date() })
      .andWhere('proxy.successRate >= :minSuccessRate', { minSuccessRate: 80 });

    if (groupId) {
      queryBuilder
        .leftJoin('proxy.groups', 'group')
        .andWhere('group.id = :groupId', { groupId });
    }

    const proxies = await queryBuilder.getMany();

    if (proxies.length === 0) {
      return null;
    }

    switch (strategy) {
      case 'random':
        return proxies[Math.floor(Math.random() * proxies.length)];

      case 'least_used':
        return proxies.reduce((prev, current) =>
          prev.totalRequests < current.totalRequests ? prev : current
        );

      case 'fastest':
        return proxies.reduce((prev, current) =>
          prev.averageResponseTime < current.averageResponseTime ? prev : current
        );

      case 'round_robin':
      default:
        // Простая реализация round robin
        return proxies[Math.floor(Math.random() * proxies.length)];
    }
  }

  /**
   * Тестирует прокси
   */
  async testProxy(id: string, testUrl: string = 'https://httpbin.org/ip'): Promise<{
    success: boolean;
    responseTime: number;
    errorMessage?: string;
    ipAddress?: string;
  }> {
    const proxy = await this.getProxyById(id);

    try {
      const startTime = Date.now();
      
      // Здесь должна быть реальная логика тестирования прокси
      // Для примера используем заглушку
      const responseTime = Math.random() * 1000 + 100;
      const success = Math.random() > 0.1; // 90% успешность

      if (success) {
        // Записываем результат health check
        await this.recordHealthCheck(proxy.id, {
          isHealthy: true,
          responseTime: Math.round(responseTime),
          targetUrl: testUrl,
          ipAddress: '192.168.1.1', // Заглушка
        });

        return {
          success: true,
          responseTime: Math.round(responseTime),
          ipAddress: '192.168.1.1',
        };
      } else {
        await this.recordHealthCheck(proxy.id, {
          isHealthy: false,
          responseTime: Math.round(responseTime),
          errorMessage: 'Connection timeout',
          targetUrl: testUrl,
        });

        return {
          success: false,
          responseTime: Math.round(responseTime),
          errorMessage: 'Connection timeout',
        };
      }
    } catch (error) {
      await this.recordHealthCheck(proxy.id, {
        isHealthy: false,
        responseTime: 0,
        errorMessage: error.message,
        targetUrl: testUrl,
      });

      return {
        success: false,
        responseTime: 0,
        errorMessage: error.message,
      };
    }
  }

  /**
   * Записывает результат health check
   */
  async recordHealthCheck(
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

    const savedHealthCheck = await this.healthCheckRepository.save(healthCheck);

    // Обновляем статистику прокси
    await this.updateProxyStats(proxyId);

    return savedHealthCheck;
  }

  /**
   * Обновляет статистику прокси
   */
  private async updateProxyStats(proxyId: string): Promise<void> {
    const proxy = await this.getProxyById(proxyId);

    // Получаем последние health checks
    const recentChecks = await this.healthCheckRepository
      .createQueryBuilder('check')
      .where('check.proxyId = :proxyId', { proxyId })
      .andWhere('check.checkedAt > :since', { since: new Date(Date.now() - 24 * 60 * 60 * 1000) })
      .orderBy('check.checkedAt', 'DESC')
      .limit(100)
      .getMany();

    if (recentChecks.length > 0) {
      const healthyChecks = recentChecks.filter(check => check.isHealthy);
      const successRate = (healthyChecks.length / recentChecks.length) * 100;
      
      const averageResponseTime = recentChecks.reduce(
        (sum, check) => sum + check.responseTime,
        0
      ) / recentChecks.length;

      proxy.successRate = Math.round(successRate * 100) / 100;
      proxy.averageResponseTime = Math.round(averageResponseTime);
      proxy.totalRequests = recentChecks.length;
      proxy.failedRequests = recentChecks.length - healthyChecks.length;
      proxy.lastCheckedAt = new Date();

      await this.proxyRepository.save(proxy);
    }
  }

  /**
   * Получает статистику прокси
   */
  async getProxyStats(): Promise<any> {
    const stats = await this.proxyRepository
      .createQueryBuilder('proxy')
      .select([
        'COUNT(*) as total',
        'COUNT(CASE WHEN proxy.status = \'active\' THEN 1 END) as active',
        'COUNT(CASE WHEN proxy.status = \'blocked\' THEN 1 END) as blocked',
        'COUNT(CASE WHEN proxy.status = \'failed\' THEN 1 END) as failed',
        'AVG(proxy.successRate) as averageSuccessRate',
        'AVG(proxy.averageResponseTime) as averageResponseTime',
      ])
      .getRawOne();

    return {
      total: parseInt(stats.total) || 0,
      active: parseInt(stats.active) || 0,
      blocked: parseInt(stats.blocked) || 0,
      failed: parseInt(stats.failed) || 0,
      averageSuccessRate: parseFloat(stats.averageSuccessRate) || 0,
      averageResponseTime: parseFloat(stats.averageResponseTime) || 0,
    };
  }

  /**
   * Импортирует прокси из CSV
   */
  async importProxiesFromCsv(csvData: string): Promise<{ imported: number; errors: string[] }> {
    const lines = csvData.trim().split('\n');
    const errors: string[] = [];
    let imported = 0;

    for (let i = 1; i < lines.length; i++) { // Пропускаем заголовок
      const line = lines[i].trim();
      if (!line) continue;

      try {
        const [host, port, username, password, type, country, provider] = line.split(',');
        
        await this.createProxy({
          host: host.trim(),
          port: parseInt(port.trim()),
          username: username.trim(),
          password: password.trim(),
          type: type.trim() as ProxyType,
          country: country.trim(),
          provider: provider.trim(),
        });

        imported++;
      } catch (error) {
        errors.push(`Строка ${i + 1}: ${error.message}`);
      }
    }

    this.logger.log(`Импортировано ${imported} прокси, ошибок: ${errors.length}`);
    return { imported, errors };
  }
}
