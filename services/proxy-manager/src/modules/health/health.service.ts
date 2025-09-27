import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proxy } from '../../entities/proxy.entity';
import { ProxyGroup } from '../../entities/proxy-group.entity';
import { ProxyHealthCheck } from '../../entities/proxy-health-check.entity';

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(Proxy)
    private readonly proxyRepository: Repository<Proxy>,
    @InjectRepository(ProxyGroup)
    private readonly proxyGroupRepository: Repository<ProxyGroup>,
    @InjectRepository(ProxyHealthCheck)
    private readonly healthCheckRepository: Repository<ProxyHealthCheck>,
  ) {}

  async getHealth() {
    const proxyCount = await this.proxyRepository.count();
    const groupCount = await this.proxyGroupRepository.count();
    const healthCheckCount = await this.healthCheckRepository.count();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'proxy-manager',
      version: '1.0.0',
      stats: {
        proxies: proxyCount,
        groups: groupCount,
        healthChecks: healthCheckCount,
      },
    };
  }

  async getReadiness() {
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  async getLiveness() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
