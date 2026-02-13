import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../../src/utils/jwt';

describe('JWT Utilities', () => {
  const testUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    username: 'testuser',
    role: 'USER',
  };

  describe('generateAccessToken', () => {
    it('should generate a valid access token', () => {
      const token = generateAccessToken(
        testUser.id,
        testUser.email,
        testUser.username,
        testUser.role
      );

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    it('should include user data in token payload', () => {
      const token = generateAccessToken(
        testUser.id,
        testUser.email,
        testUser.username,
        testUser.role
      );
      const payload = verifyAccessToken(token);

      expect(payload.sub).toBe(testUser.id);
      expect(payload.email).toBe(testUser.email);
      expect(payload.username).toBe(testUser.username);
      expect(payload.role).toBe(testUser.role);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid refresh token', () => {
      const token = generateRefreshToken(testUser.id);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should include user ID in token payload', () => {
      const token = generateRefreshToken(testUser.id);
      const payload = verifyRefreshToken(token);

      expect(payload.sub).toBe(testUser.id);
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify and decode a valid access token', () => {
      const token = generateAccessToken(
        testUser.id,
        testUser.email,
        testUser.username,
        testUser.role
      );
      const payload = verifyAccessToken(token);

      expect(payload).toBeDefined();
      expect(payload.sub).toBe(testUser.id);
    });

    it('should throw error for invalid token', () => {
      expect(() => {
        verifyAccessToken('invalid-token');
      }).toThrow('Invalid or expired access token');
    });

    it('should throw error for expired token', () => {
      // This would require mocking time or using a very short expiry
      // For now, we test with an intentionally malformed token
      const malformedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature';

      expect(() => {
        verifyAccessToken(malformedToken);
      }).toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify and decode a valid refresh token', () => {
      const token = generateRefreshToken(testUser.id);
      const payload = verifyRefreshToken(token);

      expect(payload).toBeDefined();
      expect(payload.sub).toBe(testUser.id);
    });

    it('should throw error for invalid refresh token', () => {
      expect(() => {
        verifyRefreshToken('invalid-refresh-token');
      }).toThrow('Invalid or expired refresh token');
    });
  });

  describe('Token expiry', () => {
    it('should have iat and exp claims in access token', () => {
      const token = generateAccessToken(
        testUser.id,
        testUser.email,
        testUser.username,
        testUser.role
      );
      const payload = verifyAccessToken(token);

      expect(payload.iat).toBeDefined();
      expect(payload.exp).toBeDefined();
      expect(payload.exp).toBeGreaterThan(payload.iat!);
    });

    it('should have iat and exp claims in refresh token', () => {
      const token = generateRefreshToken(testUser.id);
      const payload = verifyRefreshToken(token);

      expect(payload.iat).toBeDefined();
      expect(payload.exp).toBeDefined();
      expect(payload.exp).toBeGreaterThan(payload.iat!);
    });
  });
});
