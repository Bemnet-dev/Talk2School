import axios, { AxiosInstance, AxiosError } from 'axios';
import type { LoginCredentials, SchoolRegistrationData, AuthResponse } from '@/types/auth';

// Explicitly set API URL - fallback to localhost if env var not set
const API_URL = typeof window !== 'undefined'
    ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000')
    : 'http://localhost:5000';

console.log('API_URL:', API_URL); // Debug log

// Create axios instance with default config
const apiClient: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000, // 15 second timeout
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API endpoints
export const authApi = {
    // School endpoints
    registerSchool: async (data: SchoolRegistrationData): Promise<AuthResponse> => {
        try {
            console.log('Registering school:', data.email);
            console.log('API URL:', apiClient.defaults.baseURL);
            const response = await apiClient.post('/api/v2/school/register', data);
            console.log('Registration response:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('Registration error:', error);
            console.error('Error response:', error.response?.data);
            throw error;
        }
    },

    loginSchool: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await apiClient.post('/api/v2/school/login', credentials);
        if (response.data.session?.token) {
            localStorage.setItem('auth_token', response.data.session.token);
        }
        return response.data;
    },

    getMe: async (): Promise<AuthResponse> => {
        const response = await apiClient.get('/api/v2/school/me');
        return response.data;
    },

    logout: async (): Promise<void> => {
        localStorage.removeItem('auth_token');
        // Call Better Auth signout endpoint
        await apiClient.post('/api/auth/sign-out');
    },

    // Password reset
    requestPasswordReset: async (email: string): Promise<{ success: boolean; message: string }> => {
        const response = await apiClient.post('/api/v2/password/request-reset', { email });
        return response.data;
    },

    verifyResetOtp: async (email: string, otp: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
        const response = await apiClient.post('/api/v2/password/verify-otp', {
            email,
            otp,
            newPassword,
        });
        return response.data;
    },
};

export default apiClient;
