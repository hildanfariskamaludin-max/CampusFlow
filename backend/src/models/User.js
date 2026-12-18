import { getPool } from '../config/database.js';

export const TABLE_NAME = 'users';

const USER_COLUMNS = `
  id, full_name, student_id, email, password, avatar_url, created_at, updated_at
`;

export async function createUser({ fullName, email, passwordHash }) {
  const [result] = await getPool().execute(
    `INSERT INTO ${TABLE_NAME} (full_name, email, password) VALUES (?, ?, ?)`,
    [fullName, email, passwordHash]
  );

  return findUserById(result.insertId);
}

export async function findUserByEmail(email) {
  const [rows] = await getPool().execute(
    `SELECT ${USER_COLUMNS} FROM ${TABLE_NAME} WHERE email = ? LIMIT 1`,
    [email]
  );

  return rows[0] || null;
}

export async function findUserById(id) {
  const [rows] = await getPool().execute(
    `SELECT ${USER_COLUMNS} FROM ${TABLE_NAME} WHERE id = ? LIMIT 1`,
    [id]
  );

  return rows[0] || null;
}

export default { TABLE_NAME, createUser, findUserByEmail, findUserById };
