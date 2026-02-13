import { Request, Response, NextFunction } from 'express';
import kpiService from '../services/kpi.service';

export class KPIController {
  async getKPIs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await kpiService.getKPIs();
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTimeseries(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await kpiService.getTimeseries();
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAnomalies(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await kpiService.getAnomalies();
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default new KPIController();
