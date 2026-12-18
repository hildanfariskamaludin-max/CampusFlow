import AppError from '../utils/AppError.js';
import { verifyAuthToken } from '../utils/token.js';

/**
 * Verifies the Bearer JWT and attaches the authenticated user id to req.user.
 */
export default function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authorization);

  if (!match) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const payload = verifyAuthToken(match[1].trim());
    const userId = Number(payload.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new AppError('Invalid authentication token', 401);
    }

    req.user = { id: userId, email: payload.email };
    return next();
  } catch (error) {
    return next(error);
  }
}
