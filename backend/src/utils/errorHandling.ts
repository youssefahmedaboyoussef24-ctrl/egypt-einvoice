import { Response } from 'express';
import logger from '../config/logger';

interface ErrorResponse {
  status: number;
  message: string;
  details?: unknown;
}

export function handleApiError(error: unknown, defaultMessage = 'An unexpected error occurred'): ErrorResponse {
  let response: ErrorResponse = {
    status: 500,
    message: defaultMessage
  };

  if (error instanceof Error) {
    response.message = error.message;
    response.details = error.stack;
  } else if (typeof error === 'object' && error !== null) {
    const err = error as any;
    if (err.response) {
      response.status = err.response.status || 500;
      if (err.response.data?.error) {
        response.message = err.response.data.error;
      } else if (err.response.data?.message) {
        response.message = err.response.data.message;
      }
      response.details = err.response.data;
    } else if (err.message) {
      response.message = err.message;
    }
  }

  // Log the error with full context
  logger.error(response.message, {
    status: response.status,
    details: response.details,
    originalError: error
  });

  return response;
}

export function sendErrorResponse(res: Response, error: unknown, defaultMessage = 'An unexpected error occurred'): void {
  const errorResponse = handleApiError(error, defaultMessage);
  res.status(errorResponse.status).json({
    success: false,
    message: errorResponse.message,
    ...(process.env.NODE_ENV === 'development' && { details: errorResponse.details })
  });
}

export function validateRequiredFields<T extends Record<string, unknown>>(
  data: T,
  requiredFields: Array<keyof T>
): string[] {
  const missingFields: string[] = [];

  for (const field of requiredFields) {
    const value = data[field];
    if (value === undefined || value === null || value === '') {
      missingFields.push(String(field));
    }
  }

  return missingFields;
}

export function isAxiosError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}

export class BusinessError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number = 400
  ) {
    super(message);
    this.name = 'BusinessError';
  }
}

export class ValidationError extends BusinessError {
  constructor(
    message: string,
    public readonly fields?: string[]
  ) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

export class AuthorizationError extends BusinessError {
  constructor(message = 'غير مصرح بالوصول') {
    super(message, 'UNAUTHORIZED', 401);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends BusinessError {
  constructor(resource: string) {
    super(`${resource} غير موجود`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}