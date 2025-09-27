import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileGroupService } from './profile-group.service';
import { ProfileGroupController } from './profile-group.controller';
import { ProfileGroup } from '../../entities/profile-group.entity';
import { Profile } from '../../entities/profile.entity';
import { User } from '../../entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProfileGroup, Profile, User])],
  controllers: [ProfileGroupController],
  providers: [ProfileGroupService],
  exports: [ProfileGroupService],
})
export class ProfileGroupModule {}
