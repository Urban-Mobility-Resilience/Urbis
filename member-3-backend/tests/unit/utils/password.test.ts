import { hashPassword, comparePassword } from '../../../src/utils/password';

describe('Password Utilities', () => {
  const testPassword = 'SecurePassword123!';

  describe('hashPassword', () => {
    it('should hash a password', async () => {
      const hash = await hashPassword(testPassword);

      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash).not.toBe(testPassword);
      expect(hash.length).toBeGreaterThan(50); // bcrypt hashes are ~60 chars
    });

    it('should generate different hashes for same password', async () => {
      const hash1 = await hashPassword(testPassword);
      const hash2 = await hashPassword(testPassword);

      expect(hash1).not.toBe(hash2); // Different salts
    });

    it('should hash different passwords differently', async () => {
      const hash1 = await hashPassword('password1');
      const hash2 = await hashPassword('password2');

      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty password', async () => {
      const hash = await hashPassword('');

      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
    });
  });

  describe('comparePassword', () => {
    it('should return true for correct password', async () => {
      const hash = await hashPassword(testPassword);
      const isMatch = await comparePassword(testPassword, hash);

      expect(isMatch).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const hash = await hashPassword(testPassword);
      const isMatch = await comparePassword('WrongPassword', hash);

      expect(isMatch).toBe(false);
    });

    it('should return false for empty password against hash', async () => {
      const hash = await hashPassword(testPassword);
      const isMatch = await comparePassword('', hash);

      expect(isMatch).toBe(false);
    });

    it('should handle comparison with invalid hash', async () => {
      const isMatch = await comparePassword(testPassword, 'invalid-hash');

      expect(isMatch).toBe(false);
    });
  });

  describe('Password security', () => {
    it('should use bcrypt format (starts with $2)', async () => {
      const hash = await hashPassword(testPassword);

      expect(hash.startsWith('$2')).toBe(true);
    });

    it('should be slow enough to prevent brute force', async () => {
      const start = Date.now();
      await hashPassword(testPassword);
      const duration = Date.now() - start;

      // Hashing should take at least 50ms with 12 salt rounds
      expect(duration).toBeGreaterThan(50);
    });
  });
});
