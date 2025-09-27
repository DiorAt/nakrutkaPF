import { Injectable } from '@nestjs/common';
import { WorkerService } from '../worker/worker.service';
import { TaskService } from '../task/task.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly workerService: WorkerService,
    private readonly taskService: TaskService,
  ) {}

  async getHealth() {
    const workerStats = this.workerService.getWorkerStats();
    const taskStats = this.taskService.getTaskStats();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'orchestrator',
      version: '1.0.0',
      stats: {
        workers: workerStats,
        tasks: taskStats,
      },
    };
  }

  async getReadiness() {
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  async getLiveness() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
