import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin-auth-storage');
    if (token) {
      try {
        const authData = JSON.parse(token);
        if (authData.state?.token) {
          config.headers.Authorization = `Bearer ${authData.state.token}`;
        }
      } catch (error) {
        console.error('Error parsing auth token:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('admin-auth-storage');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const adminApi = {
  // Dashboard
  getDashboardStats: () => apiClient.get('/admin/dashboard/stats'),
  
  // Users
  getUsers: (params?: any) => apiClient.get('/admin/users', { params }),
  getUser: (id: string) => apiClient.get(`/admin/users/${id}`),
  updateUser: (id: string, data: any) => apiClient.patch(`/admin/users/${id}`, data),
  deleteUser: (id: string) => apiClient.delete(`/admin/users/${id}`),
  
  // Campaigns
  getCampaigns: (params?: any) => apiClient.get('/admin/campaigns', { params }),
  getCampaign: (id: string) => apiClient.get(`/admin/campaigns/${id}`),
  updateCampaign: (id: string, data: any) => apiClient.patch(`/admin/campaigns/${id}`, data),
  deleteCampaign: (id: string) => apiClient.delete(`/admin/campaigns/${id}`),
  
  // Sessions
  getSessions: (params?: any) => apiClient.get('/admin/sessions', { params }),
  getSession: (id: string) => apiClient.get(`/admin/sessions/${id}`),
  getSessionReplay: (id: string) => apiClient.get(`/admin/sessions/${id}/replay`),
  
  // Proxies
  getProxies: (params?: any) => apiClient.get('/admin/proxies', { params }),
  createProxy: (data: any) => apiClient.post('/admin/proxies', data),
  updateProxy: (id: string, data: any) => apiClient.patch(`/admin/proxies/${id}`, data),
  deleteProxy: (id: string) => apiClient.delete(`/admin/proxies/${id}`),
  testProxy: (id: string) => apiClient.post(`/admin/proxies/${id}/test`),
  
  // Profiles
  getProfiles: (params?: any) => apiClient.get('/admin/profiles', { params }),
  createProfile: (data: any) => apiClient.post('/admin/profiles', data),
  updateProfile: (id: string, data: any) => apiClient.patch(`/admin/profiles/${id}`, data),
  deleteProfile: (id: string) => apiClient.delete(`/admin/profiles/${id}`),
  
  // Billing
  getBillingStats: () => apiClient.get('/admin/billing/stats'),
  getInvoices: (params?: any) => apiClient.get('/admin/invoices', { params }),
  getSubscriptions: (params?: any) => apiClient.get('/admin/subscriptions', { params }),
  
  // System
  getSystemHealth: () => apiClient.get('/admin/system/health'),
  getLogs: (params?: any) => apiClient.get('/admin/system/logs', { params }),
};
