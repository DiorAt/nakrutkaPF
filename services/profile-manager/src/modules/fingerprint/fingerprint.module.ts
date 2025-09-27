import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FingerprintService } from './fingerprint.service';
import { Fingerprint } from '../../entities/fingerprint.entity';
import { Profile } from '../../entities/profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Fingerprint, Profile])],
  providers: [FingerprintService],
  exports: [FingerprintService],
})
export class FingerprintModule {}
