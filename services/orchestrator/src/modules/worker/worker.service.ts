import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import axios from 'axios';
import { WorkerNode, WorkerStats } from '../../interfaces/orchestrator.interface';

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);
  private workers = new Map<string, WorkerNode>();
  private readonly workerDiscoveryUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.workerDiscoveryUrl = configService.get('WORKER_DISCOVERY_URL', 'http://worker-service:3004');
  }

  /**
   * Регистрирует новый воркер
   */
  async registerWorker(workerData: Partial<WorkerNode>): Promise<void> {
    const worker: WorkerNode = {
      id: workerData.id || `worker-${Date.now()}`,
      host: workerData.host || 'localhost',
      port: workerData.port || 3004,
      status: 'online',
      maxConcurrentSessions: workerData.maxConcurrentSessions || 5,
      currentSessions: 0,
      lastHeartbeat: new Date(),
      capabilities: workerData.capabilities || ['playwright', 'browser-automation'],
      load: 0,
      region: workerData.region,
      version: workerData.version || '1.0.0',
    };

    this.workers.set(worker.id, worker);
    this.logger.log(`Воркер ${worker.id} зарегистрирован`);
  }

  /**
   * Обновляет heartbeat воркера
   */
  async updateWorkerHeartbeat(workerId: string, stats: any): Promise<void> {
    const worker = this.workers.get(workerId);
    if (worker) {
      worker.lastHeartbeat = new Date();
      worker.currentSessions = stats.activeSessions || 0;
      worker.load = (worker.currentSessions / worker.maxConcurrentSessions) * 100;
      worker.status = worker.currentSessions >= worker.maxConcurrentSessions ? 'busy' : 'online';
      
      this.workers.set(workerId, worker);
    }
  }

  /**
   * Получает доступного воркера для выполнения задачи
   */
  async getAvailableWorker(strategy: 'round_robin' | 'least_loaded' = 'least_loaded'): Promise<WorkerNode | null> {
    const availableWorkers = Array.from(this.workers.values()).filter(
      worker => worker.status === 'online' && worker.currentSessions < worker.maxConcurrentSessions
    );

    if (availableWorkers.length === 0) {
      return null;
    }

    switch (strategy) {
      case 'round_robin':
        return availableWorkers[Math.floor(Math.random() * availableWorkers.length)];
      
      case 'least_loaded':
        return availableWorkers.reduce((prev, current) => 
          prev.load < current.load ? prev : current
        );
      
      default:
        return availableWorkers[0];
    }
  }

  /**
   * Отправляет задачу воркеру
   */
  async assignTaskToWorker(workerId: string, task: any): Promise<boolean> {
    try {
      const worker = this.workers.get(workerId);
      if (!worker) {
        this.logger.error(`Воркер ${workerId} не найден`);
        return false;
      }

      const response = await axios.post(
        `http://${worker.host}:${worker.port}/api/v1/session/start`,
        task,
        { timeout: 5000 }
      );

      if (response.status === 200) {
        worker.currentSessions++;
        worker.load = (worker.currentSessions / worker.maxConcurrentSessions) * 100;
        worker.status = worker.currentSessions >= worker.maxConcurrentSessions ? 'busy' : 'online';
        this.workers.set(workerId, worker);
        
        this.logger.log(`Задача назначена воркеру ${workerId}`);
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error(`Ошибка назначения задачи воркеру ${workerId}:`, error.message);
      
      // Помечаем воркер как недоступный
      const worker = this.workers.get(workerId);
      if (worker) {
        worker.status = 'error';
        this.workers.set(workerId, worker);
      }
      
      return false;
    }
  }

  /**
   * Освобождает воркер после завершения задачи
   */
  async releaseWorker(workerId: string): Promise<void> {
    const worker = this.workers.get(workerId);
    if (worker) {
      worker.currentSessions = Math.max(0, worker.currentSessions - 1);
      worker.load = (worker.currentSessions / worker.maxConcurrentSessions) * 100;
      worker.status = worker.currentSessions >= worker.maxConcurrentSessions ? 'busy' : 'online';
      this.workers.set(workerId, worker);
      
      this.logger.log(`Воркер ${workerId} освобожден`);
    }
  }

  /**
   * Получает статистику воркеров
   */
  getWorkerStats(): WorkerStats {
    const workers = Array.from(this.workers.values());
    const onlineWorkers = workers.filter(w => w.status === 'online');
    const busyWorkers = workers.filter(w => w.status === 'busy');
    const offlineWorkers = workers.filter(w => w.status === 'offline' || w.status === 'error');

    const totalCapacity = workers.reduce((sum, w) => sum + w.maxConcurrentSessions, 0);
    const usedCapacity = workers.reduce((sum, w) => sum + w.currentSessions, 0);
    const averageLoad = workers.length > 0 ? workers.reduce((sum, w) => sum + w.load, 0) / workers.length : 0;

    return {
      totalWorkers: workers.length,
      onlineWorkers: onlineWorkers.length,
      busyWorkers: busyWorkers.length,
      offlineWorkers: offlineWorkers.length,
      totalCapacity,
      usedCapacity,
      averageLoad,
      tasksProcessed: 0, // Будет обновляться через события
      tasksFailed: 0,
      successRate: 0,
    };
  }

  /**
   * Получает список всех воркеров
   */
  getAllWorkers(): WorkerNode[] {
    return Array.from(this.workers.values());
  }

  /**
   * Проверяет здоровье воркеров каждые 30 секунд
   */
  @Cron(CronExpression.EVERY_30_SECONDS)
  async checkWorkerHealth(): Promise<void> {
    const now = new Date();
    const timeout = 60000; // 1 минута

    for (const [workerId, worker] of this.workers.entries()) {
      const timeSinceHeartbeat = now.getTime() - worker.lastHeartbeat.getTime();
      
      if (timeSinceHeartbeat > timeout && worker.status !== 'offline') {
        this.logger.warn(`Воркер ${workerId} не отвечает, помечаем как offline`);
        worker.status = 'offline';
        this.workers.set(workerId, worker);
      }
    }
  }

  /**
   * Автоматическое обнаружение воркеров
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async discoverWorkers(): Promise<void> {
    try {
      // В реальной реализации здесь была бы логика обнаружения воркеров
      // через service discovery или DNS
      this.logger.debug('Выполняется обнаружение воркеров...');
    } catch (error) {
      this.logger.error('Ошибка обнаружения воркеров:', error);
    }
  }
}
