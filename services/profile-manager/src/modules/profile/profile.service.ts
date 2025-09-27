import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile, ProfileStatus, ProfileType } from '../../entities/profile.entity';
import { ProfileGroup } from '../../entities/profile-group.entity';
import { Fingerprint, FingerprintType } from '../../entities/fingerprint.entity';
import { ProfileUsage } from '../../entities/profile-usage.entity';
import { GeneratorService } from '../generator/generator.service';

export interface CreateProfileDto {
  name: string;
  description?: string;
  type: ProfileType;
  country: string;
  city?: string;
  region?: string;
  timezone: string;
  language: string;
  platform: string;
  browserName: string;
  browserVersion: string;
  osName: string;
  osVersion: string;
  screenWidth: number;
  screenHeight: number;
  colorDepth?: number;
  pixelRatio?: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  doNotTrack?: boolean;
  adBlocker?: boolean;
  metadata?: any;
}

export interface UpdateProfileDto extends Partial<CreateProfileDto> {
  status?: ProfileStatus;
}

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);

  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    @InjectRepository(ProfileGroup)
    private readonly profileGroupRepository: Repository<ProfileGroup>,
    @InjectRepository(Fingerprint)
    private readonly fingerprintRepository: Repository<Fingerprint>,
    @InjectRepository(ProfileUsage)
    private readonly usageRepository: Repository<ProfileUsage>,
    private readonly generatorService: GeneratorService,
  ) {}

  /**
   * Создает новый профиль
   */
  async createProfile(userId: string, createDto: CreateProfileDto): Promise<Profile> {
    this.logger.log(`Создание профиля для пользователя ${userId}`);

    const profile = this.profileRepository.create({
      userId,
      ...createDto,
      status: ProfileStatus.ACTIVE,
      age: 0,
      usageCount: 0,
      successRate: 0.0,
    });

    const savedProfile = await this.profileRepository.save(profile);

    // Генерируем отпечатки для профиля
    await this.generateFingerprints(savedProfile);

    this.logger.log(`Профиль ${savedProfile.id} создан успешно`);
    return savedProfile;
  }

  /**
   * Генерирует профиль автоматически
   */
  async generateProfile(
    userId: string,
    options: {
      type?: ProfileType;
      country?: string;
      count?: number;
    } = {},
  ): Promise<Profile[]> {
    const { type = ProfileType.DESKTOP, country = 'US', count = 1 } = options;
    const profiles: Profile[] = [];

    for (let i = 0; i < count; i++) {
      const profileData = await this.generatorService.generateProfileData({
        type,
        country,
      });

      const profile = await this.createProfile(userId, {
        name: `Generated Profile ${i + 1}`,
        description: `Auto-generated ${type} profile for ${country}`,
        ...profileData,
      });

      profiles.push(profile);
    }

    this.logger.log(`Сгенерировано ${profiles.length} профилей`);
    return profiles;
  }

  /**
   * Получает профили пользователя
   */
  async getUserProfiles(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      status?: ProfileStatus;
      type?: ProfileType;
      country?: string;
    } = {},
  ): Promise<{ profiles: Profile[]; total: number }> {
    const { page = 1, limit = 10, status, type, country } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.profileRepository
      .createQueryBuilder('profile')
      .leftJoinAndSelect('profile.fingerprints', 'fingerprint')
      .where('profile.userId = :userId', { userId })
      .orderBy('profile.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('profile.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('profile.type = :type', { type });
    }

    if (country) {
      queryBuilder.andWhere('profile.country = :country', { country });
    }

    const [profiles, total] = await queryBuilder.getManyAndCount();

    return { profiles, total };
  }

  /**
   * Получает профиль по ID
   */
  async getProfileById(id: string, userId: string): Promise<Profile> {
    const profile = await this.profileRepository.findOne({
      where: { id, userId },
      relations: ['fingerprints', 'usage'],
    });

    if (!profile) {
      throw new NotFoundException('Профиль не найден');
    }

    return profile;
  }

  /**
   * Обновляет профиль
   */
  async updateProfile(
    id: string,
    userId: string,
    updateDto: UpdateProfileDto,
  ): Promise<Profile> {
    const profile = await this.getProfileById(id, userId);

    Object.assign(profile, updateDto);
    profile.updatedAt = new Date();

    const updatedProfile = await this.profileRepository.save(profile);
    this.logger.log(`Профиль ${id} обновлен`);

    return updatedProfile;
  }

  /**
   * Удаляет профиль
   */
  async deleteProfile(id: string, userId: string): Promise<void> {
    const profile = await this.getProfileById(id, userId);

    // Проверяем, что профиль не используется в группах
    const groups = await this.profileGroupRepository
      .createQueryBuilder('group')
      .leftJoin('group.profiles', 'profile')
      .where('profile.id = :profileId', { profileId: id })
      .getMany();

    if (groups.length > 0) {
      throw new BadRequestException('Нельзя удалить профиль, который используется в группах');
    }

    await this.profileRepository.remove(profile);
    this.logger.log(`Профиль ${id} удален`);
  }

  /**
   * Получает доступный профиль для использования
   */
  async getAvailableProfile(
    groupId?: string,
    strategy: 'round_robin' | 'random' | 'least_used' | 'by_age' | 'by_success_rate' = 'round_robin',
  ): Promise<Profile | null> {
    let queryBuilder = this.profileRepository
      .createQueryBuilder('profile')
      .where('profile.status = :status', { status: ProfileStatus.ACTIVE })
      .andWhere('(profile.expiresAt IS NULL OR profile.expiresAt > :now)', { now: new Date() });

    if (groupId) {
      queryBuilder
        .leftJoin('profile.profileGroup', 'group')
        .andWhere('group.id = :groupId', { groupId });
    }

    const profiles = await queryBuilder.getMany();

    if (profiles.length === 0) {
      return null;
    }

    switch (strategy) {
      case 'random':
        return profiles[Math.floor(Math.random() * profiles.length)];

      case 'least_used':
        return profiles.reduce((prev, current) =>
          prev.usageCount < current.usageCount ? prev : current
        );

      case 'by_success_rate':
        return profiles.reduce((prev, current) =>
          prev.successRate > current.successRate ? prev : current
        );

      case 'by_age':
        return profiles.reduce((prev, current) =>
          prev.age > current.age ? prev : current
        );

      case 'round_robin':
      default:
        return profiles[Math.floor(Math.random() * profiles.length)];
    }
  }

  /**
   * Генерирует отпечатки для профиля
   */
  async generateFingerprints(profile: Profile): Promise<void> {
    const fingerprints = await this.generatorService.generateFingerprints(profile);

    for (const fingerprintData of fingerprints) {
      const fingerprint = this.fingerprintRepository.create({
        profileId: profile.id,
        ...fingerprintData,
      });

      await this.fingerprintRepository.save(fingerprint);
    }

    this.logger.log(`Сгенерированы отпечатки для профиля ${profile.id}`);
  }

  /**
   * Обновляет отпечатки профиля
   */
  async updateFingerprints(profileId: string, userId: string): Promise<void> {
    const profile = await this.getProfileById(profileId, userId);

    // Удаляем старые отпечатки
    await this.fingerprintRepository.delete({ profileId });

    // Генерируем новые
    await this.generateFingerprints(profile);

    this.logger.log(`Отпечатки профиля ${profileId} обновлены`);
  }

  /**
   * Получает статистику профиля
   */
  async getProfileStats(id: string, userId: string): Promise<any> {
    const profile = await this.getProfileById(id, userId);

    const usageStats = await this.usageRepository
      .createQueryBuilder('usage')
      .select([
        'COUNT(*) as totalSessions',
        'COUNT(CASE WHEN usage.success = true THEN 1 END) as successfulSessions',
        'COUNT(CASE WHEN usage.success = false THEN 1 END) as failedSessions',
        'AVG(usage.duration) as averageDuration',
        'AVG(usage.pageViews) as averagePageViews',
        'AVG(usage.detectionRisk) as averageDetectionRisk',
      ])
      .where('usage.profileId = :profileId', { profileId: id })
      .getRawOne();

    return {
      profileId: id,
      totalSessions: parseInt(usageStats.totalSessions) || 0,
      successfulSessions: parseInt(usageStats.successfulSessions) || 0,
      failedSessions: parseInt(usageStats.failedSessions) || 0,
      averageDuration: parseFloat(usageStats.averageDuration) || 0,
      averagePageViews: parseFloat(usageStats.averagePageViews) || 0,
      averageDetectionRisk: parseFloat(usageStats.averageDetectionRisk) || 0,
      successRate: profile.successRate,
      usageCount: profile.usageCount,
      age: profile.age,
      fingerprints: profile.fingerprints.length,
    };
  }

  /**
   * Обрабатывает использование профиля
   */
  async recordProfileUsage(
    profileId: string,
    sessionId: string,
    campaignId: string,
    result: {
      success: boolean;
      duration?: number;
      pageViews?: number;
      errorMessage?: string;
      fingerprintChanged?: boolean;
      detectionRisk?: number;
    },
  ): Promise<void> {
    const profile = await this.profileRepository.findOne({ where: { id: profileId } });

    if (!profile) {
      this.logger.warn(`Профиль ${profileId} не найден`);
      return;
    }

    // Записываем использование
    const usage = this.usageRepository.create({
      profileId,
      sessionId,
      campaignId,
      startedAt: new Date(),
      endedAt: new Date(),
      ...result,
    });

    await this.usageRepository.save(usage);

    // Обновляем статистику профиля
    profile.usageCount += 1;
    profile.lastUsedAt = new Date();

    if (result.success) {
      // Обновляем процент успешности
      const totalUsage = await this.usageRepository.count({ where: { profileId } });
      const successfulUsage = await this.usageRepository.count({
        where: { profileId, success: true },
      });

      profile.successRate = (successfulUsage / totalUsage) * 100;
    }

    await this.profileRepository.save(profile);

    this.logger.log(`Использование профиля ${profileId} записано: ${result.success ? 'успешно' : 'с ошибкой'}`);
  }

  /**
   * Стареет профили
   */
  async ageProfiles(): Promise<void> {
    const profiles = await this.profileRepository.find({
      where: { status: ProfileStatus.ACTIVE },
    });

    for (const profile of profiles) {
      const daysSinceCreation = Math.floor(
        (Date.now() - profile.createdAt.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceCreation !== profile.age) {
        profile.age = daysSinceCreation;
        profile.updatedAt = new Date();

        // Проверяем, нужно ли перевести в статус aging
        if (profile.age >= 7 && profile.status === ProfileStatus.ACTIVE) {
          profile.status = ProfileStatus.AGING;
        }

        // Проверяем, нужно ли перевести в статус expired
        if (profile.expiresAt && profile.expiresAt <= new Date()) {
          profile.status = ProfileStatus.EXPIRED;
        }

        await this.profileRepository.save(profile);
      }
    }

    this.logger.log(`Обработано ${profiles.length} профилей для старения`);
  }
}
