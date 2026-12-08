/**
 * authMiddleware
 * Placeholder middleware for protected routes.
 * JWT verification will be added in a later stage.
 */
export default function authMiddleware(req, res, next) {
  // TODO: verify the bearer token and attach the authenticated user to req.
  next();
}
