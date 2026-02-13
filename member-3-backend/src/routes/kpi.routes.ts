import { Router } from 'express';
import kpiController from '../controllers/kpi.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All KPI routes require authentication
router.use(authMiddleware);

// GET /api/kpis - Get KPIs
router.get('/', kpiController.getKPIs);

// GET /api/timeseries - Get timeseries data
router.get('/timeseries', kpiController.getTimeseries);

// GET /api/anomalies - Get anomalies
router.get('/anomalies', kpiController.getAnomalies);

export default router;
