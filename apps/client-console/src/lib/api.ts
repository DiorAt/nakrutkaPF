import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { ApiResponse } from '@priliv/shared';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearAuthToken();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private setAuthToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('auth_token', token);
  }

  private clearAuthToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('auth_token');
  }

  // Auth methods
  async login(telegramAuth: string): Promise<any> {
    const response = await this.api.post('/auth/telegram', JSON.parse(telegramAuth));
    const { access_token } = response.data.data;
    this.setAuthToken(access_token);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
    this.clearAuthToken();
  }

  async getProfile(): Promise<any> {
    const response = await this.api.get('/auth/me');
    return response.data.data;
  }

  // Dashboard methods
  async getDashboardStats(): Promise<any> {
    const response = await this.api.get('/dashboard/stats');
    return response.data.data;
  }

  async getRecentActivity(): Promise<any[]> {
    const response = await this.api.get('/dashboard/activity');
    return response.data.data;
  }

  // Campaign methods
  async getCampaigns(): Promise<any[]> {
    const response = await this.api.get('/campaigns');
    return response.data.data;
  }

  async getCampaign(id: string): Promise<any> {
    const response = await this.api.get(`/campaigns/${id}`);
    return response.data.data;
  }

  async createCampaign(campaign: any): Promise<any> {
    const response = await this.api.post('/campaigns', campaign);
    return response.data.data;
  }

  async updateCampaign(id: string, campaign: any): Promise<any> {
    const response = await this.api.put(`/campaigns/${id}`, campaign);
    return response.data.data;
  }

  async deleteCampaign(id: string): Promise<void> {
    await this.api.delete(`/campaigns/${id}`);
  }

  async startCampaign(id: string): Promise<any> {
    const response = await this.api.post(`/campaigns/${id}/start`);
    return response.data.data;
  }

  async pauseCampaign(id: string): Promise<any> {
    const response = await this.api.post(`/campaigns/${id}/pause`);
    return response.data.data;
  }

  async stopCampaign(id: string): Promise<any> {
    const response = await this.api.post(`/campaigns/${id}/stop`);
    return response.data.data;
  }

  async getCampaignStats(id: string): Promise<any> {
    const response = await this.api.get(`/campaigns/${id}/stats`);
    return response.data.data;
  }

  // Profile methods
  async getProfiles(): Promise<any[]> {
    const response = await this.api.get('/profiles');
    return response.data.data;
  }

  async getProfile(id: string): Promise<any> {
    const response = await this.api.get(`/profiles/${id}`);
    return response.data.data;
  }

  async createProfile(profile: any): Promise<any> {
    const response = await this.api.post('/profiles', profile);
    return response.data.data;
  }

  async updateProfile(id: string, profile: any): Promise<any> {
    const response = await this.api.put(`/profiles/${id}`, profile);
    return response.data.data;
  }

  async deleteProfile(id: string): Promise<void> {
    await this.api.delete(`/profiles/${id}`);
  }

  // Proxy methods
  async getProxyGroups(): Promise<any[]> {
    const response = await this.api.get('/proxies');
    return response.data.data;
  }

  async createProxyGroup(group: any): Promise<any> {
    const response = await this.api.post('/proxies', group);
    return response.data.data;
  }

  // Billing methods
  async getSubscription(): Promise<any> {
    const response = await this.api.get('/billing/subscription');
    return response.data.data;
  }

  async subscribe(planId: string): Promise<any> {
    const response = await this.api.post('/billing/subscribe', { planId });
    return response.data.data;
  }

  async getInvoices(): Promise<any[]> {
    const response = await this.api.get('/billing/invoices');
    return response.data.data;
  }
}

export const apiService = new ApiService();
