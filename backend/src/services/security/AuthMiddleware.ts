import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '../../types/jwt';
import { APIConfig } from '../../types/integration';

export const authenticateRequest = (authConfig: APIConfig['auth']) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({
          status: 'error',
          message: 'لم يتم توفير رمز المصادقة',
        });
      }

      switch (authConfig.type) {
        case 'jwt':
          return handleJWTAuth(authHeader, authConfig.secret, req, res, next);
        case 'apiKey':
          return handleApiKeyAuth(authHeader, authConfig.secret, req, res, next);
        default:
          return res.status(500).json({
            status: 'error',
            message: 'نوع المصادقة غير مدعوم',
          });
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'خطأ في المصادقة';
      return res.status(401).json({
        status: 'error',
        message: 'خطأ في المصادقة',
        error: errorMsg
      });
    }
  };
};

const handleJWTAuth = (
  authHeader: string,
  secret: string,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'لم يتم توفير رمز JWT',
    });
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      companyId: decoded.companyId
    };
    next();
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'رمز JWT غير صالح';
    return res.status(401).json({
      status: 'error',
      message: 'رمز JWT غير صالح',
      error: errorMsg,
    });
  }
};

const handleApiKeyAuth = (
  authHeader: string,
  secret: string,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = authHeader.split(' ')[1];

  if (!apiKey) {
    return res.status(401).json({
      status: 'error',
      message: 'لم يتم توفير مفتاح API',
    });
  }

  if (apiKey !== secret) {
    return res.status(401).json({
      status: 'error',
      message: 'مفتاح API غير صالح',
    });
  }

  next();
};