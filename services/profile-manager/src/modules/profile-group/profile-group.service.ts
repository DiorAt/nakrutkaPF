import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileGroup, ProfileRotationStrategy } from '../../entities/profile-group.entity';
import { Profile } from '../../entities/profile.entity';
import { GeneratorService } from '../generator/generator.service';

export interface CreateProfileGroupDto {
  name: string;
  description?: string;
  rotationStrategy?: ProfileRotationStrategy;
  agingEnabled?: boolean;
  maxAgeDays?: number;
  minAgeDays?: number;
  autoGenerate?: boolean;
  targetCount?: number;
  filters?: {
    countries?: string[];
    types?: string[];
    minSuccessRate?: number;
    maxAge?: number;
    minAge?: number;
    platforms?: string[];
    browsers?: string[];
  };
}

export interface UpdateProfileGroupDto extends Partial<CreateProfileGroupDto> {
  isActive?: boolean;
}

@Injectable()
export class ProfileGroupService {
  private readonly logger = new Logger(ProfileGroupService.name);

  constructor(
    @InjectRepository(ProfileGroup)
    private readonly profileGroupRepository: Repository<ProfileGroup>,
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    private readonly generatorService: GeneratorService,
  ) {}

  /**
   * Создает новую группу профилей
   */
  async createProfileGroup(userId: string, createDto: CreateProfileGroupDto): Promise<ProfileGroup> {
    this.logger.log(`Создание группы профилей для пользователя ${userId}`);

    const group = this.profileGroupRepository.create({
      userId,
      ...createDto,
      rotationStrategy: createDto.rotationStrategy || ProfileRotationStrategy.ROUND_ROBIN,
      agingEnabled: createDto.agingEnabled ?? true,
      maxAgeDays: createDto.maxAgeDays || 30,
      minAgeDays: createDto.minAgeDays || 1,
      autoGenerate: createDto.autoGenerate || false,
      targetCount: createDto.targetCount || 10,
      isActive: true,
    });

    const savedGroup = await this.profileGroupRepository.save(group);
    this.logger.log(`Группа профилей ${savedGroup.id} создана успешно`);

    return savedGroup;
  }

  /**
   * Получает группы профилей пользователя
   */
  async getUserProfileGroups(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      isActive?: boolean;
    } = {},
  ): Promise<{ groups: ProfileGroup[]; total: number }> {
    const { page = 1, limit = 10, isActive } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.profileGroupRepository
      .createQueryBuilder('group')
      .leftJoinAndSelect('group.profiles', 'profile')
      .where('group.userId = :userId', { userId })
      .orderBy('group.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (isActive !== undefined) {
      queryBuilder.andWhere('group.isActive = :isActive', { isActive });
    }

    const [groups, total] = await queryBuilder.getManyAndCount();

    return { groups, total };
  }

  /**
   * Получает группу профилей по ID
   */
  async getProfileGroupById(id: string, userId: string): Promise<ProfileGroup> {
    const group = await this.profileGroupRepository.findOne({
      where: { id, userId },
      relations: ['profiles'],
    });

    if (!group) {
      throw new NotFoundException('Группа профилей не найдена');
    }

    return group;
  }

  /**
   * Обновляет группу профилей
   */
  async updateProfileGroup(
    id: string,
    userId: string,
    updateDto: UpdateProfileGroupDto,
  ): Promise<ProfileGroup> {
    const group = await this.getProfileGroupById(id, userId);

    Object.assign(group, updateDto);
    group.updatedAt = new Date();

    const updatedGroup = await this.profileGroupRepository.save(group);
    this.logger.log(`Группа профилей ${id} обновлена`);

    return updatedGroup;
  }

  /**
   * Удаляет группу профилей
   */
  async deleteProfileGroup(id: string, userId: string): Promise<void> {
    const group = await this.getProfileGroupById(id, userId);

    await this.profileGroupRepository.remove(group);
    this.logger.log(`Группа профилей ${id} удалена`);
  }

  /**
   * Добавляет профиль в группу
   */
  async addProfileToGroup(groupId: string, userId: string, profileId: string): Promise<ProfileGroup> {
    const group = await this.getProfileGroupById(groupId, userId);
    const profile = await this.profileRepository.findOne({ where: { id: profileId, userId } });

    if (!profile) {
      throw new NotFoundException('Профиль не найден');
    }

    // Проверяем фильтры группы
    if (group.filters) {
      if (group.filters.countries && !group.filters.countries.includes(profile.country)) {
        throw new BadRequestException('Профиль не соответствует фильтру стран');
      }

      if (group.filters.types && !group.filters.types.includes(profile.type)) {
        throw new BadRequestException('Профиль не соответствует фильтру типов');
      }

      if (group.filters.minSuccessRate && profile.successRate < group.filters.minSuccessRate) {
        throw new BadRequestException('Профиль не соответствует минимальному проценту успешности');
      }

      if (group.filters.maxAge && profile.age > group.filters.maxAge) {
        throw new BadRequestException('Профиль не соответствует максимальному возрасту');
      }

      if (group.filters.minAge && profile.age < group.filters.minAge) {
        throw new BadRequestException('Профиль не соответствует минимальному возрасту');
      }

      if (group.filters.platforms && !group.filters.platforms.includes(profile.platform)) {
        throw new BadRequestException('Профиль не соответствует фильтру платформ');
      }

      if (group.filters.browsers && !group.filters.browsers.includes(profile.browserName)) {
        throw new BadRequestException('Профиль не соответствует фильтру браузеров');
      }
    }

    // Проверяем, что профиль еще не в группе
    const existingProfile = group.profiles.find(p => p.id === profileId);
    if (existingProfile) {
      throw new BadRequestException('Профиль уже в группе');
    }

    group.profiles.push(profile);
    const updatedGroup = await this.profileGroupRepository.save(group);

    this.logger.log(`Профиль ${profileId} добавлен в группу ${groupId}`);
    return updatedGroup;
  }

  /**
   * Удаляет профиль из группы
   */
  async removeProfileFromGroup(groupId: string, userId: string, profileId: string): Promise<ProfileGroup> {
    const group = await this.getProfileGroupById(groupId, userId);

    group.profiles = group.profiles.filter(profile => profile.id !== profileId);
    const updatedGroup = await this.profileGroupRepository.save(group);

    this.logger.log(`Профиль ${profileId} удален из группы ${groupId}`);
    return updatedGroup;
  }

  /**
   * Получает следующий профиль из группы по стратегии ротации
   */
  async getNextProfileFromGroup(
    groupId: string,
    userId: string,
  ): Promise<Profile | null> {
    const group = await this.getProfileGroupById(groupId, userId);

    if (!group.isActive || group.profiles.length === 0) {
      return null;
    }

    const activeProfiles = group.profiles.filter(
      profile => profile.status === 'active' && 
      (profile.expiresAt === null || profile.expiresAt > new Date())
    );

    if (activeProfiles.length === 0) {
      return null;
    }

    switch (group.rotationStrategy) {
      case ProfileRotationStrategy.RANDOM:
        return activeProfiles[Math.floor(Math.random() * activeProfiles.length)];

      case ProfileRotationStrategy.LEAST_USED:
        return activeProfiles.reduce((prev, current) =>
          prev.usageCount < current.usageCount ? prev : current
        );

      case ProfileRotationStrategy.BY_SUCCESS_RATE:
        return activeProfiles.reduce((prev, current) =>
          prev.successRate > current.successRate ? prev : current
        );

      case ProfileRotationStrategy.BY_AGE:
        return activeProfiles.reduce((prev, current) =>
          prev.age > current.age ? prev : current
        );

      case ProfileRotationStrategy.BY_COUNTRY:
        // Простая реализация - возвращаем первый доступный
        return activeProfiles[0];

      case ProfileRotationStrategy.ROUND_ROBIN:
      default:
        // Простая реализация round robin
        return activeProfiles[Math.floor(Math.random() * activeProfiles.length)];
    }
  }

  /**
   * Получает статистику группы профилей
   */
  async getProfileGroupStats(id: string, userId: string): Promise<any> {
    const group = await this.getProfileGroupById(id, userId);

    const totalProfiles = group.profiles.length;
    const activeProfiles = group.profiles.filter(p => p.status === 'active').length;
    const agingProfiles = group.profiles.filter(p => p.status === 'aging').length;
    const expiredProfiles = group.profiles.filter(p => p.status === 'expired').length;

    const averageSuccessRate = totalProfiles > 0 
      ? group.profiles.reduce((sum, p) => sum + p.successRate, 0) / totalProfiles 
      : 0;

    const averageAge = totalProfiles > 0
      ? group.profiles.reduce((sum, p) => sum + p.age, 0) / totalProfiles
      : 0;

    const totalUsage = group.profiles.reduce((sum, p) => sum + p.usageCount, 0);

    return {
      groupId: id,
      totalProfiles,
      activeProfiles,
      agingProfiles,
      expiredProfiles,
      averageSuccessRate: Math.round(averageSuccessRate * 100) / 100,
      averageAge: Math.round(averageAge),
      totalUsage,
      totalCost: group.totalCost,
      totalUsageBytes: group.totalUsage,
    };
  }

  /**
   * Автоматически генерирует профили для группы
   */
  async autoGenerateProfilesForGroup(groupId: string, userId: string): Promise<{ generated: number }> {
    const group = await this.getProfileGroupById(groupId, userId);

    if (!group.autoGenerate) {
      throw new BadRequestException('Автогенерация отключена для этой группы');
    }

    const currentCount = group.profiles.length;
    const neededCount = group.targetCount - currentCount;

    if (neededCount <= 0) {
      return { generated: 0 };
    }

    // Определяем параметры для генерации на основе фильтров
    const countries = group.filters?.countries || ['US'];
    const types = group.filters?.types || ['desktop'];

    let generated = 0;
    for (let i = 0; i < neededCount; i++) {
      const country = countries[Math.floor(Math.random() * countries.length)];
      const type = types[Math.floor(Math.random() * types.length)] as any;

      const profileData = await this.generatorService.generateProfileData({ type, country });
      
      const profile = this.profileRepository.create({
        userId,
        name: `Auto-generated Profile ${i + 1}`,
        description: `Auto-generated ${type} profile for ${country}`,
        ...profileData,
        status: 'active',
        age: 0,
        usageCount: 0,
        successRate: 0.0,
      });

      const savedProfile = await this.profileRepository.save(profile);
      group.profiles.push(savedProfile);
      generated++;
    }

    await this.profileGroupRepository.save(group);

    this.logger.log(`Автоматически сгенерировано ${generated} профилей для группы ${groupId}`);
    return { generated };
  }
}
