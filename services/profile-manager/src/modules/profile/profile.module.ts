import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { Profile } from '../../entities/profile.entity';
import { ProfileGroup } from '../../entities/profile-group.entity';
import { Fingerprint } from '../../entities/fingerprint.entity';
import { ProfileUsage } from '../../entities/profile-usage.entity';
import { User } from '../../entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Profile, ProfileGroup, Fingerprint, ProfileUsage, User])],
  controllers: [ProfileController],
  providers: [ProfileService],
  exports: [ProfileService],
})
export class ProfileModule {}
