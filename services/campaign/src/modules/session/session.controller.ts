import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SessionService } from './session.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { SessionStatus } from '../../entities/session.entity';

@ApiTags('sessions')
@Controller('sessions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новую сессию' })
  @ApiResponse({ status: 201, description: 'Сессия создана успешно' })
  async createSession(@Body() sessionData: any, @Request() req: any) {
    return this.sessionService.createSession({
      ...sessionData,
      userId: req.user.sub,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Получить сессии пользователя' })
  @ApiResponse({ status: 200, description: 'Сессии получены успешно' })
  async getSessions(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('campaignId') campaignId?: string,
    @Query('status') status?: SessionStatus,
  ) {
    return this.sessionService.getUserSessions(req.user.sub, {
      page,
      limit,
      campaignId,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить сессию по ID' })
  @ApiResponse({ status: 200, description: 'Сессия получена успешно' })
  async getSession(@Param('id') id: string, @Request() req: any) {
    return this.sessionService.getSessionById(id, req.user.sub);
  }

  @Get('stats/overview')
  @ApiOperation({ summary: 'Получить статистику сессий' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  async getSessionStats(
    @Request() req: any,
    @Query('campaignId') campaignId?: string,
  ) {
    return this.sessionService.getSessionStats(req.user.sub, campaignId);
  }
}
