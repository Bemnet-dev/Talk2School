import express from 'express';
import {
    getSchoolClasses,
    parentSignUp,
    parentLogin
} from '../../controllers/betterAuth/parentAuthController';

const router = express.Router();

// Get school classes for parent registration
router.get('/school/:schoolKey/classes', getSchoolClasses);

// Parent signup and login
router.post('/signup', parentSignUp);
router.post('/login', parentLogin);

export default router;
