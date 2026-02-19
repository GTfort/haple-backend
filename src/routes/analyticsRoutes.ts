import { Router } from 'express';
import { trackView, trackClick, trackShare } from '../controllers/analyticsController';
import { validate } from '../middleware/validation';
import { trackEventSchema } from '../validations/analyticsValidation';

const router = Router();

router.post('/view', validate(trackEventSchema), trackView);
router.post('/click', validate(trackEventSchema), trackClick);
router.post('/share', validate(trackEventSchema), trackShare);

export default router;
