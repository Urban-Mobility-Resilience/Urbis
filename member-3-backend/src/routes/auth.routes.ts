import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { validate } from '../middleware/validator';
import { signupSchema, loginSchema, refreshTokenSchema, logoutSchema } from '../schemas/auth.schema';

const router = Router();

// POST /api/auth/signup - User registration
router.post('/signup', validate(signupSchema), authController.signup);

// POST /api/auth/login - User login
router.post('/login', validate(loginSchema), authController.login);

// POST /api/auth/refresh-token - Refresh access token
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);

// POST /api/auth/logout - User logout
router.post('/logout', validate(logoutSchema), authController.logout);

export default router;
