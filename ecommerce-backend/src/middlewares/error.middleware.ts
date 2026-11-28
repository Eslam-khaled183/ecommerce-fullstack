import { Request, Response, NextFunction } from 'express';

export const createError = (status: number, message: string) => {
  const error:any = new Error(message);
  error.status = status;
  return error;
}

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const status = err.status || 500;
  const message = err.message || 'Something went wrong!';

  console.error(`[Error] ${req.method} ${req.url} >> ${message}`);

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
}