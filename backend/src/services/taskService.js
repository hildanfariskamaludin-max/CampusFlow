import {
  createTask as createTaskRow,
  deleteTaskByIdForUser,
  findTaskByIdForUser,
  finishTaskByIdForUser,
  listTasksByUser,
  updateTaskByIdForUser,
} from '../models/Task.js';
import AppError from '../utils/AppError.js';

const formatDate = (value) => String(value ?? '').slice(0, 10);
const formatTime = (value) => String(value ?? '').slice(0, 5);

export function sanitizeTask(row) {
  if (!row) return null;

  return {
    id: String(row.id),
    subject: row.subject,
    date: formatDate(row.date),
    time: formatTime(row.time),
    notes: row.notes ?? '',
    status: row.status,
    reminder: row.reminder,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getOwnedTaskRow(taskId, userId) {
  const row = await findTaskByIdForUser(taskId, userId);

  if (!row) {
    throw new AppError('Task not found', 404);
  }

  return row;
}

export async function listTasks(userId, status = null) {
  const rows = await listTasksByUser(userId, status);
  return rows.map(sanitizeTask);
}

export async function getTask(taskId, userId) {
  const row = await getOwnedTaskRow(taskId, userId);
  return sanitizeTask(row);
}

export async function createTask(userId, input) {
  const row = await createTaskRow({ userId, ...input });
  return sanitizeTask(row);
}

export async function updateTask(taskId, userId, updates) {
  const existing = await getOwnedTaskRow(taskId, userId);

  if (existing.status === 'finished') {
    throw new AppError('Finished tasks cannot be edited', 409);
  }

  const merged = {
    subject: updates.subject ?? existing.subject,
    date: updates.date ?? existing.date,
    time: updates.time ?? existing.time,
    notes: updates.notes ?? existing.notes ?? '',
    reminder: updates.reminder ?? existing.reminder,
  };

  const row = await updateTaskByIdForUser(taskId, userId, merged);
  return sanitizeTask(row);
}

export async function finishTask(taskId, userId) {
  const existing = await getOwnedTaskRow(taskId, userId);

  if (existing.status === 'finished') {
    return sanitizeTask(existing);
  }

  const row = await finishTaskByIdForUser(taskId, userId);
  return sanitizeTask(row);
}

export async function deleteTask(taskId, userId) {
  const existing = await getOwnedTaskRow(taskId, userId);

  if (existing.status !== 'finished') {
    throw new AppError('Only finished tasks can be deleted', 409);
  }

  const deleted = await deleteTaskByIdForUser(taskId, userId);
  if (!deleted) {
    throw new AppError('Task not found', 404);
  }
}

export default {
  listTasks,
  getTask,
  createTask,
  updateTask,
  finishTask,
  deleteTask,
  sanitizeTask,
};
