import { getPool } from '../config/database.js';

export const TABLE_NAME = 'tasks';

const TASK_COLUMNS = `
  id, user_id, subject, date, time, notes, status, reminder, attachment_url,
  created_at, updated_at
`;

export async function createTask({ userId, subject, date, time, notes, reminder }) {
  const [result] = await getPool().execute(
    `INSERT INTO ${TABLE_NAME}
       (user_id, subject, date, time, notes, status, reminder)
     VALUES (?, ?, ?, ?, ?, 'active', ?)`,
    [userId, subject, date, time, notes, reminder]
  );

  return findTaskByIdForUser(result.insertId, userId);
}

export async function listTasksByUser(userId, status = null) {
  const params = [userId];
  let whereClause = 'user_id = ?';

  if (status) {
    whereClause += ' AND status = ?';
    params.push(status);
  }

  const [rows] = await getPool().execute(
    `SELECT ${TASK_COLUMNS}
       FROM ${TABLE_NAME}
      WHERE ${whereClause}
      ORDER BY date ASC, time ASC, id ASC`,
    params
  );

  return rows;
}

export async function findTaskByIdForUser(taskId, userId) {
  const [rows] = await getPool().execute(
    `SELECT ${TASK_COLUMNS}
       FROM ${TABLE_NAME}
      WHERE id = ? AND user_id = ?
      LIMIT 1`,
    [taskId, userId]
  );

  return rows[0] || null;
}

export async function updateTaskByIdForUser(
  taskId,
  userId,
  { subject, date, time, notes, reminder }
) {
  await getPool().execute(
    `UPDATE ${TABLE_NAME}
        SET subject = ?, date = ?, time = ?, notes = ?, reminder = ?
      WHERE id = ? AND user_id = ?`,
    [subject, date, time, notes, reminder, taskId, userId]
  );

  return findTaskByIdForUser(taskId, userId);
}

export async function updateTaskAttachmentByIdForUser(taskId, userId, attachmentUrl) {
  await getPool().execute(
    `UPDATE ${TABLE_NAME}
        SET attachment_url = ?
      WHERE id = ? AND user_id = ?`,
    [attachmentUrl, taskId, userId]
  );

  return findTaskByIdForUser(taskId, userId);
}

export async function finishTaskByIdForUser(taskId, userId) {
  await getPool().execute(
    `UPDATE ${TABLE_NAME}
        SET status = 'finished'
      WHERE id = ? AND user_id = ?`,
    [taskId, userId]
  );

  return findTaskByIdForUser(taskId, userId);
}

export async function deleteTaskByIdForUser(taskId, userId) {
  const [result] = await getPool().execute(
    `DELETE FROM ${TABLE_NAME} WHERE id = ? AND user_id = ?`,
    [taskId, userId]
  );

  return result.affectedRows > 0;
}

export default {
  TABLE_NAME,
  createTask,
  listTasksByUser,
  findTaskByIdForUser,
  updateTaskByIdForUser,
  updateTaskAttachmentByIdForUser,
  finishTaskByIdForUser,
  deleteTaskByIdForUser,
};
