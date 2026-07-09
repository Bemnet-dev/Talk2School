import express from 'express';
import {
    requestPasswordReset,
    verifyResetOtp
} from '../../controllers/betterAuth/passwordResetController';

const router = express.Router();

// Password reset flow
router.post('/request-reset', requestPasswordReset);
router.post('/verify-otp', verifyResetOtp);

export default router;
