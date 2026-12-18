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
  return jwt.sign({ email: user.email }, getSecret(), {
    subject: String(user.id),
    expiresIn: environment.jwt.expiresIn,
  });
}

export function verifyAuthToken(token) {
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
