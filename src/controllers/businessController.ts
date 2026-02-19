import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getBusinesses = async (req: Request, res: Response,  next: NextFunction) => {
  try {
    // 1. Cast query params to strings
    const category = req.query.category as string;
    const campusLocation = req.query.campusLocation as string;

    // 2. Use a partial type instead of 'any' for better safety
    const where: any = {};
    if (category) where.category = category;
    if (campusLocation) where.campusLocation = campusLocation;

    const businesses = await prisma.business.findMany({
      where,
      select: {
        id: true,
        name: true,
        category: true,
        campusLocation: true,
        activeSince: true,
        description: true,
        whatsappNumber: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(businesses);
  } catch (error) {
    next(error);
  }
};

export const getBusinessById = async (req: Request, res: Response,  next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const business = await prisma.business.findUnique({
      where: { id },
      include: {
        _count: {
          select: { views: true, clicks: true, shares: true },
        },
      },
    });

    if (!business) {
       res.status(404).json({ error: 'Business not found' });
       return
    }

    // Increment view count (background, not waiting)
    prisma.view.create({
      data: { businessId: id },
    }).catch(console.error);

    res.json(business);
  } catch (error) {
    next(error);
  }
};

export const createBusiness = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, category, whatsappNumber, campusLocation, description } = req.body;
    const userId = req.user!.id;

    // Check if user already has a business
    const existing = await prisma.business.findUnique({
      where: { userId },
    });
    if (existing) {
      res.status(409).json({ error: 'User already has a business profile' });
      return
    }

    const business = await prisma.business.create({
      data: {
        name,
        category,
        whatsappNumber,
        campusLocation,
        description,
        userId,
      },
    });

    res.status(201).json(business);
  } catch (error) {
    next(error);
  }
};

export const updateBusiness = async (req: AuthRequest, res: Response,  next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const userId = req.user!.id;

    const business = await prisma.business.findUnique({
      where: { id },
    });
    if (!business) {
       res.status(404).json({ error: 'Business not found' });
       return
    }
    if (business.userId !== userId) {
       res.status(403).json({ error: 'Forbidden' });
       return
    }

    const updated = await prisma.business.update({
      where: { id },
      data: req.body,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteBusiness = async (req: AuthRequest, res: Response,  next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const userId = req.user!.id;

    const business = await prisma.business.findUnique({
      where: { id },
    });
    if (!business) {
       res.status(404).json({ error: 'Business not found' });
       return
      }
    if (business.userId !== userId) {
       res.status(403).json({ error: 'Forbidden' });
    return
      }

    await prisma.business.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getMyBusiness = async (req: AuthRequest, res: Response,  next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const business = await prisma.business.findUnique({
      where: { userId },
      include: {
        _count: {
          select: { views: true, clicks: true, shares: true },
        },
      },
    });

    if (!business) {
       res.status(404).json({ error: 'No business profile found' });
      return
    }

    res.json(business);
  } catch (error) {
    next(error);
  }
};
