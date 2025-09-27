import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('proxies')
@Controller('proxies')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProxyController {
  @Get()
  @ApiOperation({ summary: 'Get user proxy groups' })
  async getProxyGroups(@Request() req: any) {
    return { proxies: [] };
  }

  @Post()
  @ApiOperation({ summary: 'Create proxy group' })
  async createProxyGroup(@Request() req: any) {
    return { message: 'Proxy group created' };
  }
}
