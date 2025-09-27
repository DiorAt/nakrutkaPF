import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WorkerService } from '../worker/worker.service';
import { Task, SessionTask } from '../../interfaces/orchestrator.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TaskService {
  private readonly logger = new Logger(TaskService.name);
  private tasks = new Map<string, Task>();
  private readonly maxRetries = 3;

  constructor(private readonly workerService: WorkerService) {}

  /**
   * Создает новую задачу сессии
   */
  async createSessionTask(sessionData: {
    campaignId: string;
    userId: string;
    targetUrl: string;
    profileId: string;
    proxyId?: string;
    settings: any;
    priority?: number;
    scheduledAt?: Date;
  }): Promise<string> {
    const taskId = uuidv4();
    const task: SessionTask = {
      id: taskId,
      campaignId: sessionData.campaignId,
      userId: sessionData.userId,
      type: 'session',
      priority: sessionData.priority || 5,
      payload: {
        targetUrl: sessionData.targetUrl,
        profileId: sessionData.profileId,
        proxyId: sessionData.proxyId,
        settings: sessionData.settings,
      },
      scheduledAt: sessionData.scheduledAt || new Date(),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 минут
      attempts: 0,
      maxAttempts: this.maxRetries,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.set(taskId, task);
    this.logger.log(`Создана задача ${taskId} для кампании ${sessionData.campaignId}`);

    return taskId;
  }

  /**
   * Распределяет задачи по доступным воркерам
   */
  @Cron(CronExpression.EVERY_5_SECONDS)
  async distributeTasks(): Promise<void> {
    const pendingTasks = Array.from(this.tasks.values())
      .filter(task => task.status === 'pending' && task.scheduledAt <= new Date())
      .sort((a, b) => b.priority - a.priority); // Сортируем по приоритету

    if (pendingTasks.length === 0) {
      return;
    }

    this.logger.log(`Обрабатывается ${pendingTasks.length} ожидающих задач`);

    for (const task of pendingTasks) {
      try {
        const worker = await this.workerService.getAvailableWorker('least_loaded');
        
        if (!worker) {
          this.logger.warn('Нет доступных воркеров для выполнения задач');
          break;
        }

        // Назначаем задачу воркеру
        const success = await this.workerService.assignTaskToWorker(worker.id, task);
        
        if (success) {
          task.status = 'assigned';
          task.assignedWorker = worker.id;
          task.updatedAt = new Date();
          this.tasks.set(task.id, task);
          
          this.logger.log(`Задача ${task.id} назначена воркеру ${worker.id}`);
        } else {
          task.attempts++;
          if (task.attempts >= task.maxAttempts) {
            task.status = 'failed';
            this.logger.error(`Задача ${task.id} провалена после ${task.attempts} попыток`);
          }
          task.updatedAt = new Date();
          this.tasks.set(task.id, task);
        }
      } catch (error) {
        this.logger.error(`Ошибка распределения задачи ${task.id}:`, error);
        task.attempts++;
        if (task.attempts >= task.maxAttempts) {
          task.status = 'failed';
        }
        task.updatedAt = new Date();
        this.tasks.set(task.id, task);
      }
    }
  }

  /**
   * Обрабатывает завершение задачи
   */
  async handleTaskCompletion(taskId: string, success: boolean, workerId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) {
      this.logger.warn(`Задача ${taskId} не найдена`);
      return;
    }

    task.status = success ? 'completed' : 'failed';
    task.updatedAt = new Date();
    this.tasks.set(taskId, task);

    // Освобождаем воркер
    await this.workerService.releaseWorker(workerId);

    this.logger.log(`Задача ${taskId} ${success ? 'завершена' : 'провалена'} воркером ${workerId}`);
  }

  /**
   * Очищает старые задачи
   */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanupOldTasks(): Promise<void> {
    const now = new Date();
    const cutoffTime = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24 часа назад

    let cleanedCount = 0;
    for (const [taskId, task] of this.tasks.entries()) {
      if (
        (task.status === 'completed' || task.status === 'failed') &&
        task.updatedAt < cutoffTime
      ) {
        this.tasks.delete(taskId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.logger.log(`Очищено ${cleanedCount} старых задач`);
    }
  }

  /**
   * Получает статистику задач
   */
  getTaskStats(): any {
    const tasks = Array.from(this.tasks.values());
    const statusCounts = {
      pending: 0,
      assigned: 0,
      running: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
    };

    tasks.forEach(task => {
      statusCounts[task.status]++;
    });

    return {
      total: tasks.length,
      byStatus: statusCounts,
      successRate: tasks.length > 0 ? 
        (statusCounts.completed / tasks.length) * 100 : 0,
    };
  }

  /**
   * Получает задачу по ID
   */
  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  /**
   * Получает все задачи
   */
  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  /**
   * Отменяет задачу
   */
  async cancelTask(taskId: string): Promise<boolean> {
    const task = this.tasks.get(taskId);
    if (!task) {
      return false;
    }

    if (task.status === 'pending' || task.status === 'assigned') {
      task.status = 'cancelled';
      task.updatedAt = new Date();
      this.tasks.set(taskId, task);

      // Если задача была назначена воркеру, освобождаем его
      if (task.assignedWorker) {
        await this.workerService.releaseWorker(task.assignedWorker);
      }

      this.logger.log(`Задача ${taskId} отменена`);
      return true;
    }

    return false;
  }
}
