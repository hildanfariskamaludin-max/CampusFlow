import AppError from '../utils/AppError.js';
import { verifyAuthToken } from '../utils/token.js';


export default function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authorization);

  if (!match) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const token = match[1].trim();
    const payload = verifyAuthToken(token);
    const userId = Number(payload.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new AppError('Invalid authentication token', 401);
    }

    req.user = { id: userId, email: payload.email, token };
    return next();
  } catch (error) {
    return next(error);
  }
}
