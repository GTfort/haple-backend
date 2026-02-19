import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';

export const register = async (req: Request, res: Response,  next: NextFunction) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
       res.status(409).json({ error: 'Email already registered' });
      return
    }

    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    const token = generateToken(user.id);
    res.status(201).json({ token, userId: user.id });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response,  next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
       res.status(401).json({ error: 'Invalid credentials' });
     return
      }

    const validPassword = await comparePassword(password, user.password);
    if (!validPassword) {
       res.status(401).json({ error: 'Invalid credentials' });
     return
      }

    const token = generateToken(user.id);
    res.json({ token, userId: user.id });
  } catch (error) {
    next(error);
  }
};
