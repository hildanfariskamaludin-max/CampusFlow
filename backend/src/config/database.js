import mysql from 'mysql2/promise';

import environment from './environment.js';

/**
 * MySQL connection pool factory.
 *
 * The pool is created lazily and is NOT used anywhere yet, so no database
 * connection is opened while the project is being scaffolded.
 * Connection handling will be implemented in a later stage.
 */
let pool = null;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: environment.database.host,
      port: environment.database.port,
      database: environment.database.name,
      user: environment.database.user,
      password: environment.database.password,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  return pool;
}

export default getPool;
