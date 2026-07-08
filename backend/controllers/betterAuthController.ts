import type { Request, Response } from 'express';
import { auth } from '../auth';

export const getBetterAuthSession = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    return res.json({ session });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Failed to fetch session' });
  }
};
