import { apiService } from './api';

export class AuthService {
  async login(telegramAuth: string) {
    return apiService.login(telegramAuth);
  }

  async logout() {
    return apiService.logout();
  }

  async getProfile() {
    return apiService.getProfile();
  }

  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('auth_token');
  }

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }
}

export const authService = new AuthService();
