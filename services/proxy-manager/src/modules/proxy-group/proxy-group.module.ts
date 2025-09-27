import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProxyGroupService } from './proxy-group.service';
import { ProxyGroupController } from './proxy-group.controller';
import { ProxyGroup } from '../../entities/proxy-group.entity';
import { Proxy } from '../../entities/proxy.entity';
import { User } from '../../entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProxyGroup, Proxy, User])],
  controllers: [ProxyGroupController],
  providers: [ProxyGroupService],
  exports: [ProxyGroupService],
})
export class ProxyGroupModule {}
