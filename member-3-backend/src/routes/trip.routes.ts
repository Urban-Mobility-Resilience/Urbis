import { Router } from 'express';
import tripService from '../services/trip.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// GET /api/trips - Get trip history (paginated)
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await tripService.getTrips(req.user!.sub, page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/trips - Save completed trip
router.post('/', async (req, res, next) => {
  try {
    const result = await tripService.saveTrip(req.user!.sub, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/trips/stats - Get trip statistics
router.get('/stats', async (req, res, next) => {
  try {
    const result = await tripService.getTripStats(req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/trips/:id - Get trip details
router.get('/:id', async (req, res, next) => {
  try {
    const result = await tripService.getTripById(req.params.id, req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
