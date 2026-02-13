import { Router } from 'express';
import settingsService from '../services/settings.service';
import { authMiddleware, requireAdmin } from '../middleware/auth';

const router = Router();

// All settings routes require admin access
router.use(authMiddleware, requireAdmin);

// GET /api/settings - Get all settings
router.get('/', async (req, res, next) => {
  try {
    const result = await settingsService.getSettings();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/settings/:key - Get specific setting
router.get('/:key', async (req, res, next) => {
  try {
    const result = await settingsService.getSetting(req.params.key);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings - Update multiple settings
router.put('/', async (req, res, next) => {
  try {
    const result = await settingsService.updateSettings(
      req.body.settings,
      req.user?.sub
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings/:key - Update specific setting
router.put('/:key', async (req, res, next) => {
  try {
    const result = await settingsService.updateSetting(
      req.params.key,
      req.body.value,
      req.user?.sub
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
