import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignService } from './campaign.service';
import { CampaignController } from './campaign.controller';
import { Campaign } from '../../entities/campaign.entity';
import { User } from '../../entities/user.entity';
import { Session } from '../../entities/session.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Campaign, User, Session])],
  controllers: [CampaignController],
  providers: [CampaignService],
  exports: [CampaignService],
})
export class CampaignModule {}
