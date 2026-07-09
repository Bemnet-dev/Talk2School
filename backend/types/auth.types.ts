// Type definitions for Talk2School authentication

export type UserRole = 'super_admin' | 'school_admin' | 'teacher' | 'parent' | 'student';

export interface UserMetadata {
    role: UserRole;
    schoolId?: string;
    classId?: string;
    sectionId?: string;
    studentId?: string;
    phoneNumber?: string;
    fullName?: string;
}

export interface SchoolRegistrationData {
    schoolName: string;
    email: string;
    phoneNumber: string;
    password: string;
    description?: string;
}

export interface TeacherRegistrationData {
    email: string;
    accessCode: string;
    schoolKey: string;
    classId: string;
    sectionId: string;
    password: string;
}

export interface ParentRegistrationData {
    email: string;
    accessCode: string;
    schoolKey: string;
    classId: string;
    sectionId: string;
    password: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface PasswordResetRequest {
    email: string;
}

export interface PasswordResetVerification {
    email: string;
    otp: string;
    newPassword: string;
}

export interface AuthResponse {
    success: boolean;
    message?: string;
    user?: any;
    session?: any;
    error?: string;
}
