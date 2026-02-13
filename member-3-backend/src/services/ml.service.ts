import axios, { AxiosError } from 'axios';
import crypto from 'crypto';
import redisClient from '../config/redis';

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8000';

// Cache TTLs (in seconds)
const CACHE_TTL = {
  POLLUTION: 15 * 60, // 15 minutes
  TRAFFIC: 5 * 60, // 5 minutes
  ROUTE: 10 * 60, // 10 minutes
};

export interface PollutionInput {
  temperature_c: number;
  humidity_percent: number;
  wind_speed_kmh: number;
  precipitation_mm: number;
  traffic_volume_vph: number;
  congestion_level: number;
  num_vehicles: number;
  avg_speed_kmh: number;
  road_surface_temp_c: number;
}

export interface PollutionPrediction {
  predicted_pm25_ugm3: number;
  predicted_pm10_ugm3: number;
  predicted_no2_ugm3: number;
  predicted_co_mgm3: number;
  predicted_o3_ugm3: number;
  predicted_so2_ugm3: number;
  aqi_category: string;
  message: string;
}

export interface TrafficInput {
  hour_of_day: number;
  day_of_week: number;
  temperature_c: number;
  precipitation_mm: number;
  wind_speed_kmh: number;
  visibility_km: number;
  road_capacity: number;
  num_lanes: number;
  speed_limit_kmh: number;
  is_peak_hour: number;
}

export interface TrafficPrediction {
  predicted_traffic_volume: number;
  predicted_congestion_level: number;
  predicted_avg_speed: number;
  congestion_category: string;
  message: string;
}

export interface RouteRequest {
  start_lat: number;
  start_lng: number;
  end_lat: number;
  end_lng: number;
  mode: 'driving' | 'walking' | 'cycling';
  avoid_pollution?: boolean;
  weather_conditions?: {
    temperature_c: number;
    humidity_percent: number;
    wind_speed_kmh: number;
    precipitation_mm: number;
  };
}

export interface RouteResponse {
  distance_km: number;
  duration_minutes: number;
  avg_pollution_ugm3: number;
  route_geometry: any;
  alternatives?: any[];
  message: string;
}

class MLService {
  /**
   * Generate cache key from input data
   */
  private generateCacheKey(type: string, input: any): string {
    const hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(input))
      .digest('hex')
      .substring(0, 16);
    return `ml:${type}:${hash}`;
  }

  /**
   * Get cached data from Redis
   */
  private async getFromCache<T>(key: string): Promise<T | null> {
    try {
      const cached = await redisClient.get(key);
      if (cached) {
        return JSON.parse(cached) as T;
      }
      return null;
    } catch (error) {
      console.error('Redis get error:', error);
      return null; // Graceful degradation
    }
  }

  /**
   * Set data in Redis cache
   */
  private async setInCache(key: string, data: any, ttl: number): Promise<void> {
    try {
      await redisClient.setEx(key, ttl, JSON.stringify(data));
    } catch (error) {
      console.error('Redis set error:', error);
      // Don't throw - caching is optional
    }
  }

  /**
   * Predict pollution levels
   */
  async predictPollution(input: PollutionInput): Promise<PollutionPrediction> {
    const cacheKey = this.generateCacheKey('pollution', input);

    // Check cache first
    const cached = await this.getFromCache<PollutionPrediction>(cacheKey);
    if (cached) {
      console.log('Pollution prediction served from cache');
      return cached;
    }

    try {
      // Call ML API
      const response = await axios.post<PollutionPrediction>(
        `${ML_API_URL}/api/predict/pollution`,
        input,
        { timeout: 5000 }
      );

      // Cache the result
      await this.setInCache(cacheKey, response.data, CACHE_TTL.POLLUTION);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        throw new Error(
          `ML API Error: ${axiosError.response?.status || 'Unknown'} - ${
            axiosError.message
          }`
        );
      }
      throw error;
    }
  }

  /**
   * Predict traffic conditions
   */
  async predictTraffic(input: TrafficInput): Promise<TrafficPrediction> {
    const cacheKey = this.generateCacheKey('traffic', input);

    // Check cache first
    const cached = await this.getFromCache<TrafficPrediction>(cacheKey);
    if (cached) {
      console.log('Traffic prediction served from cache');
      return cached;
    }

    try {
      // Call ML API
      const response = await axios.post<TrafficPrediction>(
        `${ML_API_URL}/api/predict/traffic`,
        input,
        { timeout: 5000 }
      );

      // Cache the result
      await this.setInCache(cacheKey, response.data, CACHE_TTL.TRAFFIC);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        throw new Error(
          `ML API Error: ${axiosError.response?.status || 'Unknown'} - ${
            axiosError.message
          }`
        );
      }
      throw error;
    }
  }

  /**
   * Find optimal route
   */
  async findRoute(request: RouteRequest): Promise<RouteResponse> {
    const cacheKey = this.generateCacheKey('route', request);

    // Check cache first
    const cached = await this.getFromCache<RouteResponse>(cacheKey);
    if (cached) {
      console.log('Route finding served from cache');
      return cached;
    }

    try {
      // Call ML API
      const response = await axios.post<RouteResponse>(
        `${ML_API_URL}/api/routes/find`,
        request,
        { timeout: 10000 }
      );

      // Cache the result
      await this.setInCache(cacheKey, response.data, CACHE_TTL.ROUTE);

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        throw new Error(
          `ML API Error: ${axiosError.response?.status || 'Unknown'} - ${
            axiosError.message
          }`
        );
      }
      throw error;
    }
  }

  /**
   * Health check for ML API
   */
  async checkHealth(): Promise<{ status: string; ml_api_available: boolean }> {
    try {
      const response = await axios.get(`${ML_API_URL}/health`, { timeout: 2000 });
      return {
        status: 'healthy',
        ml_api_available: response.status === 200,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        ml_api_available: false,
      };
    }
  }
}

export default new MLService();
