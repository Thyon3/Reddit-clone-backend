import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
      };
    }
  }
}

// Authentication middleware
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      message: 'Access token required',
      error: 'No token provided'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, decoded) => {
    if (err) {
      return res.status(403).json({
        message: 'Invalid or expired token',
        error: err.message
      });
    }

    if (decoded && typeof decoded === 'object' && 'userId' in decoded) {
      req.user = { userId: decoded.userId as string };
      next();
    } else {
      return res.status(403).json({
        message: 'Invalid token payload',
        error: 'Token does not contain userId'
      });
    }
  });
};

// Optional authentication middleware (doesn't throw error if no token)
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, decoded) => {
    if (!err && decoded && typeof decoded === 'object' && 'userId' in decoded) {
      req.user = { userId: decoded.userId as string };
    }
    next();
  });
};
