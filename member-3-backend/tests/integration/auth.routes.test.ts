import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/database';
import { hashPassword } from '../../src/utils/password';

describe('Authentication Routes', () => {
  // Clean up database before and after tests
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test users
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@test.com',
        },
      },
    });
  });

  describe('POST /api/auth/signup', () => {
    const signupData = {
      email: 'newuser@test.com',
      username: 'newuser',
      password: 'SecurePass123!',
      firstName: 'New',
      lastName: 'User',
    };

    it('should create a new user and return tokens', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send(signupData)
        .expect(201);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe(signupData.email);
      expect(response.body.user.username).toBe(signupData.username);
      expect(response.body.user).not.toHaveProperty('passwordHash');
    });

    it('should reject duplicate email', async () => {
      // First signup
      await request(app).post('/api/auth/signup').send(signupData);

      // Second signup with same email
      const response = await request(app)
        .post('/api/auth/signup')
        .send(signupData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          ...signupData,
          email: 'invalid-email',
        })
        .expect(422);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject weak password', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          ...signupData,
          password: '123', // Too short
        })
        .expect(422);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    const loginData = {
      email: 'existinguser@test.com',
      password: 'SecurePass123!',
    };

    beforeEach(async () => {
      // Create test user
      await prisma.user.create({
        data: {
          email: loginData.email,
          username: 'existinguser',
          passwordHash: await hashPassword(loginData.password),
          firstName: 'Existing',
          lastName: 'User',
        },
      });
    });

    it('should login with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe(loginData.email);
    });

    it('should reject incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: loginData.email,
          password: 'WrongPassword',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'SomePassword123',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should not allow login for inactive user', async () => {
      // Deactivate user
      await prisma.user.update({
        where: { email: loginData.email },
        data: { isActive: false },
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(403);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/refresh-token', () => {
    let refreshToken: string;
    let userId: string;

    beforeEach(async () => {
      // Create user and login to get refresh token
      const signupResponse = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'refreshtest@test.com',
          username: 'refreshtest',
          password: 'SecurePass123!',
        });

      refreshToken = signupResponse.body.refreshToken;
      userId = signupResponse.body.user.id;
    });

    it('should generate new access token with valid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(typeof response.body.accessToken).toBe('string');
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject revoked refresh token', async () => {
      // Revoke the token
      await prisma.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      });

      const response = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/logout', () => {
    let refreshToken: string;

    beforeEach(async () => {
      // Create user and login
      const signupResponse = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'logouttest@test.com',
          username: 'logouttest',
          password: 'SecurePass123!',
        });

      refreshToken = signupResponse.body.refreshToken;
    });

    it('should revoke refresh token on logout', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toHaveProperty('message');

      // Try to use the revoked token
      const refreshResponse = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken })
        .expect(401);

      expect(refreshResponse.body).toHaveProperty('error');
    });

    it('should handle logout with invalid token gracefully', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Protected Routes', () => {
    let accessToken: string;

    beforeEach(async () => {
      // Create user and login
      const signupResponse = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'protected@test.com',
          username: 'protecteduser',
          password: 'SecurePass123!',
        });

      accessToken = signupResponse.body.accessToken;
    });

    it('should access protected route with valid token', async () => {
      // Test with /api/preferences endpoint (requires auth)
      const response = await request(app)
        .get('/api/preferences')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should reject access without token', async () => {
      const response = await request(app)
        .get('/api/preferences')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject access with invalid token', async () => {
      const response = await request(app)
        .get('/api/preferences')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject access with malformed Authorization header', async () => {
      const response = await request(app)
        .get('/api/preferences')
        .set('Authorization', 'Invalid header format')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });
});
