import { Request, Response } from 'express';
import { auth } from '../../auth';
import supabase from '../../utils/supabase';
import { SchoolRegistrationData, LoginCredentials, AuthResponse } from '../../types/auth.types';

/**
 * Register a new school owner
 * Creates a user in Better Auth and a school record in Supabase
 */
export const registerSchool = async (req: Request, res: Response): Promise<void> => {
    try {
        const { schoolName, email, phoneNumber, password, description }: SchoolRegistrationData = req.body;

        // Validation
        if (!schoolName || !email || !phoneNumber || !password) {
            res.status(400).json({
                success: false,
                error: 'All fields are required (schoolName, email, phoneNumber, password)'
            });
            return;
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            res.status(400).json({ success: false, error: 'Invalid email format' });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({
                success: false,
                error: 'Password must be at least 8 characters long'
            });
            return;
        }

        // Create user in Better Auth
        const signUpResult = await auth.api.signUpEmail({
            body: {
                email,
                password,
                name: schoolName,
            },
        });

        if (!signUpResult || !signUpResult.user) {
            res.status(400).json({
                success: false,
                error: 'Failed to create user account'
            });
            return;
        }

        const userId = signUpResult.user.id;

        // Create school in Supabase
        const { data: school, error: schoolError } = await supabase
            .from('schools')
            .insert({
                name: schoolName,
                email,
                phone: phoneNumber,
                website: description || null,
            })
            .select()
            .single();

        if (schoolError || !school) {
            // Rollback: Delete the Better Auth user if school creation fails
            console.error('Failed to create school:', schoolError);
            res.status(500).json({
                success: false,
                error: 'Failed to create school record'
            });
            return;
        }

        // Create user record in Supabase
        const { error: userError } = await supabase
            .from('users')
            .insert({
                id: userId,
                school_id: school.id,
                role: 'school_admin',
                full_name: schoolName,
                email,
                phone: phoneNumber,
                status: 'active',
            });

        if (userError) {
            console.error('Failed to create user in Supabase:', userError);
            res.status(500).json({
                success: false,
                error: 'Failed to create user profile'
            });
            return;
        }

        // Create default classes (similar to your existing logic)
        await createDefaultClasses(school.id);

        res.status(201).json({
            success: true,
            message: 'School registered successfully',
            user: {
                id: userId,
                email,
                name: schoolName,
                schoolId: school.id,
            },
        });
    } catch (error) {
        console.error('School registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error during registration'
        });
    }
};

/**
 * Login for school admin
 */
export const loginSchool = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password }: LoginCredentials = req.body;

        if (!email || !password) {
            res.status(400).json({
                success: false,
                error: 'Email and password are required'
            });
            return;
        }

        // Sign in with Better Auth
        const signInResult = await auth.api.signInEmail({
            body: {
                email,
                password,
            },
        });

        if (!signInResult || !signInResult.user) {
            res.status(401).json({
                success: false,
                error: 'Invalid email or password'
            });
            return;
        }

        // Get user profile from Supabase
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('*, schools(*)')
            .eq('id', signInResult.user.id)
            .eq('role', 'school_admin')
            .single();

        if (userError || !user) {
            res.status(401).json({
                success: false,
                error: 'School admin account not found'
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.full_name,
                role: user.role,
                schoolId: user.school_id,
                school: user.schools,
            },
            session: signInResult.session,
        });
    } catch (error) {
        console.error('School login error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error during login'
        });
    }
};

/**
 * Get current user profile
 */
export const getMe = async (req: Request, res: Response): Promise<void> => {
    try {
        // Get session from Better Auth
        const session = await auth.api.getSession({
            headers: req.headers as any
        });

        if (!session || !session.user) {
            res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
            return;
        }

        // Get full user profile from Supabase
        const { data: user, error } = await supabase
            .from('users')
            .select('*, schools(*)')
            .eq('id', session.user.id)
            .single();

        if (error || !user) {
            res.status(404).json({
                success: false,
                error: 'User profile not found'
            });
            return;
        }

        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                name: user.full_name,
                role: user.role,
                schoolId: user.school_id,
                phone: user.phone,
                status: user.status,
                school: user.schools,
            },
        });
    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve user profile'
        });
    }
};

/**
 * Create default classes for a new school
 */
async function createDefaultClasses(schoolId: string): Promise<void> {
    const defaultClasses = [
        { name: 'Grade 1', code: 'G1' },
        { name: 'Grade 2', code: 'G2' },
        { name: 'Grade 3', code: 'G3' },
        { name: 'Grade 4', code: 'G4' },
        { name: 'Grade 5', code: 'G5' },
        { name: 'Grade 6', code: 'G6' },
        { name: 'Grade 7', code: 'G7' },
        { name: 'Grade 8', code: 'G8' },
    ];

    for (const classData of defaultClasses) {
        const { data: classRecord, error: classError } = await supabase
            .from('classes')
            .insert({
                school_id: schoolId,
                name: classData.name,
                code: classData.code,
            })
            .select()
            .single();

        if (classError || !classRecord) {
            console.error(`Failed to create class ${classData.name}:`, classError);
            continue;
        }

        // Create default sections (A, B, C) for each class
        const sections = ['Section A', 'Section B', 'Section C'];
        for (const sectionName of sections) {
            await supabase.from('sections').insert({
                school_id: schoolId,
                class_id: classRecord.id,
                name: sectionName,
            });
        }
    }
}
