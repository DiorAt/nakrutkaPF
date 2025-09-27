import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from '../../entities/profile.entity';
import { ProfileGroup } from '../../entities/profile-group.entity';
import { ProfileUsage } from '../../entities/profile-usage.entity';
import { Fingerprint } from '../../entities/fingerprint.entity';

@Injectable()
export class StatsService {
  private readonly logger = new Logger(StatsService.name);

  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    @InjectRepository(ProfileGroup)
    private readonly profileGroupRepository: Repository<ProfileGroup>,
    @InjectRepository(ProfileUsage)
    private readonly usageRepository: Repository<ProfileUsage>,
    @InjectRepository(Fingerprint)
    private readonly fingerprintRepository: Repository<Fingerprint>,
  ) {}

  /**
   * Получает общую статистику профилей
   */
  async getOverallStats(): Promise<any> {
    const profileStats = await this.profileRepository
      .createQueryBuilder('profile')
      .select([
        'COUNT(*) as totalProfiles',
        'COUNT(CASE WHEN profile.status = \'active\' THEN 1 END) as activeProfiles',
        'COUNT(CASE WHEN profile.status = \'aging\' THEN 1 END) as agingProfiles',
        'COUNT(CASE WHEN profile.status = \'expired\' THEN 1 END) as expiredProfiles',
        'AVG(profile.successRate) as avgSuccessRate',
        'AVG(profile.age) as avgAge',
        'AVG(profile.usageCount) as avgUsageCount',
      ])
      .getRawOne();

    const groupStats = await this.profileGroupRepository
      .createQueryBuilder('group')
      .select([
        'COUNT(*) as totalGroups',
        'COUNT(CASE WHEN group.isActive = true THEN 1 END) as activeGroups',
      ])
      .getRawOne();

    const usageStats = await this.usageRepository
      .createQueryBuilder('usage')
      .select([
        'COUNT(*) as totalSessions',
        'COUNT(CASE WHEN usage.success = true THEN 1 END) as successfulSessions',
        'AVG(usage.duration) as avgDuration',
        'AVG(usage.pageViews) as avgPageViews',
        'AVG(usage.detectionRisk) as avgDetectionRisk',
      ])
      .getRawOne();

    const fingerprintStats = await this.fingerprintRepository
      .createQueryBuilder('fingerprint')
      .select([
        'COUNT(*) as totalFingerprints',
        'COUNT(CASE WHEN fingerprint.isUnique = true THEN 1 END) as uniqueFingerprints',
        'AVG(fingerprint.uniquenessScore) as avgUniquenessScore',
        'AVG(fingerprint.riskScore) as avgRiskScore',
      ])
      .getRawOne();

    return {
      profiles: {
        total: parseInt(profileStats.totalProfiles) || 0,
        active: parseInt(profileStats.activeProfiles) || 0,
        aging: parseInt(profileStats.agingProfiles) || 0,
        expired: parseInt(profileStats.expiredProfiles) || 0,
        averageSuccessRate: parseFloat(profileStats.avgsuccessRate) || 0,
        averageAge: parseFloat(profileStats.avgage) || 0,
        averageUsageCount: parseFloat(profileStats.avgusagecount) || 0,
      },
      groups: {
        total: parseInt(groupStats.totalGroups) || 0,
        active: parseInt(groupStats.activeGroups) || 0,
      },
      usage: {
        totalSessions: parseInt(usageStats.totalSessions) || 0,
        successfulSessions: parseInt(usageStats.successfulSessions) || 0,
        averageDuration: parseFloat(usageStats.avgDuration) || 0,
        averagePageViews: parseFloat(usageStats.avgPageViews) || 0,
        averageDetectionRisk: parseFloat(usageStats.avgDetectionRisk) || 0,
      },
      fingerprints: {
        total: parseInt(fingerprintStats.totalFingerprints) || 0,
        unique: parseInt(fingerprintStats.uniqueFingerprints) || 0,
        averageUniquenessScore: parseFloat(fingerprintStats.avgUniquenessScore) || 0,
        averageRiskScore: parseFloat(fingerprintStats.avgRiskScore) || 0,
      },
    };
  }

  /**
   * Получает статистику по странам
   */
  async getCountryStats(): Promise<any[]> {
    const stats = await this.profileRepository
      .createQueryBuilder('profile')
      .select([
        'profile.country as country',
        'COUNT(*) as total',
        'COUNT(CASE WHEN profile.status = \'active\' THEN 1 END) as active',
        'AVG(profile.successRate) as avgSuccessRate',
        'AVG(profile.age) as avgAge',
      ])
      .groupBy('profile.country')
      .orderBy('total', 'DESC')
      .getRawMany();

    return stats.map(stat => ({
      country: stat.country,
      total: parseInt(stat.total),
      active: parseInt(stat.active),
      averageSuccessRate: parseFloat(stat.avgSuccessRate) || 0,
      averageAge: parseFloat(stat.avgAge) || 0,
    }));
  }

  /**
   * Получает статистику по типам профилей
   */
  async getTypeStats(): Promise<any[]> {
    const stats = await this.profileRepository
      .createQueryBuilder('profile')
      .select([
        'profile.type as type',
        'COUNT(*) as total',
        'COUNT(CASE WHEN profile.status = \'active\' THEN 1 END) as active',
        'AVG(profile.successRate) as avgSuccessRate',
        'AVG(profile.age) as avgAge',
      ])
      .groupBy('profile.type')
      .orderBy('total', 'DESC')
      .getRawMany();

    return stats.map(stat => ({
      type: stat.type,
      total: parseInt(stat.total),
      active: parseInt(stat.active),
      averageSuccessRate: parseFloat(stat.avgSuccessRate) || 0,
      averageAge: parseFloat(stat.avgAge) || 0,
    }));
  }

  /**
   * Получает статистику по браузерам
   */
  async getBrowserStats(): Promise<any[]> {
    const stats = await this.profileRepository
      .createQueryBuilder('profile')
      .select([
        'profile.browserName as browser',
        'COUNT(*) as total',
        'COUNT(CASE WHEN profile.status = \'active\' THEN 1 END) as active',
        'AVG(profile.successRate) as avgSuccessRate',
      ])
      .groupBy('profile.browserName')
      .orderBy('total', 'DESC')
      .getRawMany();

    return stats.map(stat => ({
      browser: stat.browser,
      total: parseInt(stat.total),
      active: parseInt(stat.active),
      averageSuccessRate: parseFloat(stat.avgSuccessRate) || 0,
    }));
  }

  /**
   * Получает статистику по платформам
   */
  async getPlatformStats(): Promise<any[]> {
    const stats = await this.profileRepository
      .createQueryBuilder('profile')
      .select([
        'profile.platform as platform',
        'COUNT(*) as total',
        'COUNT(CASE WHEN profile.status = \'active\' THEN 1 END) as active',
        'AVG(profile.successRate) as avgSuccessRate',
      ])
      .groupBy('profile.platform')
      .orderBy('total', 'DESC')
      .getRawMany();

    return stats.map(stat => ({
      platform: stat.platform,
      total: parseInt(stat.total),
      active: parseInt(stat.active),
      averageSuccessRate: parseFloat(stat.avgSuccessRate) || 0,
    }));
  }

  /**
   * Получает статистику использования за период
   */
  async getUsageStatsByPeriod(days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await this.usageRepository
      .createQueryBuilder('usage')
      .select([
        'DATE(usage.createdAt) as date',
        'COUNT(*) as sessions',
        'COUNT(CASE WHEN usage.success = true THEN 1 END) as successfulSessions',
        'AVG(usage.duration) as avgDuration',
        'AVG(usage.pageViews) as avgPageViews',
      ])
      .where('usage.createdAt >= :startDate', { startDate })
      .groupBy('DATE(usage.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    return stats.map(stat => ({
      date: stat.date,
      sessions: parseInt(stat.sessions),
      successfulSessions: parseInt(stat.successfulSessions),
      averageDuration: parseFloat(stat.avgDuration) || 0,
      averagePageViews: parseFloat(stat.avgPageViews) || 0,
    }));
  }
}
