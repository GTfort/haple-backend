import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';

export const trackView = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { businessId } = req.body;
    await prisma.view.create({
      data: { businessId },
    });
    res.status(201).json({ message: 'View tracked' });
  } catch (error) {
    next(error);
  }
};

export const trackClick = async (req: Request, res: Response,  next: NextFunction) => {
  try {
    const { businessId } = req.body;
    await prisma.click.create({
      data: { businessId },
    });
    res.status(201).json({ message: 'Click tracked' });
  } catch (error) {
    next(error);
  }
};

export const trackShare = async (req: Request, res: Response,  next: NextFunction) => {
  try {
    const { businessId } = req.body;
    await prisma.share.create({
      data: { businessId },
    });
    res.status(201).json({ message: 'Share tracked' });
  } catch (error) {
    next(error);
  }
};
