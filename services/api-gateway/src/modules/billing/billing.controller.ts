import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('billing')
@Controller('billing')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class BillingController {
  @Get('subscription')
  @ApiOperation({ summary: 'Get user subscription' })
  async getSubscription(@Request() req: any) {
    return { subscription: null };
  }

  @Post('subscribe')
  @ApiOperation({ summary: 'Subscribe to plan' })
  async subscribe(@Request() req: any) {
    return { message: 'Subscription created' };
  }
}
