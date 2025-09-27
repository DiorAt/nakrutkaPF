import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProxyGroupService, CreateProxyGroupDto, UpdateProxyGroupDto } from './proxy-group.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { ProxyRotationStrategy } from '../../entities/proxy-group.entity';

@ApiTags('proxy-groups')
@Controller('proxy-groups')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProxyGroupController {
  constructor(private readonly proxyGroupService: ProxyGroupService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новую группу прокси' })
  @ApiResponse({ status: 201, description: 'Группа прокси создана успешно' })
  async createProxyGroup(@Body() createDto: CreateProxyGroupDto, @Request() req: any) {
    return this.proxyGroupService.createProxyGroup(req.user.sub, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить группы прокси пользователя' })
  @ApiResponse({ status: 200, description: 'Группы прокси получены успешно' })
  async getProxyGroups(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isActive') isActive?: boolean,
  ) {
    return this.proxyGroupService.getUserProxyGroups(req.user.sub, { page, limit, isActive });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить группу прокси по ID' })
  @ApiResponse({ status: 200, description: 'Группа прокси получена успешно' })
  async getProxyGroup(@Param('id') id: string, @Request() req: any) {
    return this.proxyGroupService.getProxyGroupById(id, req.user.sub);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновить группу прокси' })
  @ApiResponse({ status: 200, description: 'Группа прокси обновлена успешно' })
  async updateProxyGroup(
    @Param('id') id: string,
    @Body() updateDto: UpdateProxyGroupDto,
    @Request() req: any,
  ) {
    return this.proxyGroupService.updateProxyGroup(id, req.user.sub, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить группу прокси' })
  @ApiResponse({ status: 200, description: 'Группа прокси удалена успешно' })
  async deleteProxyGroup(@Param('id') id: string, @Request() req: any) {
    await this.proxyGroupService.deleteProxyGroup(id, req.user.sub);
    return { message: 'Группа прокси удалена успешно' };
  }

  @Post(':id/proxies/:proxyId')
  @ApiOperation({ summary: 'Добавить прокси в группу' })
  @ApiResponse({ status: 200, description: 'Прокси добавлен в группу успешно' })
  async addProxyToGroup(
    @Param('id') groupId: string,
    @Param('proxyId') proxyId: string,
    @Request() req: any,
  ) {
    return this.proxyGroupService.addProxyToGroup(groupId, req.user.sub, proxyId);
  }

  @Delete(':id/proxies/:proxyId')
  @ApiOperation({ summary: 'Удалить прокси из группы' })
  @ApiResponse({ status: 200, description: 'Прокси удален из группы успешно' })
  async removeProxyFromGroup(
    @Param('id') groupId: string,
    @Param('proxyId') proxyId: string,
    @Request() req: any,
  ) {
    return this.proxyGroupService.removeProxyFromGroup(groupId, req.user.sub, proxyId);
  }

  @Get(':id/next-proxy')
  @ApiOperation({ summary: 'Получить следующий прокси из группы' })
  @ApiResponse({ status: 200, description: 'Прокси получен успешно' })
  async getNextProxy(@Param('id') id: string, @Request() req: any) {
    return this.proxyGroupService.getNextProxyFromGroup(id, req.user.sub);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Получить статистику группы прокси' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  async getProxyGroupStats(@Param('id') id: string, @Request() req: any) {
    return this.proxyGroupService.getProxyGroupStats(id, req.user.sub);
  }

  @Post(':id/auto-add')
  @ApiOperation({ summary: 'Автоматически добавить прокси по фильтрам' })
  @ApiResponse({ status: 200, description: 'Прокси добавлены успешно' })
  async autoAddProxies(@Param('id') id: string, @Request() req: any) {
    return this.proxyGroupService.autoAddProxiesToGroup(id, req.user.sub);
  }
}
