import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { BrowserProfile, ProfileGroup } from '@priliv/shared';

@ApiTags('profiles')
@Controller('profiles')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new browser profile' })
  @ApiResponse({ status: 201, description: 'Profile created successfully' })
  async createProfile(
    @Body() createProfileDto: CreateProfileDto,
    @Request() req: any,
  ): Promise<BrowserProfile> {
    return this.profileService.createProfile(req.user.sub, createProfileDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user profiles' })
  @ApiResponse({ status: 200, description: 'Profiles retrieved successfully' })
  async getProfiles(@Request() req: any): Promise<BrowserProfile[]> {
    return this.profileService.getUserProfiles(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get profile by ID' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  async getProfile(@Param('id') id: string, @Request() req: any): Promise<BrowserProfile> {
    return this.profileService.getProfileById(id, req.user.sub);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  async updateProfile(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateProfileDto,
    @Request() req: any,
  ): Promise<BrowserProfile> {
    return this.profileService.updateProfile(id, req.user.sub, updateProfileDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete profile' })
  @ApiResponse({ status: 200, description: 'Profile deleted successfully' })
  async deleteProfile(@Param('id') id: string, @Request() req: any): Promise<void> {
    return this.profileService.deleteProfile(id, req.user.sub);
  }

  @Get('groups')
  @ApiOperation({ summary: 'Get profile groups' })
  @ApiResponse({ status: 200, description: 'Profile groups retrieved successfully' })
  async getProfileGroups(@Request() req: any): Promise<ProfileGroup[]> {
    return this.profileService.getProfileGroups(req.user.sub);
  }

  @Post('groups')
  @ApiOperation({ summary: 'Create profile group' })
  @ApiResponse({ status: 201, description: 'Profile group created successfully' })
  async createProfileGroup(
    @Body() createGroupDto: any,
    @Request() req: any,
  ): Promise<ProfileGroup> {
    return this.profileService.createProfileGroup(req.user.sub, createGroupDto);
  }
}
