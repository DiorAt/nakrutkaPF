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
import { ProfileService, CreateProfileDto, UpdateProfileDto } from './profile.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { ProfileStatus, ProfileType } from '../../entities/profile.entity';

@ApiTags('profiles')
@Controller('profiles')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новый профиль' })
  @ApiResponse({ status: 201, description: 'Профиль создан успешно' })
  @ApiResponse({ status: 400, description: 'Некорректные данные профиля' })
  async createProfile(@Body() createProfileDto: CreateProfileDto, @Request() req: any) {
    return this.profileService.createProfile(req.user.sub, createProfileDto);
  }

  @Post('generate')
  @ApiOperation({ summary: 'Сгенерировать профили автоматически' })
  @ApiResponse({ status: 201, description: 'Профили сгенерированы успешно' })
  async generateProfiles(
    @Body() options: {
      type?: ProfileType;
      country?: string;
      count?: number;
    },
    @Request() req: any,
  ) {
    return this.profileService.generateProfile(req.user.sub, options);
  }

  @Get()
  @ApiOperation({ summary: 'Получить профили пользователя' })
  @ApiResponse({ status: 200, description: 'Профили получены успешно' })
  async getProfiles(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ProfileStatus,
    @Query('type') type?: ProfileType,
    @Query('country') country?: string,
  ) {
    return this.profileService.getUserProfiles(req.user.sub, {
      page,
      limit,
      status,
      type,
      country,
    });
  }

  @Get('available')
  @ApiOperation({ summary: 'Получить доступный профиль' })
  @ApiResponse({ status: 200, description: 'Профиль найден успешно' })
  async getAvailableProfile(
    @Query('groupId') groupId?: string,
    @Query('strategy') strategy?: 'round_robin' | 'random' | 'least_used' | 'by_age' | 'by_success_rate',
  ) {
    return this.profileService.getAvailableProfile(groupId, strategy);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить профиль по ID' })
  @ApiResponse({ status: 200, description: 'Профиль получен успешно' })
  @ApiResponse({ status: 404, description: 'Профиль не найден' })
  async getProfile(@Param('id') id: string, @Request() req: any) {
    return this.profileService.getProfileById(id, req.user.sub);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Обновить профиль' })
  @ApiResponse({ status: 200, description: 'Профиль обновлен успешно' })
  @ApiResponse({ status: 404, description: 'Профиль не найден' })
  async updateProfile(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateProfileDto,
    @Request() req: any,
  ) {
    return this.profileService.updateProfile(id, req.user.sub, updateProfileDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить профиль' })
  @ApiResponse({ status: 200, description: 'Профиль удален успешно' })
  @ApiResponse({ status: 404, description: 'Профиль не найден' })
  async deleteProfile(@Param('id') id: string, @Request() req: any) {
    await this.profileService.deleteProfile(id, req.user.sub);
    return { message: 'Профиль удален успешно' };
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Получить статистику профиля' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  async getProfileStats(@Param('id') id: string, @Request() req: any) {
    return this.profileService.getProfileStats(id, req.user.sub);
  }

  @Post(':id/update-fingerprints')
  @ApiOperation({ summary: 'Обновить отпечатки профиля' })
  @ApiResponse({ status: 200, description: 'Отпечатки обновлены успешно' })
  async updateFingerprints(@Param('id') id: string, @Request() req: any) {
    await this.profileService.updateFingerprints(id, req.user.sub);
    return { message: 'Отпечатки профиля обновлены' };
  }
}
