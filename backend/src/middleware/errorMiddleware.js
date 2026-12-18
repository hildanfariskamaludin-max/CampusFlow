import environment from '../config/environment.js';

/**
 * Generic 404 and error handlers for the API.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = Number.isInteger(err.statusCode) ? err.statusCode : 500;

  if (statusCode >= 500) {
    console.error('[CampusFlow API] unhandled error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && environment.nodeEnv === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
  });
}
