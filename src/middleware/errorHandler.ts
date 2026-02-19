import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { config } from '../config/environment';

interface ErrorWithStatus extends Error {
  status?: number;
}

const errorHandler = (err: ErrorWithStatus, _req: Request, res: Response, _next: NextFunction) => {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        status = 409;
        message = 'Unique constraint violation';
        break;
      case 'P2025':
        status = 404;
        message = 'Record not found';
        break;
      default:
        status = 400;
        message = 'Database error';
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    status = 400;
    message = 'Invalid data provided';
  }

  // Log error in development
  if (config.env === 'development') {
    console.error(err);
  }

  res.status(status).json({
    error: message,
    ...(config.env === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
