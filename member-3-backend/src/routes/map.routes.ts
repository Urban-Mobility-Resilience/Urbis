import { Router } from 'express';
import mapService from '../services/map.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Authentication required
router.use(authMiddleware);

// GET /api/map - Get map data points
router.get('/', async (req, res, next) => {
  try {
    const result = await mapService.getMapData();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
