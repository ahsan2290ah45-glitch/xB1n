import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { User, Blog, AuthResponse, LoginData, RegisterData, CreateBlogData, PaymentIntent } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: '/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth methods
  async register(data: RegisterData): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/register', data);
    return response.data;
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login', data);
    return response.data;
  }

  async getCurrentUser(): Promise<{ user: User }> {
    const response: AxiosResponse<{ user: User }> = await this.api.get('/auth/me');
    return response.data;
  }

  // Blog methods
  async getBlogs(): Promise<{ blogs: Blog[] }> {
    const response: AxiosResponse<{ blogs: Blog[] }> = await this.api.get('/blogs');
    return response.data;
  }

  async getBlog(id: number): Promise<{ blog: Blog }> {
    const response: AxiosResponse<{ blog: Blog }> = await this.api.get(`/blogs/${id}`);
    return response.data;
  }

  async createBlog(data: CreateBlogData): Promise<{ blog: Blog }> {
    const response: AxiosResponse<{ blog: Blog }> = await this.api.post('/blogs', data);
    return response.data;
  }

  async getPremiumBlog(id: number): Promise<{ blog: Blog }> {
    const response: AxiosResponse<{ blog: Blog }> = await this.api.get(`/blogs/premium/${id}`);
    return response.data;
  }

  // Payment methods
  async createPaymentIntent(): Promise<PaymentIntent> {
    const response: AxiosResponse<PaymentIntent> = await this.api.post('/payments/create-payment-intent');
    return response.data;
  }

  async confirmPayment(paymentIntentId: string): Promise<{ user: User; message: string }> {
    const response = await this.api.post('/payments/confirm-payment', { paymentIntentId });
    return response.data;
  }

  async mockPayment(): Promise<{ user: User; message: string; transaction: any }> {
    const response = await this.api.post('/payments/mock-payment');
    return response.data;
  }
}

export const apiService = new ApiService();
