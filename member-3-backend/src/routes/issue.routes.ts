import { Router } from 'express';
import issueService from '../services/issue.service';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authMiddleware);

// GET /api/issues - Get user's issue reports
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await issueService.getIssues(req.user!.sub, page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// POST /api/issues - Create new issue report (with photos)
router.post('/', upload.array('photos', 5), async (req, res, next) => {
  try {
    let photoUrls: string[] = [];

    if (req.files && Array.isArray(req.files)) {
      photoUrls = await issueService.uploadPhotos(req.files);
    }

    const result = await issueService.createIssue(req.user!.sub, {
      ...req.body,
      latitude: parseFloat(req.body.latitude),
      longitude: parseFloat(req.body.longitude),
      photos: photoUrls,
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/issues/:id - Get issue details
router.get('/:id', async (req, res, next) => {
  try {
    const result = await issueService.getIssueById(req.params.id, req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/issues/:id - Update issue
router.put('/:id', async (req, res, next) => {
  try {
    const result = await issueService.updateIssue(req.params.id, req.user!.sub, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/issues/:id - Delete issue
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await issueService.deleteIssue(req.params.id, req.user!.sub);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
