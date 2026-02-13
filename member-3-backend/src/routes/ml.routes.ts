import { Router } from 'express';
import mlService from '../services/ml.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// ML API routes can be accessed by authenticated users
router.use(authMiddleware);

// POST /api/ml/predict/pollution - Predict pollution levels
router.post('/predict/pollution', async (req, res, next) => {
  try {
    const result = await mlService.predictPollution(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/ml/predict/traffic - Predict traffic conditions
router.post('/predict/traffic', async (req, res, next) => {
  try {
    const result = await mlService.predictTraffic(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/ml/routes/find - Find optimal route
router.post('/routes/find', async (req, res, next) => {
  try {
    const result = await mlService.findRoute(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/ml/health - Check ML API health
router.get('/health', async (req, res, next) => {
  try {
    const result = await mlService.checkHealth();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
