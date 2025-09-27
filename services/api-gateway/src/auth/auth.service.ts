import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TelegramUser, JwtPayload, AuthResponse, UserProfile, UserRole } from '@priliv/shared';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async authenticateWithTelegram(telegramAuthDto: TelegramAuthDto): Promise<AuthResponse> {
    // Verify Telegram authentication
    const isValid = this.verifyTelegramAuth(telegramAuthDto);
    if (!isValid) {
      throw new UnauthorizedException('Invalid Telegram authentication');
    }

    // Find or create user
    let user = await this.findUserByTelegramId(telegramAuthDto.id);
    if (!user) {
      user = await this.createUserFromTelegram(telegramAuthDto);
    }

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: {
        id: user.id,
        telegramId: user.telegramId,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const user = await this.findUserById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const accessToken = this.jwtService.sign(
        {
          sub: user.id,
          telegramId: user.telegramId,
          role: user.role,
        },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '24h'),
        },
      );

      return { access_token: accessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: string): Promise<UserProfile> {
    const user = await this.findUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      telegramId: user.telegramId,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async logout(userId: string): Promise<void> {
    // In a real implementation, you would invalidate the token
    // by adding it to a blacklist or updating the user's session
    // For now, we'll just log the logout
    console.log(`User ${userId} logged out`);
  }

  private verifyTelegramAuth(telegramAuth: TelegramAuthDto): boolean {
    const { id, first_name, last_name, username, photo_url, auth_date, hash } = telegramAuth;
    
    // Create data string for verification
    const dataCheckString = [
      `id=${id}`,
      `first_name=${first_name}`,
      last_name ? `last_name=${last_name}` : '',
      username ? `username=${username}` : '',
      photo_url ? `photo_url=${photo_url}` : '',
      `auth_date=${auth_date}`,
    ]
      .filter(Boolean)
      .join('\n');

    // Create secret key
    const secretKey = crypto
      .createHash('sha256')
      .update(this.configService.get<string>('TELEGRAM_BOT_TOKEN'))
      .digest();

    // Create hash
    const hmac = crypto.createHmac('sha256', secretKey);
    hmac.update(dataCheckString);
    const calculatedHash = hmac.digest('hex');

    // Verify hash and check auth_date (should be within 24 hours)
    const isValidHash = calculatedHash === hash;
    const isValidTime = Date.now() / 1000 - auth_date < 86400; // 24 hours

    return isValidHash && isValidTime;
  }

  private async findUserByTelegramId(telegramId: number): Promise<any> {
    // In a real implementation, this would query the database
    // For now, return a mock user
    return {
      id: 'user-123',
      telegramId,
      firstName: 'John',
      lastName: 'Doe',
      username: 'johndoe',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private async findUserById(userId: string): Promise<any> {
    // In a real implementation, this would query the database
    return {
      id: userId,
      telegramId: 123456789,
      firstName: 'John',
      lastName: 'Doe',
      username: 'johndoe',
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private async createUserFromTelegram(telegramUser: TelegramUser): Promise<any> {
    // In a real implementation, this would create a new user in the database
    return {
      id: `user-${Date.now()}`,
      telegramId: telegramUser.id,
      firstName: telegramUser.first_name,
      lastName: telegramUser.last_name,
      username: telegramUser.username,
      role: UserRole.USER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private async generateTokens(user: any): Promise<{ access_token: string; refresh_token: string }> {
    const payload: JwtPayload = {
      sub: user.id,
      telegramId: user.telegramId,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d'),
      },
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }
}
