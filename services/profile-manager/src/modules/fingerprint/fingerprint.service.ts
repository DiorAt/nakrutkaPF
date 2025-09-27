import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fingerprint, FingerprintType } from '../../entities/fingerprint.entity';
import { Profile } from '../../entities/profile.entity';
import * as crypto from 'crypto';

@Injectable()
export class FingerprintService {
  private readonly logger = new Logger(FingerprintService.name);

  constructor(
    @InjectRepository(Fingerprint)
    private readonly fingerprintRepository: Repository<Fingerprint>,
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
  ) {}

  /**
   * Получает отпечатки профиля
   */
  async getProfileFingerprints(profileId: string): Promise<Fingerprint[]> {
    return this.fingerprintRepository.find({
      where: { profileId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Получает отпечатки по типу
   */
  async getFingerprintsByType(type: FingerprintType): Promise<Fingerprint[]> {
    return this.fingerprintRepository.find({
      where: { type },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Проверяет уникальность отпечатка
   */
  async checkFingerprintUniqueness(fingerprintHash: string, type: FingerprintType): Promise<{
    isUnique: boolean;
    collisionCount: number;
    uniquenessScore: number;
  }> {
    const existingFingerprints = await this.fingerprintRepository.find({
      where: { fingerprintHash, type },
    });

    const collisionCount = existingFingerprints.length;
    const isUnique = collisionCount === 0;
    const uniquenessScore = Math.max(0, 1 - (collisionCount / 100)); // Простая формула

    return {
      isUnique,
      collisionCount,
      uniquenessScore,
    };
  }

  /**
   * Обновляет статистику уникальности для отпечатка
   */
  async updateFingerprintUniqueness(fingerprintId: string): Promise<void> {
    const fingerprint = await this.fingerprintRepository.findOne({
      where: { id: fingerprintId },
    });

    if (!fingerprint) {
      return;
    }

    const uniqueness = await this.checkFingerprintUniqueness(
      fingerprint.fingerprintHash,
      fingerprint.type
    );

    fingerprint.isUnique = uniqueness.isUnique;
    fingerprint.collisionCount = uniqueness.collisionCount;
    fingerprint.uniquenessScore = uniqueness.uniquenessScore;

    await this.fingerprintRepository.save(fingerprint);
  }

  /**
   * Получает статистику отпечатков
   */
  async getFingerprintStats(): Promise<any> {
    const stats = await this.fingerprintRepository
      .createQueryBuilder('fingerprint')
      .select([
        'fingerprint.type as type',
        'COUNT(*) as total',
        'COUNT(CASE WHEN fingerprint.isUnique = true THEN 1 END) as unique',
        'AVG(fingerprint.uniquenessScore) as avgUniqueness',
        'AVG(fingerprint.riskScore) as avgRisk',
      ])
      .groupBy('fingerprint.type')
      .getRawMany();

    return stats.map(stat => ({
      type: stat.type,
      total: parseInt(stat.total),
      unique: parseInt(stat.unique),
      averageUniqueness: parseFloat(stat.avguniqueness) || 0,
      averageRisk: parseFloat(stat.avgrisk) || 0,
    }));
  }

  /**
   * Находит похожие отпечатки
   */
  async findSimilarFingerprints(
    fingerprintHash: string,
    type: FingerprintType,
    threshold: number = 0.8,
  ): Promise<Fingerprint[]> {
    // Простая реализация поиска похожих отпечатков
    // В реальной системе здесь была бы более сложная логика
    const fingerprints = await this.fingerprintRepository.find({
      where: { type },
    });

    const similar = fingerprints.filter(fp => {
      const similarity = this.calculateSimilarity(fingerprintHash, fp.fingerprintHash);
      return similarity >= threshold && fp.fingerprintHash !== fingerprintHash;
    });

    return similar;
  }

  /**
   * Вычисляет схожесть между двумя хешами
   */
  private calculateSimilarity(hash1: string, hash2: string): number {
    // Простая реализация на основе расстояния Хэмминга
    if (hash1.length !== hash2.length) {
      return 0;
    }

    let matches = 0;
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] === hash2[i]) {
        matches++;
      }
    }

    return matches / hash1.length;
  }

  /**
   * Генерирует хеш отпечатка
   */
  generateFingerprintHash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Очищает старые отпечатки
   */
  async cleanupOldFingerprints(daysOld: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.fingerprintRepository
      .createQueryBuilder()
      .delete()
      .where('created_at < :cutoffDate', { cutoffDate })
      .execute();

    this.logger.log(`Удалено ${result.affected} старых отпечатков`);
    return result.affected || 0;
  }
}
