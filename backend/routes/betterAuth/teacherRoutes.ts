import express from 'express';
import {
    getClassesFromSchool,
    teacherSignUp,
    teacherLogin
} from '../../controllers/betterAuth/teacherAuthController';

const router = express.Router();

// Get school classes for teacher registration
router.get('/school/:schoolKey/classes', getClassesFromSchool);

// Teacher signup and login
router.post('/signup', teacherSignUp);
router.post('/login', teacherLogin);

export default router;
