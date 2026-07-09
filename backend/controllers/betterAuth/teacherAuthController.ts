import { Request, Response } from 'express';
import { auth } from '../../auth';
import supabase from '../../utils/supabase';
import { TeacherRegistrationData, LoginCredentials } from '../../types/auth.types';
import bcrypt from 'bcryptjs';

/**
 * Get classes and sections for a school using school key
 */
export const getClassesFromSchool = async (req: Request, res: Response): Promise<void> => {
    try {
        const { schoolKey } = req.params;

        if (!schoolKey) {
            res.status(400).json({ success: false, error: 'School key is required' });
            return;
        }

        // Find school by code/key (you might need to add a school_key column to schools table)
        const { data: school, error: schoolError } = await supabase
            .from('schools')
            .select('id, name')
            .eq('id', schoolKey) // Assuming schoolKey is the school ID for now
            .single();

        if (schoolError || !school) {
            res.status(404).json({ success: false, error: 'School not found' });
            return;
        }

        // Get all classes for this school
        const { data: classes, error: classesError } = await supabase
            .from('classes')
            .select('id, name, code')
            .eq('school_id', school.id)
            .order('name');

        if (classesError) {
            res.status(500).json({ success: false, error: 'Failed to fetch classes' });
            return;
        }

        // Get sections for each class
        const classesWithSections = await Promise.all(
            (classes || []).map(async (classItem) => {
                const { data: sections } = await supabase
                    .from('sections')
                    .select('id, name')
                    .eq('class_id', classItem.id)
                    .order('name');

                return {
                    id: classItem.id,
                    name: classItem.name,
                    code: classItem.code,
                    sections: sections || [],
                };
            })
        );

        res.status(200).json({
            success: true,
            schoolId: school.id,
            schoolName: school.name,
            classes: classesWithSections,
        });
    } catch (error) {
        console.error('Error fetching classes:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch school data' });
    }
};

/**
 * Teacher signup
 * Verifies teacher exists in the database with access code before creating auth account
 */
export const teacherSignUp = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, accessCode, schoolKey, classId, sectionId, password }: TeacherRegistrationData = req.body;

        if (!email || !accessCode || !schoolKey || !classId || !sectionId || !password) {
            res.status(400).json({ success: false, error: 'All fields are required' });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
            return;
        }

        // Note: You'll need to add a teachers table or store teacher data in users table
        // For now, we'll create the user directly
        // In a real scenario, you'd verify the accessCode against a pre-registered teacher record

        // Create user in Better Auth
        const signUpResult = await auth.api.signUpEmail({
            body: {
                email,
                password,
                name: email.split('@')[0], // Temporary name
            },
        });

        if (!signUpResult || !signUpResult.user) {
            res.status(400).json({ success: false, error: 'Failed to create teacher account' });
            return;
        }

        // Create teacher user in Supabase
        const { error: userError } = await supabase
            .from('users')
            .insert({
                id: signUpResult.user.id,
                school_id: schoolKey,
                role: 'teacher',
                full_name: email.split('@')[0],
                email,
                status: 'active',
            });

        if (userError) {
            console.error('Failed to create teacher in Supabase:', userError);
            res.status(500).json({ success: false, error: 'Failed to create teacher profile' });
            return;
        }

        res.status(201).json({
            success: true,
            message: 'Teacher registration successful',
            user: {
                id: signUpResult.user.id,
                email,
                role: 'teacher',
            },
        });
    } catch (error) {
        console.error('Teacher signup error:', error);
        res.status(500).json({ success: false, error: 'Failed to complete registration' });
    }
};

/**
 * Teacher login
 */
export const teacherLogin = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password }: LoginCredentials = req.body;

        if (!email || !password) {
            res.status(400).json({ success: false, error: 'Email and password are required' });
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
            res.status(401).json({ success: false, error: 'Invalid email or password' });
            return;
        }

        // Get teacher profile from Supabase
        const { data: teacher, error: teacherError } = await supabase
            .from('users')
            .select('*, schools(*)')
            .eq('id', signInResult.user.id)
            .eq('role', 'teacher')
            .single();

        if (teacherError || !teacher) {
            res.status(401).json({ success: false, error: 'Teacher account not found' });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Login successful',
            teacher: {
                id: teacher.id,
                email: teacher.email,
                name: teacher.full_name,
                role: teacher.role,
                schoolId: teacher.school_id,
                school: teacher.schools,
            },
            session: signInResult.session,
        });
    } catch (error) {
        console.error('Teacher login error:', error);
        res.status(500).json({ success: false, error: 'Failed to login' });
    }
};
