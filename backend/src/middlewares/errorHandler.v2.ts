import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import logger from '../config/logger';

/**
 * Global Error Handler Middleware
 * معالج الأخطاء العام
 */
export const errorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error details
  logger.error('Error occurred:', {
    name: error.name,
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userId: (req as any).user?.id,
  });

  // Handle AppError instances
  if (error instanceof AppError) {
    return res.status(error.statusCode).json(error.toJSON());
  }

  // Handle Prisma errors
  if (error.name === 'PrismaClientKnownRequestError') {
    return handlePrismaError(error, res);
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return res.status(401).json({
      name: 'AuthenticationError',
      message: 'Invalid or expired token',
      code: 'TOKEN_ERROR',
      statusCode: 401,
    });
  }

  // Handle validation errors
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      name: 'ValidationError',
      message: error.message,
      code: 'VALIDATION_ERROR',
      statusCode: 400,
    });
  }

  // Handle unexpected errors
  logger.error('Unexpected error:', error);
  
  return res.status(500).json({
    name: 'InternalServerError',
    message: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred' 
      : error.message,
    code: 'INTERNAL_ERROR',
    statusCode: 500,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};

/**
 * Handle Prisma-specific errors
 * معالجة أخطاء Prisma المحددة
 */
function handlePrismaError(error: any, res: Response) {
  const statusCode = 400;
  let message = 'Database operation failed';
  let code = 'DATABASE_ERROR';

  switch (error.code) {
    case 'P2002':
      message = 'A record with this value already exists';
      code = 'DUPLICATE_ENTRY';
      break;
    case 'P2003':
      message = 'Foreign key constraint failed';
      code = 'FOREIGN_KEY_ERROR';
      break;
    case 'P2025':
      message = 'Record not found';
      code = 'NOT_FOUND';
      break;
    default:
      message = error.message;
  }

  return res.status(statusCode).json({
    name: 'DatabaseError',
    message,
    code,
    statusCode,
    details: process.env.NODE_ENV === 'development' ? { 
      prismaCode: error.code,
      meta: error.meta 
    } : undefined
  });
}

/**
 * Not Found Handler
 * معالج عدم العثور على المسار
 */
export const notFound = (req: Request, res: Response) => {
  const message = `Route ${req.method} ${req.url} not found`;
  
  logger.warn('Route not found:', {
    method: req.method,
    url: req.url,
    ip: req.ip,
  });

  res.status(404).json({
    name: 'NotFoundError',
    message,
    code: 'ROUTE_NOT_FOUND',
    statusCode: 404,
  });
};

/**
 * Async Error Wrapper
 * غلاف لمعالجة الأخطاء في الدوال غير المتزامنة
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Validation Error Formatter
 * تنسيق أخطاء التحقق من الصحة
 */
export const formatValidationErrors = (errors: any[]) => {
  return errors.map(error => ({
    field: error.path || error.param,
    message: error.msg || error.message,
    value: error.value,
  }));
};
