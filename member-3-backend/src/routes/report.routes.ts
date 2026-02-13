import { Router } from 'express';
import reportService from '../services/report.service';
import { authMiddleware, requireAdmin } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/reports - Get all reports (paginated)
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await reportService.getReports(page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/reports/:id - Get specific report
router.get('/:id', async (req, res, next) => {
  try {
    const result = await reportService.getReportById(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/reports - Create new report (admin only)
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const result = await reportService.createReport({
      ...req.body,
      generatedBy: req.user?.sub,
    });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/reports/:id - Delete report (admin only)
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await reportService.deleteReport(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
