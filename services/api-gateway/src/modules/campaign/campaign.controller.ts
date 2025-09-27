import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CampaignService } from './campaign.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { Campaign, CampaignStats, QueryParams } from '@priliv/shared';

@ApiTags('campaigns')
@Controller('campaigns')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid campaign data' })
  async createCampaign(
    @Body() createCampaignDto: CreateCampaignDto,
    @Request() req: any,
  ): Promise<Campaign> {
    return this.campaignService.createCampaign(req.user.sub, createCampaignDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user campaigns' })
  @ApiResponse({ status: 200, description: 'Campaigns retrieved successfully' })
  async getCampaigns(
    @Request() req: any,
    @Query() query: QueryParams,
  ): Promise<Campaign[]> {
    return this.campaignService.getUserCampaigns(req.user.sub, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign by ID' })
  @ApiResponse({ status: 200, description: 'Campaign retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async getCampaign(@Param('id') id: string, @Request() req: any): Promise<Campaign> {
    return this.campaignService.getCampaignById(id, req.user.sub);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update campaign' })
  @ApiResponse({ status: 200, description: 'Campaign updated successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async updateCampaign(
    @Param('id') id: string,
    @Body() updateCampaignDto: UpdateCampaignDto,
    @Request() req: any,
  ): Promise<Campaign> {
    return this.campaignService.updateCampaign(id, req.user.sub, updateCampaignDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete campaign' })
  @ApiResponse({ status: 200, description: 'Campaign deleted successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async deleteCampaign(@Param('id') id: string, @Request() req: any): Promise<void> {
    return this.campaignService.deleteCampaign(id, req.user.sub);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get campaign statistics' })
  @ApiResponse({ status: 200, description: 'Campaign stats retrieved successfully' })
  async getCampaignStats(@Param('id') id: string, @Request() req: any): Promise<CampaignStats> {
    return this.campaignService.getCampaignStats(id, req.user.sub);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start campaign' })
  @ApiResponse({ status: 200, description: 'Campaign started successfully' })
  async startCampaign(@Param('id') id: string, @Request() req: any): Promise<Campaign> {
    return this.campaignService.startCampaign(id, req.user.sub);
  }

  @Post(':id/pause')
  @ApiOperation({ summary: 'Pause campaign' })
  @ApiResponse({ status: 200, description: 'Campaign paused successfully' })
  async pauseCampaign(@Param('id') id: string, @Request() req: any): Promise<Campaign> {
    return this.campaignService.pauseCampaign(id, req.user.sub);
  }

  @Post(':id/stop')
  @ApiOperation({ summary: 'Stop campaign' })
  @ApiResponse({ status: 200, description: 'Campaign stopped successfully' })
  async stopCampaign(@Param('id') id: string, @Request() req: any): Promise<Campaign> {
    return this.campaignService.stopCampaign(id, req.user.sub);
  }
}
