import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

export class TripService {
  async getTrips(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [trips, total] = await Promise.all([
      prisma.trip.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.trip.count({ where: { userId } }),
    ]);

    return {
      trips,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async saveTrip(userId: string, data: {
    originLat: number;
    originLng: number;
    originAddress?: string;
    destinationLat: number;
    destinationLng: number;
    destinationAddress?: string;
    mode: string;
    routeData: any;
    distanceKm?: number;
    durationMin?: number;
    avgPollutionUgm3?: number;
    startedAt?: Date;
    completedAt?: Date;
  }) {
    const trip = await prisma.trip.create({
      data: {
        userId,
        ...data,
      },
    });

    return trip;
  }

  async getTripById(id: string, userId: string) {
    const trip = await prisma.trip.findFirst({
      where: { id, userId },
    });

    if (!trip) {
      throw new NotFoundError('Trip not found');
    }

    return trip;
  }

  async getTripStats(userId: string) {
    const trips = await prisma.trip.findMany({
      where: { userId },
    });

    const totalTrips = trips.length;
    const totalDistanceKm = trips.reduce((sum, trip) => sum + (trip.distanceKm || 0), 0);
    const totalTimeMin = trips.reduce((sum, trip) => sum + (trip.durationMin || 0), 0);
    const avgPollutionExposure = trips.length > 0
      ? trips.reduce((sum, trip) => sum + (trip.avgPollutionUgm3 || 0), 0) / trips.length
      : 0;

    // Mode breakdown
    const modeBreakdown = trips.reduce((acc, trip) => {
      acc[trip.mode] = (acc[trip.mode] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate CO2 saved (assuming transit/walking saves CO2 vs driving)
    // Average car emits ~0.12 kg CO2 per km
    const transitKm = trips
      .filter((t) => t.mode === 'transit' || t.mode === 'walking')
      .reduce((sum, t) => sum + (t.distanceKm || 0), 0);
    const co2Saved = transitKm * 0.12;

    return {
      totalTrips,
      totalDistanceKm: parseFloat(totalDistanceKm.toFixed(2)),
      totalTimeMin: parseFloat(totalTimeMin.toFixed(2)),
      avgPollutionExposure: parseFloat(avgPollutionExposure.toFixed(2)),
      modeBreakdown,
      co2Saved: parseFloat(co2Saved.toFixed(2)),
    };
  }
}

export default new TripService();
