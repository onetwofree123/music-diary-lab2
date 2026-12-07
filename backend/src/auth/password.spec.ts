import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('verifies a password without storing it as plain text', async () => {
    const password = 'safe-example-password';
    const hash = await hashPassword(password);

    expect(hash).not.toContain(password);
    await expect(verifyPassword(password, hash)).resolves.toBe(true);
    await expect(verifyPassword('another-password', hash)).resolves.toBe(false);
  });
});
