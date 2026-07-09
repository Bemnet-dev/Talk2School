'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '@/lib/api';
import type { User, LoginCredentials, SchoolRegistrationData, AuthContextType } from '@/types/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    // Load user on mount
    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = useCallback(async () => {
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) {
                setIsLoading(false);
                return;
            }

            const response = await authApi.getMe();
            if (response.success && response.user) {
                setUser(response.user);
            } else {
                localStorage.removeItem('auth_token');
            }
        } catch (error) {
            console.error('Failed to load user:', error);
            localStorage.removeItem('auth_token');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const login = async (credentials: LoginCredentials) => {
        try {
            setIsLoading(true);
            const response = await authApi.loginSchool(credentials);

            if (response.success && response.user) {
                setUser(response.user);
                toast.success('Login successful!');
                router.push('/dashboard');
            } else {
                throw new Error(response.error || 'Login failed');
            }
        } catch (error: any) {
            const message = error.response?.data?.error || error.message || 'Login failed';
            toast.error(message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (data: SchoolRegistrationData) => {
        try {
            setIsLoading(true);
            const response = await authApi.registerSchool(data);

            if (response.success) {
                toast.success('Registration successful! Please login.');
                router.push('/login');
            } else {
                throw new Error(response.error || 'Registration failed');
            }
        } catch (error: any) {
            const message = error.response?.data?.error || error.message || 'Registration failed';
            toast.error(message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            await authApi.logout();
            setUser(null);
            toast.success('Logged out successfully');
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
            toast.error('Failed to logout');
        }
    };

    const refreshUser = useCallback(async () => {
        await loadUser();
    }, [loadUser]);

    const value: AuthContextType = {
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
