import { Router } from 'express';
import preferencesService from '../services/preferences.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// GET /api/preferences - Get user preferences
router.get('/', async (req, res, next) => {
  try {
    const result = await preferencesService.getPreferences(req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/preferences - Update preferences
router.put('/', async (req, res, next) => {
  try {
    const result = await preferencesService.updatePreferences(req.user!.sub, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
