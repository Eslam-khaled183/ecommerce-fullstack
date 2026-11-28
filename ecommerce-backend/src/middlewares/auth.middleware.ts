import {Request, Response, NextFunction} from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?:{
    userId: string,
    role: string
  }
}

export const authenticate = (req:AuthRequest, res:Response, next:NextFunction) => {
  try{
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization header is missing or invalid.' });
    }
    const token  = authHeader.split(' ')[1];;
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded as {userId: string, role: string};
    next();
  }
  catch(err){
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}