/**
 * errorMiddleware
 * Generic 404 and error handlers.
 * Application-specific error handling will be refined in a later stage.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}
