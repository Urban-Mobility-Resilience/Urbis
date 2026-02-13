import { Router } from 'express';
import telemetryService from '../services/telemetry.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Telemetry can be logged without auth (for anonymous users)
// But if authenticated, attach userId

// POST /api/telemetry - Log multiple events (batch)
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user?.sub;
    const result = await telemetryService.logEvents(userId, req.body.events);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/telemetry/event - Log single event
router.post('/event', async (req, res, next) => {
  try {
    const userId = req.user?.sub;
    const result = await telemetryService.logEvent(
      userId,
      req.body.eventName,
      req.body.eventData,
      req.body.deviceInfo
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
