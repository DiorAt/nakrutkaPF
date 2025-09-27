import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WorkerService } from './worker.service';

@ApiTags('worker')
@Controller('worker')
export class WorkerController {
  constructor(private readonly workerService: WorkerService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Получить статистику воркеров' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  getWorkerStats() {
    return this.workerService.getWorkerStats();
  }

  @Get()
  @ApiOperation({ summary: 'Получить список всех воркеров' })
  @ApiResponse({ status: 200, description: 'Список воркеров получен успешно' })
  getAllWorkers() {
    return this.workerService.getAllWorkers();
  }

  @Post('register')
  @ApiOperation({ summary: 'Зарегистрировать новый воркер' })
  @ApiResponse({ status: 201, description: 'Воркер зарегистрирован успешно' })
  async registerWorker(@Body() workerData: any) {
    await this.workerService.registerWorker(workerData);
    return { message: 'Воркер зарегистрирован успешно' };
  }

  @Post(':id/heartbeat')
  @ApiOperation({ summary: 'Обновить heartbeat воркера' })
  @ApiResponse({ status: 200, description: 'Heartbeat обновлен успешно' })
  async updateHeartbeat(@Param('id') workerId: string, @Body() stats: any) {
    await this.workerService.updateWorkerHeartbeat(workerId, stats);
    return { message: 'Heartbeat обновлен успешно' };
  }
}
