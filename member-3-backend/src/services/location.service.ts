import prisma from '../config/database';
import { NotFoundError } from '../utils/errors';

export class LocationService {
  async getSavedLocations(userId: string) {
    const locations = await prisma.savedLocation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return { locations };
  }

  async saveLocation(userId: string, data: {
    locationType: string;
    name: string;
    address?: string;
    latitude: number;
    longitude: number;
  }) {
    const location = await prisma.savedLocation.create({
      data: {
        userId,
        ...data,
      },
    });

    return location;
  }

  async updateLocation(id: string, userId: string, data: {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  }) {
    const location = await prisma.savedLocation.findFirst({
      where: { id, userId },
    });

    if (!location) {
      throw new NotFoundError('Location not found');
    }

    const updated = await prisma.savedLocation.update({
      where: { id },
      data,
    });

    return updated;
  }

  async deleteLocation(id: string, userId: string) {
    const location = await prisma.savedLocation.findFirst({
      where: { id, userId },
    });

    if (!location) {
      throw new NotFoundError('Location not found');
    }

    await prisma.savedLocation.delete({ where: { id } });

    return { message: 'Location deleted successfully' };
  }

  async getHomeLocation(userId: string) {
    const location = await prisma.savedLocation.findFirst({
      where: { userId, locationType: 'home' },
    });

    return location;
  }

  async setHomeLocation(userId: string, data: {
    name: string;
    address?: string;
    latitude: number;
    longitude: number;
  }) {
    // Delete existing home location
    await prisma.savedLocation.deleteMany({
      where: { userId, locationType: 'home' },
    });

    // Create new home location
    const location = await prisma.savedLocation.create({
      data: {
        userId,
        locationType: 'home',
        ...data,
      },
    });

    return location;
  }

  async getWorkLocation(userId: string) {
    const location = await prisma.savedLocation.findFirst({
      where: { userId, locationType: 'work' },
    });

    return location;
  }

  async setWorkLocation(userId: string, data: {
    name: string;
    address?: string;
    latitude: number;
    longitude: number;
  }) {
    // Delete existing work location
    await prisma.savedLocation.deleteMany({
      where: { userId, locationType: 'work' },
    });

    // Create new work location
    const location = await prisma.savedLocation.create({
      data: {
        userId,
        locationType: 'work',
        ...data,
      },
    });

    return location;
  }
}

export default new LocationService();
