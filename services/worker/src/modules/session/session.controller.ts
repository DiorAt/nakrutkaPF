import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SessionService } from './session.service';
import { SessionTask } from '../../interfaces/session.interface';

@ApiTags('session')
@Controller('session')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Получить статистику сессий' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  getSessionStats() {
    return this.sessionService.getSessionStats();
  }

  @Post('start')
  @ApiOperation({ summary: 'Запустить новую сессию' })
  @ApiResponse({ status: 201, description: 'Сессия запущена успешно' })
  async startSession(@Body() task: SessionTask) {
    return this.sessionService.startSession(task);
  }
}
