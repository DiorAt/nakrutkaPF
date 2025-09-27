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
import { CampaignService, CreateCampaignDto, UpdateCampaignDto } from './campaign.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CampaignStatus } from '../../entities/campaign.entity';

@ApiTags('campaigns')
@Controller('campaigns')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новую кампанию' })
  @ApiResponse({ status: 201, description: 'Кампания создана успешно' })
  @ApiResponse({ status: 400, description: 'Некорректные данные кампании' })
  async createCampaign(
    @Body() createCampaignDto: CreateCampaignDto,
    @Request() req: any,
  ) {
    return this.campaignService.createCampaign(req.user.sub, createCampaignDto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить кампании пользователя' })
  @ApiResponse({ status: 200, description: 'Кампании получены успешно' })
  async getCampaigns(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: CampaignStatus,
  ) {
    return this.campaignService.getUserCampaigns(req.user.sub, {
      page,
      limit,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить кампанию по ID' })
  @ApiResponse({ status: 200, description: 'Кампания получена успешно' })
  @ApiResponse({ status: 404, description: 'Кампания не найдена' })
  async getCampaign(@Param('id') id: string, @Request() req: any) {
    return this.campaignService.getCampaignById(id, req.user.sub);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновить кампанию' })
  @ApiResponse({ status: 200, description: 'Кампания обновлена успешно' })
  @ApiResponse({ status: 404, description: 'Кампания не найдена' })
  async updateCampaign(
    @Param('id') id: string,
    @Body() updateCampaignDto: UpdateCampaignDto,
    @Request() req: any,
  ) {
    return this.campaignService.updateCampaign(id, req.user.sub, updateCampaignDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить кампанию' })
  @ApiResponse({ status: 200, description: 'Кампания удалена успешно' })
  @ApiResponse({ status: 404, description: 'Кампания не найдена' })
  async deleteCampaign(@Param('id') id: string, @Request() req: any) {
    await this.campaignService.deleteCampaign(id, req.user.sub);
    return { message: 'Кампания удалена успешно' };
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Получить статистику кампании' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  async getCampaignStats(@Param('id') id: string, @Request() req: any) {
    return this.campaignService.getCampaignStats(id, req.user.sub);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Запустить кампанию' })
  @ApiResponse({ status: 200, description: 'Кампания запущена успешно' })
  @ApiResponse({ status: 400, description: 'Кампания не может быть запущена' })
  async startCampaign(@Param('id') id: string, @Request() req: any) {
    return this.campaignService.startCampaign(id, req.user.sub);
  }

  @Post(':id/pause')
  @ApiOperation({ summary: 'Приостановить кампанию' })
  @ApiResponse({ status: 200, description: 'Кампания приостановлена успешно' })
  async pauseCampaign(@Param('id') id: string, @Request() req: any) {
    return this.campaignService.pauseCampaign(id, req.user.sub);
  }

  @Post(':id/stop')
  @ApiOperation({ summary: 'Остановить кампанию' })
  @ApiResponse({ status: 200, description: 'Кампания остановлена успешно' })
  async stopCampaign(@Param('id') id: string, @Request() req: any) {
    return this.campaignService.stopCampaign(id, req.user.sub);
  }
}
