import jwt from 'jsonwebtoken';

interface TokenPayload {
  userId: string;
  tenantId: string | null;
  email: string;
}

export function generateAccessToken(payload: TokenPayload): string {
  const secret = process.env.JWT_ACCESS_SECRET || 'kiaan-access-secret-key-12345';
  const expiresIn = process.env.JWT_ACCESS_EXPIRATION || '15m';
  return jwt.sign(payload, secret, { expiresIn: expiresIn as any });
}

export function generateRefreshToken(payload: TokenPayload & { sessionId: string }): string {
  const secret = process.env.JWT_REFRESH_SECRET || 'kiaan-refresh-secret-key-12345';
  const expiresIn = process.env.JWT_REFRESH_EXPIRATION || '7d';
  return jwt.sign(payload, secret, { expiresIn: expiresIn as any });
}

export function verifyAccessToken(token: string): TokenPayload {
  const secret = process.env.JWT_ACCESS_SECRET || 'kiaan-access-secret-key-12345';
  return jwt.verify(token, secret) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload & { sessionId: string } {
  const secret = process.env.JWT_REFRESH_SECRET || 'kiaan-refresh-secret-key-12345';
  return jwt.verify(token, secret) as TokenPayload & { sessionId: string };
}
