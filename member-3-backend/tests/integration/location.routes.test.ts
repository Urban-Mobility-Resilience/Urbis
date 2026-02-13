import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/database';
import { hashPassword } from '../../src/utils/password';

describe('Location Routes', () => {
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    await prisma.$connect();

    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'locationtest@test.com',
        username: 'locationtest',
        passwordHash: await hashPassword('SecurePass123!'),
        firstName: 'Location',
        lastName: 'Test',
      },
    });

    userId = user.id;

    // Login to get access token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'locationtest@test.com',
        password: 'SecurePass123!',
      });

    accessToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    // Clean up
    await prisma.savedLocation.deleteMany({
      where: { userId },
    });
    await prisma.user.delete({
      where: { id: userId },
    });
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clear locations before each test
    await prisma.savedLocation.deleteMany({
      where: { userId },
    });
  });

  describe('POST /api/locations', () => {
    const locationData = {
      locationType: 'favorite',
      name: 'Favorite Cafe',
      address: '123 Coffee Street, Bengaluru',
      latitude: 12.9716,
      longitude: 77.5946,
    };

    it('should save a new location', async () => {
      const response = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(locationData)
        .expect(201);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toMatchObject({
        locationType: locationData.locationType,
        name: locationData.name,
        latitude: locationData.latitude,
        longitude: locationData.longitude,
      });
    });

    it('should reject unauthenticated request', async () => {
      await request(app)
        .post('/api/locations')
        .send(locationData)
        .expect(401);
    });

    it('should validate latitude range', async () => {
      const response = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          ...locationData,
          latitude: 200, // Invalid
        })
        .expect(422);

      expect(response.body).toHaveProperty('error');
    });

    it('should validate longitude range', async () => {
      const response = await request(app)
        .post('/api/locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          ...locationData,
          longitude: 200, // Invalid
        })
        .expect(422);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/locations', () => {
    beforeEach(async () => {
      // Create test locations
      await prisma.savedLocation.createMany({
        data: [
          {
            userId,
            locationType: 'home',
            name: 'My Home',
            latitude: 12.9716,
            longitude: 77.5946,
          },
          {
            userId,
            locationType: 'work',
            name: 'My Office',
            latitude: 12.9352,
            longitude: 77.6245,
          },
          {
            userId,
            locationType: 'favorite',
            name: 'Favorite Park',
            latitude: 12.9698,
            longitude: 77.7499,
          },
        ],
      });
    });

    it('should get all saved locations', async () => {
      const response = await request(app)
        .get('/api/locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data).toHaveLength(3);
    });

    it('should only return current user locations', async () => {
      // Create another user with locations
      const otherUser = await prisma.user.create({
        data: {
          email: 'other@test.com',
          username: 'otheruser',
          passwordHash: await hashPassword('Password123!'),
        },
      });

      await prisma.savedLocation.create({
        data: {
          userId: otherUser.id,
          locationType: 'home',
          name: 'Other Home',
          latitude: 13.0,
          longitude: 78.0,
        },
      });

      const response = await request(app)
        .get('/api/locations')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data).toHaveLength(3);
      expect(response.body.data.every((loc: any) => loc.userId === userId)).toBe(true);

      // Clean up
      await prisma.savedLocation.deleteMany({ where: { userId: otherUser.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });
  });

  describe('PUT /api/locations/home', () => {
    const homeData = {
      name: 'My New Home',
      address: '456 New Street, Bengaluru',
      latitude: 12.9352,
      longitude: 77.6245,
    };

    it('should set home location', async () => {
      const response = await request(app)
        .put('/api/locations/home')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(homeData)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.locationType).toBe('home');
      expect(response.body.data.name).toBe(homeData.name);
    });

    it('should update existing home location', async () => {
      // First set
      await request(app)
        .put('/api/locations/home')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(homeData);

      // Update
      const updatedData = {
        ...homeData,
        name: 'My Updated Home',
      };

      const response = await request(app)
        .put('/api/locations/home')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(updatedData)
        .expect(200);

      expect(response.body.data.name).toBe('My Updated Home');

      // Should still have only one home location
      const locations = await prisma.savedLocation.findMany({
        where: { userId, locationType: 'home' },
      });
      expect(locations).toHaveLength(1);
    });
  });

  describe('PUT /api/locations/work', () => {
    const workData = {
      name: 'My Office',
      address: '789 Business Park, Bengaluru',
      latitude: 12.9698,
      longitude: 77.7499,
    };

    it('should set work location', async () => {
      const response = await request(app)
        .put('/api/locations/work')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(workData)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.locationType).toBe('work');
      expect(response.body.data.name).toBe(workData.name);
    });
  });

  describe('GET /api/locations/home', () => {
    it('should get home location if set', async () => {
      // Set home location first
      await request(app)
        .put('/api/locations/home')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'My Home',
          latitude: 12.9716,
          longitude: 77.5946,
        });

      const response = await request(app)
        .get('/api/locations/home')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.locationType).toBe('home');
    });

    it('should return null if home not set', async () => {
      const response = await request(app)
        .get('/api/locations/home')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.data).toBeNull();
    });
  });

  describe('DELETE /api/locations/:id', () => {
    let locationId: string;

    beforeEach(async () => {
      const location = await prisma.savedLocation.create({
        data: {
          userId,
          locationType: 'favorite',
          name: 'To Delete',
          latitude: 12.9716,
          longitude: 77.5946,
        },
      });
      locationId = location.id;
    });

    it('should delete a location', async () => {
      const response = await request(app)
        .delete(`/api/locations/${locationId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message');

      // Verify deletion
      const deleted = await prisma.savedLocation.findUnique({
        where: { id: locationId },
      });
      expect(deleted).toBeNull();
    });

    it('should not delete another user location', async () => {
      // Create another user
      const otherUser = await prisma.user.create({
        data: {
          email: 'other2@test.com',
          username: 'otheruser2',
          passwordHash: await hashPassword('Password123!'),
        },
      });

      const otherLocation = await prisma.savedLocation.create({
        data: {
          userId: otherUser.id,
          locationType: 'home',
          name: 'Other Home',
          latitude: 13.0,
          longitude: 78.0,
        },
      });

      const response = await request(app)
        .delete(`/api/locations/${otherLocation.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('error');

      // Clean up
      await prisma.savedLocation.delete({ where: { id: otherLocation.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });

    it('should return 404 for non-existent location', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await request(app)
        .delete(`/api/locations/${fakeId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });
  });
});
