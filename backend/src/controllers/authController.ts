import { z } from 'zod';
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import DatabaseManager from '../config/dbManager';
import env from '../config/env';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3),
  password: z.string().min(6),
  role: z.enum(['ADMIN', 'USER']).default('USER')
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

/**
 * User registration controller
 * تحكم تسجيل المستخدم الجديد
 */
export const register = async (req: Request, res: Response) => {
  try {
    // Validate request body
    const data = registerSchema.parse(req.body);
    
    const prisma = DatabaseManager.getInstance().getPrismaClient();

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { username: data.username }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        password: hashedPassword,
        role: data.role
      }
    });

    // Generate JWT token
    const jwtPayload = { id: user.id, email: user.email, role: user.role };
    const jwtSecret = String(env.JWT_SECRET);
    const jwtOptions: jwt.SignOptions = {};
    if (env.JWT_EXPIRES_IN) {
  jwtOptions.expiresIn = (!isNaN(Number(env.JWT_EXPIRES_IN)) ? Number(env.JWT_EXPIRES_IN) : env.JWT_EXPIRES_IN) as any;
    }
    const token = jwt.sign(jwtPayload, jwtSecret, jwtOptions);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        token
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors
      });
    }
    return res.status(500).json({ success: false, message: 'Unknown error' });
  }
};

/**
 * User login controller
 * تحكم تسجيل دخول المستخدم
 */
export const login = async (req: Request, res: Response) => {
  try {
    // Validate request body
    const data = loginSchema.parse(req.body);
    
    const prisma = DatabaseManager.getInstance().getPrismaClient();

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials or inactive account'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const jwtPayload = { id: user.id, email: user.email, role: user.role };
    const jwtSecret = String(env.JWT_SECRET);
    const jwtOptions: jwt.SignOptions = {};
    if (env.JWT_EXPIRES_IN) {
  jwtOptions.expiresIn = (!isNaN(Number(env.JWT_EXPIRES_IN)) ? Number(env.JWT_EXPIRES_IN) : env.JWT_EXPIRES_IN) as any;
    }
    const token = jwt.sign(jwtPayload, jwtSecret, jwtOptions);

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        companyId: user.companyId,
        token
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors
      });
    }
    return res.status(500).json({ success: false, message: 'Unknown error' });
  }
  return;
};