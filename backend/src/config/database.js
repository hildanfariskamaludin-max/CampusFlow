import mysql from 'mysql2/promise';

import environment from './environment.js';

/**
 * MySQL connection pool factory.
 *
 * The pool is created lazily the first time getPool() is called.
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
      charset: 'utf8mb4',
      dateStrings: true,
    });
  }

  return pool;
}

export async function checkDatabaseConnection() {
  const connection = await getPool().getConnection();

  try {
    await connection.query('SELECT 1');
  } finally {
    connection.release();
  }
}

export async function closePool() {
  if (!pool) return;

  await pool.end();
  pool = null;
}

export default getPool;
