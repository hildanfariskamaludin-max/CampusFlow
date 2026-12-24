import {
  createTask,
  deleteTask,
  finishTask,
  getTask,
  getTaskAttachment,
  listTasks,
  updateTask,
  uploadTaskAttachment,
} from '../services/taskService.js';
import {
  parseTaskId,
  validateCreateTaskInput,
  validateListStatus,
  validateUpdateTaskInput,
} from '../validators/taskValidator.js';

export async function list(req, res) {
  const status = validateListStatus(req.query.status);
  const tasks = await listTasks(req.user.id, status);

  res.status(200).json({
    success: true,
    message: 'Tasks retrieved successfully',
    data: { tasks },
  });
}

export async function detail(req, res) {
  const taskId = parseTaskId(req.params.id);
  const task = await getTask(taskId, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Task retrieved successfully',
    data: { task },
  });
}

export async function create(req, res) {
  const input = validateCreateTaskInput(req.body);
  const task = await createTask(req.user.id, input);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task },
  });
}

export async function update(req, res) {
  const taskId = parseTaskId(req.params.id);
  const updates = validateUpdateTaskInput(req.body);
  const task = await updateTask(taskId, req.user.id, updates);

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task },
  });
}

export async function uploadAttachment(req, res) {
  const taskId = parseTaskId(req.params.id);
  const task = await uploadTaskAttachment(taskId, req.user.id, req.file);

  res.status(200).json({
    success: true,
    message: 'Task attachment uploaded successfully',
    data: { task },
  });
}

export async function attachment(req, res, next) {
  const taskId = parseTaskId(req.params.id);
  const file = await getTaskAttachment(taskId, req.user.id);

  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${file.filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.sendFile(file.path, (error) => {
    if (error) next(error);
  });
}

export async function finish(req, res) {
  const taskId = parseTaskId(req.params.id);
  const task = await finishTask(taskId, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Task marked as finished',
    data: { task },
  });
}

export async function remove(req, res) {
  const taskId = parseTaskId(req.params.id);
  await deleteTask(taskId, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
}
