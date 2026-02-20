import { Router } from 'express';
import {
  getBusinesses,
  getBusinessById,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  getMyBusiness,
} from '../controllers/businessController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { createBusinessSchema, updateBusinessSchema } from '../validations/businessValidation';

const router = Router();

// Protected routes
router.get('/me', authenticate, getMyBusiness);

// Public routes
router.get('/', getBusinesses);
router.get('/:id', getBusinessById);

// More protected routes
router.post('/', authenticate, validate(createBusinessSchema), createBusiness);
router.put('/:id', authenticate, validate(updateBusinessSchema), updateBusiness);
router.delete('/:id', authenticate, deleteBusiness);

export default router;
