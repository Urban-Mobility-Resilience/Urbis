import { Router } from 'express';
import userService from '../services/user.service';
import { authMiddleware, requireAdmin } from '../middleware/auth';

const router = Router();

// All user management routes require admin access
router.use(authMiddleware, requireAdmin);

// GET /api/users - Get all users (paginated)
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await userService.getUsers(page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id - Get specific user
router.get('/:id', async (req, res, next) => {
  try {
    const result = await userService.getUserById(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res, next) => {
  try {
    const result = await userService.updateUser(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await userService.deleteUser(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/users/:id/activate - Activate user
router.patch('/:id/activate', async (req, res, next) => {
  try {
    const result = await userService.activateUser(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/users/:id/deactivate - Deactivate user
router.patch('/:id/deactivate', async (req, res, next) => {
  try {
    const result = await userService.deactivateUser(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
