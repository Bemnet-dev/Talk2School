import { Request, Response, NextFunction } from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth } from '../auth';

// Create the Better Auth handler
const handler = toNodeHandler(auth);

// Export a middleware that wraps the handler
export const betterAuthHandler = (req: Request, res: Response, next: NextFunction) => {
    return handler(req, res, next);
};
