import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Profile, ProfileStatus } from '../../entities/profile.entity';
import { ProfileGroup } from '../../entities/profile-group.entity';
import { GeneratorService } from '../generator/generator.service';

@Injectable()
export class AgingService {
  private readonly logger = new Logger(AgingService.name);

  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    @InjectRepository(ProfileGroup)
    private readonly profileGroupRepository: Repository<ProfileGroup>,
    private readonly generatorService: GeneratorService,
  ) {}

  /**
   * Обрабатывает старение профилей каждый день
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async processAging(): Promise<void> {
    this.logger.log('Начинаем обработку старения профилей');

    // Обновляем возраст всех профилей
    await this.updateProfileAges();

    // Обрабатываем профили для старения
    await this.processAgingProfiles();

    // Обрабатываем истекшие профили
    await this.processExpiredProfiles();

    // Автогенерируем новые профили для групп с включенной автогенерацией
    await this.autoGenerateProfiles();

    this.logger.log('Обработка старения профилей завершена');
  }

  /**
   * Обновляет возраст всех профилей
   */
  private async updateProfileAges(): Promise<void> {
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

        await this.profileRepository.save(profile);
      }
    }

    this.logger.log(`Обновлен возраст для ${profiles.length} профилей`);
  }

  /**
   * Обрабатывает профили для старения
   */
  private async processAgingProfiles(): Promise<void> {
    const agingProfiles = await this.profileRepository.find({
      where: { status: ProfileStatus.AGING },
    });

    for (const profile of agingProfiles) {
      // Проверяем, нужно ли перевести в статус expired
      if (profile.expiresAt && profile.expiresAt <= new Date()) {
        profile.status = ProfileStatus.EXPIRED;
        await this.profileRepository.save(profile);
        this.logger.log(`Профиль ${profile.id} переведен в статус expired`);
      }
    }

    this.logger.log(`Обработано ${agingProfiles.length} профилей для старения`);
  }

  /**
   * Обрабатывает истекшие профили
   */
  private async processExpiredProfiles(): Promise<void> {
    const expiredProfiles = await this.profileRepository.find({
      where: { status: ProfileStatus.EXPIRED },
    });

    for (const profile of expiredProfiles) {
      // Удаляем профиль, если он истек более 30 дней назад
      const daysSinceExpiry = Math.floor(
        (Date.now() - (profile.expiresAt?.getTime() || profile.createdAt.getTime())) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceExpiry > 30) {
        await this.profileRepository.remove(profile);
        this.logger.log(`Профиль ${profile.id} удален как истекший`);
      }
    }

    this.logger.log(`Обработано ${expiredProfiles.length} истекших профилей`);
  }

  /**
   * Автогенерирует новые профили для групп с включенной автогенерацией
   */
  private async autoGenerateProfiles(): Promise<void> {
    const groupsWithAutoGenerate = await this.profileGroupRepository.find({
      where: { autoGenerate: true, isActive: true },
      relations: ['profiles'],
    });

    for (const group of groupsWithAutoGenerate) {
      const currentCount = group.profiles.length;
      const neededCount = group.targetCount - currentCount;

      if (neededCount > 0) {
        await this.generateProfilesForGroup(group, neededCount);
      }
    }

    this.logger.log(`Обработано ${groupsWithAutoGenerate.length} групп с автогенерацией`);
  }

  /**
   * Генерирует профили для группы
   */
  private async generateProfilesForGroup(group: ProfileGroup, count: number): Promise<void> {
    const countries = group.filters?.countries || ['US'];
    const types = group.filters?.types || ['desktop'];

    for (let i = 0; i < count; i++) {
      const country = countries[Math.floor(Math.random() * countries.length)];
      const type = types[Math.floor(Math.random() * types.length)] as any;

      const profileData = await this.generatorService.generateProfileData({ type, country });
      
      const profile = this.profileRepository.create({
        userId: group.userId,
        name: `Auto-generated Profile ${i + 1}`,
        description: `Auto-generated ${type} profile for ${country}`,
        ...profileData,
        status: ProfileStatus.ACTIVE,
        age: 0,
        usageCount: 0,
        successRate: 0.0,
      });

      const savedProfile = await this.profileRepository.save(profile);
      group.profiles.push(savedProfile);
    }

    await this.profileGroupRepository.save(group);
    this.logger.log(`Сгенерировано ${count} профилей для группы ${group.id}`);
  }

  /**
   * Принудительно стареет профиль
   */
  async forceAgeProfile(profileId: string): Promise<void> {
    const profile = await this.profileRepository.findOne({
      where: { id: profileId },
    });

    if (!profile) {
      throw new Error('Профиль не найден');
    }

    profile.status = ProfileStatus.AGING;
    profile.updatedAt = new Date();

    await this.profileRepository.save(profile);
    this.logger.log(`Профиль ${profileId} принудительно переведен в статус aging`);
  }

  /**
   * Сбрасывает возраст профиля
   */
  async resetProfileAge(profileId: string): Promise<void> {
    const profile = await this.profileRepository.findOne({
      where: { id: profileId },
    });

    if (!profile) {
      throw new Error('Профиль не найден');
    }

    profile.age = 0;
    profile.status = ProfileStatus.ACTIVE;
    profile.updatedAt = new Date();

    await this.profileRepository.save(profile);
    this.logger.log(`Возраст профиля ${profileId} сброшен`);
  }

  /**
   * Получает статистику старения
   */
  async getAgingStats(): Promise<any> {
    const stats = await this.profileRepository
      .createQueryBuilder('profile')
      .select([
        'COUNT(*) as total',
        'COUNT(CASE WHEN profile.status = \'active\' THEN 1 END) as active',
        'COUNT(CASE WHEN profile.status = \'aging\' THEN 1 END) as aging',
        'COUNT(CASE WHEN profile.status = \'expired\' THEN 1 END) as expired',
        'AVG(profile.age) as averageAge',
      ])
      .getRawOne();

    return {
      total: parseInt(stats.total) || 0,
      active: parseInt(stats.active) || 0,
      aging: parseInt(stats.aging) || 0,
      expired: parseInt(stats.expired) || 0,
      averageAge: parseFloat(stats.averageage) || 0,
    };
  }
}
