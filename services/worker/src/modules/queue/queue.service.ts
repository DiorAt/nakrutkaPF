import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { SessionTask } from '../../interfaces/session.interface';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue('session-queue') private sessionQueue: Queue,
  ) {}

  /**
   * Добавляет задачу сессии в очередь
   */
  async addSessionTask(task: SessionTask): Promise<void> {
    try {
      const job = await this.sessionQueue.add('process-session', task, {
        priority: task.priority,
        delay: new Date(task.scheduledAt).getTime() - Date.now(),
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      });

      this.logger.log(`Задача ${task.id} добавлена в очередь с job ID ${job.id}`);
    } catch (error) {
      this.logger.error(`Ошибка добавления задачи ${task.id} в очередь:`, error);
      throw error;
    }
  }

  /**
   * Получает статистику очереди
   */
  async getQueueStats(): Promise<any> {
    try {
      const [waiting, active, completed, failed, delayed] = await Promise.all([
        this.sessionQueue.getWaiting(),
        this.sessionQueue.getActive(),
        this.sessionQueue.getCompleted(),
        this.sessionQueue.getFailed(),
        this.sessionQueue.getDelayed(),
      ]);

      return {
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
        delayed: delayed.length,
        total: waiting.length + active.length + completed.length + failed.length + delayed.length,
      };
    } catch (error) {
      this.logger.error('Ошибка получения статистики очереди:', error);
      return {
        waiting: 0,
        active: 0,
        completed: 0,
        failed: 0,
        delayed: 0,
        total: 0,
      };
    }
  }

  /**
   * Очищает очередь от завершенных задач
   */
  async cleanQueue(): Promise<void> {
    try {
      await this.sessionQueue.clean(24 * 60 * 60 * 1000, 'completed'); // 24 часа
      await this.sessionQueue.clean(7 * 24 * 60 * 60 * 1000, 'failed'); // 7 дней
      this.logger.log('Очередь очищена от старых задач');
    } catch (error) {
      this.logger.error('Ошибка очистки очереди:', error);
    }
  }

  /**
   * Паузит обработку очереди
   */
  async pauseQueue(): Promise<void> {
    try {
      await this.sessionQueue.pause();
      this.logger.log('Очередь приостановлена');
    } catch (error) {
      this.logger.error('Ошибка приостановки очереди:', error);
    }
  }

  /**
   * Возобновляет обработку очереди
   */
  async resumeQueue(): Promise<void> {
    try {
      await this.sessionQueue.resume();
      this.logger.log('Очередь возобновлена');
    } catch (error) {
      this.logger.error('Ошибка возобновления очереди:', error);
    }
  }
}
