import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const requirePremium = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.tier !== 'premium') {
    return res.status(403).json({ 
      error: 'Premium subscription required',
      message: 'This content is available for premium subscribers only. Please upgrade your account to access premium content.'
    });
  }

  next();
};
