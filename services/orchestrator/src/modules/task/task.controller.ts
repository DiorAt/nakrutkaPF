import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TaskService } from './task.service';

@ApiTags('task')
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Получить статистику задач' })
  @ApiResponse({ status: 200, description: 'Статистика получена успешно' })
  getTaskStats() {
    return this.taskService.getTaskStats();
  }

  @Get()
  @ApiOperation({ summary: 'Получить все задачи' })
  @ApiResponse({ status: 200, description: 'Задачи получены успешно' })
  getAllTasks() {
    return this.taskService.getAllTasks();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить задачу по ID' })
  @ApiResponse({ status: 200, description: 'Задача получена успешно' })
  getTask(@Param('id') id: string) {
    return this.taskService.getTask(id);
  }

  @Post('session')
  @ApiOperation({ summary: 'Создать задачу сессии' })
  @ApiResponse({ status: 201, description: 'Задача создана успешно' })
  async createSessionTask(@Body() sessionData: any) {
    const taskId = await this.taskService.createSessionTask(sessionData);
    return { taskId, message: 'Задача сессии создана успешно' };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Отменить задачу' })
  @ApiResponse({ status: 200, description: 'Задача отменена успешно' })
  async cancelTask(@Param('id') id: string) {
    const success = await this.taskService.cancelTask(id);
    return { 
      success, 
      message: success ? 'Задача отменена успешно' : 'Не удалось отменить задачу' 
    };
  }
}
