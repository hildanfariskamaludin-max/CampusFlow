import { createHash, randomUUID } from 'node:crypto';

import jwt from 'jsonwebtoken';

import environment from '../config/environment.js';
import AppError from './AppError.js';

const getSecret = () => {
  if (!environment.jwt.secret) {
    throw new AppError('JWT_SECRET is not configured', 500);
  }

  return environment.jwt.secret;
};

export function signAuthToken(user) {
  return jwt.sign({ email: user.email, jti: randomUUID() }, getSecret(), {
    subject: String(user.id),
    expiresIn: environment.jwt.expiresIn,
  });
}

const hashToken = (token) =>
  createHash('sha256').update(String(token)).digest('hex');

const revokedTokens = new Set();
const revokedUsers = new Set();

export function revokeAuthToken(token) {
  if (!token) return;
  revokedTokens.add(hashToken(token));
}

export function revokeTokenForUser(userId) {
  if (!userId) return;
  revokedUsers.add(String(userId));
}

export function isTokenRevoked(token) {
  if (!token) return false;
  return revokedTokens.has(hashToken(token));
}

export function clearRevokedTokens() {
  revokedTokens.clear();
}

export function verifyAuthToken(token) {
  if (isTokenRevoked(token)) {
    throw new AppError('Token has been revoked', 401);
  }

  try {
    return jwt.verify(token, getSecret());
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error?.name === 'TokenExpiredError') {
      throw new AppError('Session has expired', 401);
    }
    throw new AppError('Invalid authentication token', 401);
  }
}
