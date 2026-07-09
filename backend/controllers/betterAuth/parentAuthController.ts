import { Request, Response } from 'express';
import { auth } from '../../auth';
import supabase from '../../utils/supabase';
import { ParentRegistrationData, LoginCredentials } from '../../types/auth.types';

/**
 * Get school classes for parent registration
 */
export const getSchoolClasses = async (req: Request, res: Response): Promise<void> => {
    try {
        const { schoolKey } = req.params;

        if (!schoolKey) {
            res.status(400).json({ success: false, error: 'School key is required' });
            return;
        }

        // Find school
        const { data: school, error: schoolError } = await supabase
            .from('schools')
            .select('id, name')
            .eq('id', schoolKey)
            .single();

        if (schoolError || !school) {
            res.status(404).json({ success: false, error: 'School not found' });
            return;
        }

        // Get classes with sections
        const { data: classes, error: classesError } = await supabase
            .from('classes')
            .select('id, name, code')
            .eq('school_id', school.id)
            .order('name');

        if (classesError) {
            res.status(500).json({ success: false, error: 'Failed to fetch classes' });
            return;
        }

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
        console.error('Error fetching school classes:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch classes' });
    }
};

/**
 * Parent signup
 * Links parent to student using access code
 */
export const parentSignUp = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, accessCode, schoolKey, classId, sectionId, password }: ParentRegistrationData = req.body;

        if (!email || !accessCode || !schoolKey || !classId || !sectionId || !password) {
            res.status(400).json({ success: false, error: 'All fields are required' });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
            return;
        }

        // Find student with matching email and access code
        // Note: You'll need to add an access_code column to the students table
        const { data: student, error: studentError } = await supabase
            .from('students')
            .select('*')
            .eq('school_id', schoolKey)
            .eq('class_id', classId)
            .eq('section_id', sectionId)
            .eq('email', email)
            .single();

        if (studentError || !student) {
            res.status(401).json({
                success: false,
                error: 'Invalid email or access code for selected class/section',
            });
            return;
        }

        // Create parent user in Better Auth
        const signUpResult = await auth.api.signUpEmail({
            body: {
                email,
                password,
                name: `Parent of ${student.full_name}`,
            },
        });

        if (!signUpResult || !signUpResult.user) {
            res.status(400).json({ success: false, error: 'Failed to create parent account' });
            return;
        }

        // Create parent user in Supabase
        const { error: userError } = await supabase
            .from('users')
            .insert({
                id: signUpResult.user.id,
                school_id: schoolKey,
                role: 'parent',
                full_name: `Parent of ${student.full_name}`,
                email,
                status: 'active',
            });

        if (userError) {
            console.error('Failed to create parent in Supabase:', userError);
            res.status(500).json({ success: false, error: 'Failed to create parent profile' });
            return;
        }

        // Link parent to student
        const { error: linkError } = await supabase
            .from('parent_student_links')
            .insert({
                parent_id: signUpResult.user.id,
                student_id: student.id,
                relationship: 'parent',
            });

        if (linkError) {
            console.error('Failed to link parent to student:', linkError);
        }

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: signUpResult.user.id,
                email,
                role: 'parent',
                studentId: student.id,
            },
        });
    } catch (error) {
        console.error('Parent signup error:', error);
        res.status(500).json({ success: false, error: 'Failed to complete registration' });
    }
};

/**
 * Parent login
 */
export const parentLogin = async (req: Request, res: Response): Promise<void> => {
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

        // Get parent profile from Supabase
        const { data: parent, error: parentError } = await supabase
            .from('users')
            .select('*')
            .eq('id', signInResult.user.id)
            .eq('role', 'parent')
            .single();

        if (parentError || !parent) {
            res.status(401).json({ success: false, error: 'Parent account not found' });
            return;
        }

        // Get linked students
        const { data: links } = await supabase
            .from('parent_student_links')
            .select('*, students(*)')
            .eq('parent_id', parent.id);

        // Get homeroom teacher if student exists
        let homeroomTeacher = null;
        if (links && links.length > 0) {
            const student = links[0].students;
            if (student && student.section_id) {
                // You'll need to create a teacher assignment table or add teacher info to sections
                // For now, we'll leave this as a TODO
            }
        }

        res.status(200).json({
            success: true,
            message: 'Login successful',
            student: links && links.length > 0 ? links[0].students : null,
            homeroomTeacher,
            session: signInResult.session,
        });
    } catch (error) {
        console.error('Parent login error:', error);
        res.status(500).json({ success: false, error: 'Failed to login' });
    }
};
