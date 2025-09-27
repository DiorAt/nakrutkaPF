import { IsNumber, IsString, IsOptional, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TelegramAuthDto {
  @ApiProperty({ description: 'Telegram user ID' })
  @IsNumber()
  @IsNotEmpty()
  id: number;

  @ApiProperty({ description: 'User first name' })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiProperty({ description: 'User last name', required: false })
  @IsString()
  @IsOptional()
  last_name?: string;

  @ApiProperty({ description: 'Username', required: false })
  @IsString()
  @IsOptional()
  username?: string;

  @ApiProperty({ description: 'Photo URL', required: false })
  @IsString()
  @IsOptional()
  photo_url?: string;

  @ApiProperty({ description: 'Authentication date (Unix timestamp)' })
  @IsNumber()
  @IsNotEmpty()
  auth_date: number;

  @ApiProperty({ description: 'Authentication hash' })
  @IsString()
  @IsNotEmpty()
  hash: string;
}
