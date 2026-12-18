import app from './app.js';
import { checkDatabaseConnection, closePool } from './config/database.js';
import environment from './config/environment.js';

/**
 * Application entry point.
 * Verifies the database connection before accepting HTTP requests.
 */
try {
  await checkDatabaseConnection();
  console.log('[CampusFlow API] database connected');
} catch (error) {
  console.error('[CampusFlow API] database connection failed:', error.message);
  process.exit(1);
}

if (!environment.jwt.secret) {
  console.warn('[CampusFlow API] JWT_SECRET is not configured; auth endpoints will fail');
}

const server = app.listen(environment.port, '0.0.0.0', () => {
  console.log(
    `[CampusFlow API] running in ${environment.nodeEnv} mode on http://localhost:${environment.port}${environment.apiPrefix}`
  );
});

const shutdown = (signal) => {
  console.log(`[CampusFlow API] received ${signal}, shutting down...`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

export default server;
