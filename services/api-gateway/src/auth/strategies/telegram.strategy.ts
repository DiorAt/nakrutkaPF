import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { TelegramUser } from '@priliv/shared';

@Injectable()
export class TelegramStrategy extends PassportStrategy(Strategy, 'telegram') {
  constructor() {
    super();
  }

  async validate(req: any): Promise<TelegramUser> {
    // This strategy is used for Telegram authentication
    // The actual validation is done in the AuthService.verifyTelegramAuth method
    return req.user;
  }
}
