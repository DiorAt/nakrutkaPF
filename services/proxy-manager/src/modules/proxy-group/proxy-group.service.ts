import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProxyGroup, ProxyRotationStrategy } from '../../entities/proxy-group.entity';
import { Proxy } from '../../entities/proxy.entity';

export interface CreateProxyGroupDto {
  name: string;
  description?: string;
  rotationStrategy?: ProxyRotationStrategy;
  healthCheckInterval?: number;
  maxFailures?: number;
  filters?: {
    countries?: string[];
    types?: string[];
    minSuccessRate?: number;
    maxResponseTime?: number;
  };
}

export interface UpdateProxyGroupDto extends Partial<CreateProxyGroupDto> {
  isActive?: boolean;
}

@Injectable()
export class ProxyGroupService {
  private readonly logger = new Logger(ProxyGroupService.name);

  constructor(
    @InjectRepository(ProxyGroup)
    private readonly proxyGroupRepository: Repository<ProxyGroup>,
    @InjectRepository(Proxy)
    private readonly proxyRepository: Repository<Proxy>,
  ) {}

  /**
   * Создает новую группу прокси
   */
  async createProxyGroup(userId: string, createDto: CreateProxyGroupDto): Promise<ProxyGroup> {
    this.logger.log(`Создание группы прокси для пользователя ${userId}`);

    const group = this.proxyGroupRepository.create({
      userId,
      ...createDto,
      rotationStrategy: createDto.rotationStrategy || ProxyRotationStrategy.ROUND_ROBIN,
      healthCheckInterval: createDto.healthCheckInterval || 60,
      maxFailures: createDto.maxFailures || 3,
      isActive: true,
    });

    const savedGroup = await this.proxyGroupRepository.save(group);
    this.logger.log(`Группа прокси ${savedGroup.id} создана успешно`);

    return savedGroup;
  }

  /**
   * Получает группы прокси пользователя
   */
  async getUserProxyGroups(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      isActive?: boolean;
    } = {},
  ): Promise<{ groups: ProxyGroup[]; total: number }> {
    const { page = 1, limit = 10, isActive } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.proxyGroupRepository
      .createQueryBuilder('group')
      .leftJoinAndSelect('group.proxies', 'proxy')
      .where('group.userId = :userId', { userId })
      .orderBy('group.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (isActive !== undefined) {
      queryBuilder.andWhere('group.isActive = :isActive', { isActive });
    }

    const [groups, total] = await queryBuilder.getManyAndCount();

    return { groups, total };
  }

  /**
   * Получает группу прокси по ID
   */
  async getProxyGroupById(id: string, userId: string): Promise<ProxyGroup> {
    const group = await this.proxyGroupRepository.findOne({
      where: { id, userId },
      relations: ['proxies'],
    });

    if (!group) {
      throw new NotFoundException('Группа прокси не найдена');
    }

    return group;
  }

  /**
   * Обновляет группу прокси
   */
  async updateProxyGroup(
    id: string,
    userId: string,
    updateDto: UpdateProxyGroupDto,
  ): Promise<ProxyGroup> {
    const group = await this.getProxyGroupById(id, userId);

    Object.assign(group, updateDto);
    group.updatedAt = new Date();

    const updatedGroup = await this.proxyGroupRepository.save(group);
    this.logger.log(`Группа прокси ${id} обновлена`);

    return updatedGroup;
  }

  /**
   * Удаляет группу прокси
   */
  async deleteProxyGroup(id: string, userId: string): Promise<void> {
    const group = await this.getProxyGroupById(id, userId);

    await this.proxyGroupRepository.remove(group);
    this.logger.log(`Группа прокси ${id} удалена`);
  }

  /**
   * Добавляет прокси в группу
   */
  async addProxyToGroup(groupId: string, userId: string, proxyId: string): Promise<ProxyGroup> {
    const group = await this.getProxyGroupById(groupId, userId);
    const proxy = await this.proxyRepository.findOne({ where: { id: proxyId } });

    if (!proxy) {
      throw new NotFoundException('Прокси не найден');
    }

    // Проверяем фильтры группы
    if (group.filters) {
      if (group.filters.countries && !group.filters.countries.includes(proxy.country)) {
        throw new BadRequestException('Прокси не соответствует фильтру стран');
      }

      if (group.filters.types && !group.filters.types.includes(proxy.type)) {
        throw new BadRequestException('Прокси не соответствует фильтру типов');
      }

      if (group.filters.minSuccessRate && proxy.successRate < group.filters.minSuccessRate) {
        throw new BadRequestException('Прокси не соответствует минимальному проценту успешности');
      }

      if (group.filters.maxResponseTime && proxy.averageResponseTime > group.filters.maxResponseTime) {
        throw new BadRequestException('Прокси не соответствует максимальному времени отклика');
      }
    }

    // Проверяем, что прокси еще не в группе
    const existingProxy = group.proxies.find(p => p.id === proxyId);
    if (existingProxy) {
      throw new BadRequestException('Прокси уже в группе');
    }

    group.proxies.push(proxy);
    const updatedGroup = await this.proxyGroupRepository.save(group);

    this.logger.log(`Прокси ${proxyId} добавлен в группу ${groupId}`);
    return updatedGroup;
  }

  /**
   * Удаляет прокси из группы
   */
  async removeProxyFromGroup(groupId: string, userId: string, proxyId: string): Promise<ProxyGroup> {
    const group = await this.getProxyGroupById(groupId, userId);

    group.proxies = group.proxies.filter(proxy => proxy.id !== proxyId);
    const updatedGroup = await this.proxyGroupRepository.save(group);

    this.logger.log(`Прокси ${proxyId} удален из группы ${groupId}`);
    return updatedGroup;
  }

  /**
   * Получает следующий прокси из группы по стратегии ротации
   */
  async getNextProxyFromGroup(
    groupId: string,
    userId: string,
  ): Promise<Proxy | null> {
    const group = await this.getProxyGroupById(groupId, userId);

    if (!group.isActive || group.proxies.length === 0) {
      return null;
    }

    const activeProxies = group.proxies.filter(
      proxy => proxy.status === 'active' && 
      (proxy.expiresAt === null || proxy.expiresAt > new Date())
    );

    if (activeProxies.length === 0) {
      return null;
    }

    switch (group.rotationStrategy) {
      case ProxyRotationStrategy.RANDOM:
        return activeProxies[Math.floor(Math.random() * activeProxies.length)];

      case ProxyRotationStrategy.LEAST_USED:
        return activeProxies.reduce((prev, current) =>
          prev.totalRequests < current.totalRequests ? prev : current
        );

      case ProxyRotationStrategy.BY_SPEED:
        return activeProxies.reduce((prev, current) =>
          prev.averageResponseTime < current.averageResponseTime ? prev : current
        );

      case ProxyRotationStrategy.BY_COUNTRY:
        // Простая реализация - возвращаем первый доступный
        return activeProxies[0];

      case ProxyRotationStrategy.ROUND_ROBIN:
      default:
        // Простая реализация round robin
        return activeProxies[Math.floor(Math.random() * activeProxies.length)];
    }
  }

  /**
   * Получает статистику группы прокси
   */
  async getProxyGroupStats(id: string, userId: string): Promise<any> {
    const group = await this.getProxyGroupById(id, userId);

    const totalProxies = group.proxies.length;
    const activeProxies = group.proxies.filter(p => p.status === 'active').length;
    const blockedProxies = group.proxies.filter(p => p.status === 'blocked').length;
    const failedProxies = group.proxies.filter(p => p.status === 'failed').length;

    const averageSuccessRate = totalProxies > 0 
      ? group.proxies.reduce((sum, p) => sum + p.successRate, 0) / totalProxies 
      : 0;

    const averageResponseTime = totalProxies > 0
      ? group.proxies.reduce((sum, p) => sum + p.averageResponseTime, 0) / totalProxies
      : 0;

    const totalRequests = group.proxies.reduce((sum, p) => sum + p.totalRequests, 0);
    const totalFailedRequests = group.proxies.reduce((sum, p) => sum + p.failedRequests, 0);

    return {
      groupId: id,
      totalProxies,
      activeProxies,
      blockedProxies,
      failedProxies,
      averageSuccessRate: Math.round(averageSuccessRate * 100) / 100,
      averageResponseTime: Math.round(averageResponseTime),
      totalRequests,
      totalFailedRequests,
      successRate: totalRequests > 0 ? ((totalRequests - totalFailedRequests) / totalRequests) * 100 : 0,
      totalCost: group.totalCost,
      totalUsage: group.totalUsage,
    };
  }

  /**
   * Автоматически добавляет прокси в группу по фильтрам
   */
  async autoAddProxiesToGroup(groupId: string, userId: string): Promise<{ added: number }> {
    const group = await this.getProxyGroupById(groupId, userId);

    if (!group.filters) {
      return { added: 0 };
    }

    let queryBuilder = this.proxyRepository
      .createQueryBuilder('proxy')
      .where('proxy.status = :status', { status: 'active' })
      .andWhere('proxy.id NOT IN (SELECT pgm.proxy_id FROM proxy_group_members pgm WHERE pgm.proxy_group_id = :groupId)', { groupId });

    if (group.filters.countries && group.filters.countries.length > 0) {
      queryBuilder.andWhere('proxy.country IN (:...countries)', { countries: group.filters.countries });
    }

    if (group.filters.types && group.filters.types.length > 0) {
      queryBuilder.andWhere('proxy.type IN (:...types)', { types: group.filters.types });
    }

    if (group.filters.minSuccessRate) {
      queryBuilder.andWhere('proxy.successRate >= :minSuccessRate', { minSuccessRate: group.filters.minSuccessRate });
    }

    if (group.filters.maxResponseTime) {
      queryBuilder.andWhere('proxy.averageResponseTime <= :maxResponseTime', { maxResponseTime: group.filters.maxResponseTime });
    }

    const matchingProxies = await queryBuilder.getMany();

    group.proxies = [...group.proxies, ...matchingProxies];
    await this.proxyGroupRepository.save(group);

    this.logger.log(`Автоматически добавлено ${matchingProxies.length} прокси в группу ${groupId}`);
    return { added: matchingProxies.length };
  }
}
