import express from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth } from '../auth';

const router = express.Router();

router.all('/api/auth/*splat', toNodeHandler(auth));
router.all('/api/auth', toNodeHandler(auth));

export default router;
