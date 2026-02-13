import { Router } from 'express';
import locationService from '../services/location.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// GET /api/locations - Get all saved locations
router.get('/', async (req, res, next) => {
  try {
    const result = await locationService.getSavedLocations(req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/locations - Save new location
router.post('/', async (req, res, next) => {
  try {
    const result = await locationService.saveLocation(req.user!.sub, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/locations/:id - Update location
router.put('/:id', async (req, res, next) => {
  try {
    const result = await locationService.updateLocation(req.params.id, req.user!.sub, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/locations/:id - Delete location
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await locationService.deleteLocation(req.params.id, req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/locations/home - Get home location
router.get('/home', async (req, res, next) => {
  try {
    const result = await locationService.getHomeLocation(req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/locations/home - Set home location
router.put('/home', async (req, res, next) => {
  try {
    const result = await locationService.setHomeLocation(req.user!.sub, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/locations/work - Get work location
router.get('/work', async (req, res, next) => {
  try {
    const result = await locationService.getWorkLocation(req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/locations/work - Set work location
router.put('/work', async (req, res, next) => {
  try {
    const result = await locationService.setWorkLocation(req.user!.sub, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
