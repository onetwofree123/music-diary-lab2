import { createAccessToken, verifyAccessToken } from './token.js';

const secret = 'a-test-secret-that-is-long-enough-to-sign-tokens';

describe('access tokens', () => {
  it('verifies a signed user token', () => {
    const token = createAccessToken(42, secret);
    expect(verifyAccessToken(token, secret)).toBe(42);
  });

  it('rejects a token with a modified signature or a different secret', () => {
    const token = createAccessToken(42, secret);
    const [header, payload, signature] = token.split('.');
    const changedSignature = `${signature[0] === 'a' ? 'b' : 'a'}${signature.slice(1)}`;
    const tampered = `${header}.${payload}.${changedSignature}`;

    expect(verifyAccessToken(tampered, secret)).toBeNull();
    expect(verifyAccessToken(token, `${secret}-different`)).toBeNull();
  });
});
