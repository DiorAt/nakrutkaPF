import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProxyService } from './proxy.service';
import { ProxyController } from './proxy.controller';
import { Proxy } from '../../entities/proxy.entity';
import { ProxyGroup } from '../../entities/proxy-group.entity';
import { ProxyHealthCheck } from '../../entities/proxy-health-check.entity';
import { ProxyUsage } from '../../entities/proxy-usage.entity';
import { User } from '../../entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Proxy, ProxyGroup, ProxyHealthCheck, ProxyUsage, User])],
  controllers: [ProxyController],
  providers: [ProxyService],
  exports: [ProxyService],
})
export class ProxyModule {}
