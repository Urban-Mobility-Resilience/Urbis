import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import { SignupInput, LoginInput, RefreshTokenInput, LogoutInput } from '../schemas/auth.schema';

export class AuthController {
  async signup(
    req: Request<{}, {}, SignupInput>,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await authService.signup(req.body);
      res.status(201).json({
        message: 'User registered successfully',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(
    req: Request<{}, {}, LoginInput>,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await authService.login(req.body);
      res.status(200).json({
        message: 'Login successful',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(
    req: Request<{}, {}, RefreshTokenInput>,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await authService.refreshToken(req.body.refreshToken);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async logout(
    req: Request<{}, {}, LogoutInput>,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await authService.logout(req.body.refreshToken);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
