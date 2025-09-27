import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthCheckService } from './health-check.service';
import { Proxy } from '../../entities/proxy.entity';
import { ProxyHealthCheck } from '../../entities/proxy-health-check.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Proxy, ProxyHealthCheck])],
  providers: [HealthCheckService],
  exports: [HealthCheckService],
})
export class HealthCheckModule {}
