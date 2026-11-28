import { NextFunction, Response } from "express";
import { AuthRequest } from './auth.middleware.js';

export const requireAdmin = (req:AuthRequest, res:Response, next:NextFunction) => {
  if (req.user?.role !== 'ADMIN' || !req.user) {
    return res.status(403).json({ message: 'Access denied. Only admin users are alloweddd.' });
  }
  next();
};