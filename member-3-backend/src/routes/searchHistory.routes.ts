import { Router } from 'express';
import searchHistoryService from '../services/searchHistory.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// GET /api/search-history - Get recent searches
router.get('/', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await searchHistoryService.getRecentSearches(req.user!.sub, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/search-history - Save search query
router.post('/', async (req, res, next) => {
  try {
    const result = await searchHistoryService.saveSearch(
      req.user!.sub,
      req.body.query,
      req.body.resultType,
      req.body.resultData
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/search-history - Clear all history
router.delete('/', async (req, res, next) => {
  try {
    const result = await searchHistoryService.clearHistory(req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/search-history/:id - Delete specific search
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await searchHistoryService.deleteSearch(req.params.id, req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
