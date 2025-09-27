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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProxyService, CreateProxyDto, UpdateProxyDto } from './proxy.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { ProxyStatus, ProxyType } from '../../entities/proxy.entity';

@ApiTags('proxies')
@Controller('proxies')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новый прокси' })
  @ApiResponse({ status: 201, description: 'Прокси создан успешно' })
  @ApiResponse({ status: 400, description: 'Некорректные данные прокси' })
  async createProxy(@Body() createProxyDto: CreateProxyDto) {
    return this.proxyService.createProxy(createProxyDto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить список прокси' })
  @ApiResponse({ status: 200, description: 'Прокси получены успешно' })
  async getProxies(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ProxyStatus,
    @Query('type') type?: ProxyType,
    @Query('country') country?: string,
    @Query('provider') provider?: string,
  ) {
    return this.proxyService.getProxies({
      page,
      limit,
      status,
      type,
      country,
      provider,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Получить статистику прокси' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  async getProxyStats() {
    return this.proxyService.getProxyStats();
  }

  @Get('available')
  @ApiOperation({ summary: 'Получить доступный прокси' })
  @ApiResponse({ status: 200, description: 'Прокси найден успешно' })
  async getAvailableProxy(
    @Query('groupId') groupId?: string,
    @Query('strategy') strategy?: 'round_robin' | 'random' | 'least_used' | 'fastest',
  ) {
    return this.proxyService.getAvailableProxy(groupId, strategy);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить прокси по ID' })
  @ApiResponse({ status: 200, description: 'Прокси получен успешно' })
  @ApiResponse({ status: 404, description: 'Прокси не найден' })
  async getProxy(@Param('id') id: string) {
    return this.proxyService.getProxyById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновить прокси' })
  @ApiResponse({ status: 200, description: 'Прокси обновлен успешно' })
  @ApiResponse({ status: 404, description: 'Прокси не найден' })
  async updateProxy(@Param('id') id: string, @Body() updateProxyDto: UpdateProxyDto) {
    return this.proxyService.updateProxy(id, updateProxyDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить прокси' })
  @ApiResponse({ status: 200, description: 'Прокси удален успешно' })
  @ApiResponse({ status: 404, description: 'Прокси не найден' })
  async deleteProxy(@Param('id') id: string) {
    await this.proxyService.deleteProxy(id);
    return { message: 'Прокси удален успешно' };
  }

  @Post(':id/test')
  @ApiOperation({ summary: 'Тестировать прокси' })
  @ApiResponse({ status: 200, description: 'Тест выполнен успешно' })
  async testProxy(
    @Param('id') id: string,
    @Body('url') testUrl?: string,
  ) {
    return this.proxyService.testProxy(id, testUrl);
  }

  @Post('import')
  @ApiOperation({ summary: 'Импортировать прокси из CSV' })
  @ApiResponse({ status: 200, description: 'Импорт выполнен успешно' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async importProxies(@UploadedFile() file: Express.Multer.File) {
    const csvData = file.buffer.toString('utf-8');
    return this.proxyService.importProxiesFromCsv(csvData);
  }
}
