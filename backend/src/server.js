import app from './app.js';
import environment from './config/environment.js';

/**
 * Application entry point.
 * Starts the HTTP server only; no database connection is opened at this stage.
 */
const server = app.listen(environment.port, () => {
  console.log(
    `[CampusFlow API] running in ${environment.nodeEnv} mode on http://localhost:${environment.port}${environment.apiPrefix}`
  );
});

const shutdown = (signal) => {
  console.log(`[CampusFlow API] received ${signal}, shutting down...`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

export default server;
