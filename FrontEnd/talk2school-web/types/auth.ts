// Authentication Types

export type UserRole = 'super_admin' | 'school_admin' | 'teacher' | 'parent' | 'student';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    schoolId?: string;
    phone?: string;
    avatar?: string;
    status?: 'active' | 'inactive';
}

export interface School {
    id: string;
    name: string;
    email: string;
    phone: string;
    website?: string;
    created_at: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface SchoolRegistrationData {
    schoolName: string;
    email: string;
    phoneNumber: string;
    password: string;
    description?: string;
}

export interface AuthResponse {
    success: boolean;
    message?: string;
    user?: User;
    session?: {
        token: string;
        expiresAt: string;
    };
    error?: string;
}

export interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (data: SchoolRegistrationData) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}
