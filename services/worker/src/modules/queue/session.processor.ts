import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { SessionService } from '../session/session.service';
import { SessionTask } from '../../interfaces/session.interface';

@Processor('session-queue')
export class SessionProcessor {
  private readonly logger = new Logger(SessionProcessor.name);

  constructor(private readonly sessionService: SessionService) {}

  @Process('process-session')
  async processSession(job: Job<SessionTask>): Promise<void> {
    const { id, data } = job;
    const task = data;

    this.logger.log(`Начинаем обработку задачи ${task.id} (job ${id})`);

    try {
      // Обновляем прогресс
      await job.progress(10);

      // Запускаем сессию
      const result = await this.sessionService.startSession(task);
      
      // Обновляем прогресс
      await job.progress(90);

      if (result.success) {
        this.logger.log(`Задача ${task.id} успешно выполнена`);
        await job.progress(100);
      } else {
        this.logger.warn(`Задача ${task.id} выполнена с ошибками: ${result.errorMessage}`);
        throw new Error(result.errorMessage);
      }
    } catch (error) {
      this.logger.error(`Ошибка выполнения задачи ${task.id}:`, error);
      throw error;
    }
  }
}
