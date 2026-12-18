/**
 * Error with an HTTP status code for expected API failures.
 */
export default class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}
