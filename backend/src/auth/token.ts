import { createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_LIFETIME_SECONDS = 60 * 60 * 8;

function encodeJson(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function sign(content: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(content).digest();
}

export function createAccessToken(userId: number, secret: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' });
  const payload = encodeJson({
    sub: String(userId),
    iat: now,
    exp: now + TOKEN_LIFETIME_SECONDS,
  });
  const content = `${header}.${payload}`;
  return `${content}.${sign(content, secret).toString('base64url')}`;
}

export function verifyAccessToken(
  token: string,
  secret: string,
): number | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  let header: unknown;
  let payload: unknown;
  let providedSignature: Buffer;

  try {
    header = JSON.parse(
      Buffer.from(encodedHeader, 'base64url').toString('utf8'),
    ) as unknown;
    payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as unknown;
    providedSignature = Buffer.from(encodedSignature, 'base64url');
  } catch {
    return null;
  }

  if (
    typeof header !== 'object'
    || header === null
    || !('alg' in header)
    || header.alg !== 'HS256'
    || !('typ' in header)
    || header.typ !== 'JWT'
    || typeof payload !== 'object'
    || payload === null
    || !('sub' in payload)
    || typeof payload.sub !== 'string'
    || !('exp' in payload)
    || typeof payload.exp !== 'number'
    || !('iat' in payload)
    || typeof payload.iat !== 'number'
    || payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }

  const expectedSignature = sign(
    `${encodedHeader}.${encodedPayload}`,
    secret,
  );
  if (
    providedSignature.length !== expectedSignature.length
    || !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    return null;
  }

  const userId = Number(payload.sub);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}
