import express from 'express';
import { registerSchool, loginSchool, getMe } from '../../controllers/betterAuth/schoolAuthController';

const router = express.Router();

// School admin registration and login
router.post('/register', registerSchool);
router.post('/login', loginSchool);
router.get('/me', getMe);

export default router;
