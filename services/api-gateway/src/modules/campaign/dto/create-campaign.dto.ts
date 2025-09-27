import { IsString, IsEnum, IsArray, IsOptional, IsNumber, IsObject, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CampaignType, CampaignSettings } from '@priliv/shared';

export class CreateCampaignDto {
  @ApiProperty({ description: 'Campaign name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Campaign description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Target URL for the campaign' })
  @IsString()
  targetUrl: string;

  @ApiProperty({ enum: CampaignType, description: 'Campaign type' })
  @IsEnum(CampaignType)
  type: CampaignType;

  @ApiProperty({ description: 'Keywords for search campaigns', type: [String] })
  @IsArray()
  @IsString({ each: true })
  keywords: string[];

  @ApiProperty({ description: 'Daily quota for visits', minimum: 1 })
  @IsNumber()
  @Min(1)
  dailyQuota: number;

  @ApiProperty({ description: 'Proxy group ID', required: false })
  @IsString()
  @IsOptional()
  proxyGroupId?: string;

  @ApiProperty({ description: 'Profile group ID', required: false })
  @IsString()
  @IsOptional()
  profileGroupId?: string;

  @ApiProperty({ description: 'Campaign settings' })
  @IsObject()
  settings: CampaignSettings;
}
