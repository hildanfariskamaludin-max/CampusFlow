import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';

import app from '../src/app.js';
import { closePool, getPool } from '../src/config/database.js';
import environment from '../src/config/environment.js';
import { removeTaskAttachmentFiles } from '../src/services/attachmentStorage.js';

let server;
let baseUrl;
const createdEmails = [];
const createdTaskIds = [];

const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);
const JPEG_BYTES = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
]);

const uniqueEmail = (label) =>
  `campusflow.attachment.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@gmail.com`;

async function callApi(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };

  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json();

  return { status: response.status, body: payload };
}

async function createAccount(label) {
  const email = uniqueEmail(label);
  createdEmails.push(email);

  const response = await callApi('/auth/register', {
    method: 'POST',
    body: { fullName: 'Attachment Tester', email, password: 'secret123' },
  });

  assert.equal(
    response.status,
    201,
    `register failed: ${response.status} ${JSON.stringify(response.body)}`
  );

  return { email, token: response.body.data.token, userId: response.body.data.user.id };
}

async function createTaskFor(token) {
  const response = await callApi('/tasks', {
    method: 'POST',
    token,
    body: {
      subject: 'Attachment Task',
      date: '2026-12-25',
      time: '09:30',
      notes: 'Attach a proof image',
      reminder: 'twoDays',
    },
  });

  assert.equal(
    response.status,
    201,
    `create task failed: ${response.status} ${JSON.stringify(response.body)}`
  );

  const task = response.body.data.task;
  createdTaskIds.push(task.id);
  return task;
}

async function uploadAttachment(
  taskId,
  token,
  buffer,
  { type = 'image/png', filename = 'attachment.png', field = 'attachment' } = {}
) {
  const form = new FormData();
  if (field) form.append(field, new Blob([buffer], { type }), filename);

  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}/tasks/${taskId}/attachment`, {
    method: 'POST',
    headers,
    body: form,
  });
  const payload = await response.json();

  return { status: response.status, body: payload };
}

async function downloadAttachment(taskId, token) {
  const headers = { Accept: '*/*' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}/tasks/${taskId}/attachment`, { headers });
  const buffer = Buffer.from(await response.arrayBuffer());
  const contentType = response.headers.get('content-type') || '';
  const json = contentType.includes('application/json')
    ? JSON.parse(buffer.toString('utf8'))
    : null;

  return { status: response.status, headers: response.headers, buffer, json };
}

const storedTaskFile = (taskId, extension) =>
  path.join(environment.uploads.directory, 'tasks', `task-${taskId}${extension}`);

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  try {
    for (const taskId of createdTaskIds) {
      await removeTaskAttachmentFiles(taskId).catch(() => {});
    }

    if (createdEmails.length > 0) {
      const placeholders = createdEmails.map(() => '?').join(', ');
      await getPool().execute(`DELETE FROM users WHERE email IN (${placeholders})`, createdEmails);
    }
  } catch (error) {
    console.error('[attachments.test] cleanup failed:', error.message);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closePool();
  }
});

test('task attachment routes require authentication', async () => {
  const upload = await uploadAttachment(1, null, PNG_BYTES);
  assert.equal(upload.status, 401);
  assert.match(upload.body.message, /Authentication required/);

  const download = await downloadAttachment(1, null);
  assert.equal(download.status, 401);
  assert.match(download.json.message, /Authentication required/);
});

test('owner can upload, read, and replace a task attachment', async () => {
  const { token } = await createAccount('owner-flow');
  const task = await createTaskFor(token);

  assert.equal(task.attachmentUrl, null);

  const missingAttachment = await downloadAttachment(task.id, token);
  assert.equal(missingAttachment.status, 404);
  assert.match(missingAttachment.json.message, /Task attachment not found/);

  const uploaded = await uploadAttachment(task.id, token, PNG_BYTES, {
    type: 'image/png',
    filename: 'proof.png',
  });
  assert.equal(uploaded.status, 200);
  assert.equal(uploaded.body.success, true);
  assert.equal(uploaded.body.message, 'Task attachment uploaded successfully');
  assert.equal(uploaded.body.data.task.attachmentUrl, `/api/tasks/${task.id}/attachment`);

  const detail = await callApi(`/tasks/${task.id}`, { token });
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.task.attachmentUrl, `/api/tasks/${task.id}/attachment`);

  const list = await callApi('/tasks', { token });
  assert.equal(list.status, 200);
  assert.equal(list.body.data.tasks[0].attachmentUrl, `/api/tasks/${task.id}/attachment`);

  const downloaded = await downloadAttachment(task.id, token);
  assert.equal(downloaded.status, 200);
  assert.match(downloaded.headers.get('content-type'), /^image\/png/);
  assert.equal(downloaded.headers.get('cache-control'), 'private, no-store');
  assert.match(downloaded.headers.get('content-disposition'), /^inline;/);
  assert.deepEqual(downloaded.buffer, PNG_BYTES);

  const replaced = await uploadAttachment(task.id, token, JPEG_BYTES, {
    type: 'image/jpeg',
    filename: 'replacement.jpg',
  });
  assert.equal(replaced.status, 200);
  assert.equal(replaced.body.data.task.attachmentUrl, `/api/tasks/${task.id}/attachment`);

  const replacedDownload = await downloadAttachment(task.id, token);
  assert.equal(replacedDownload.status, 200);
  assert.match(replacedDownload.headers.get('content-type'), /^image\/jpeg/);
  assert.deepEqual(replacedDownload.buffer, JPEG_BYTES);

  await assert.rejects(fs.access(storedTaskFile(task.id, '.png')));
  await fs.access(storedTaskFile(task.id, '.jpg'));
});

test('attachment upload validates file presence, type, content, field, and size', async () => {
  const { token } = await createAccount('validation');
  const task = await createTaskFor(token);

  const noFile = await uploadAttachment(task.id, token, PNG_BYTES, { field: null });
  assert.equal(noFile.status, 400);
  assert.match(noFile.body.message, /Attachment image is required/);

  const wrongType = await uploadAttachment(task.id, token, Buffer.from('plain text'), {
    type: 'text/plain',
    filename: 'notes.txt',
  });
  assert.equal(wrongType.status, 400);
  assert.match(wrongType.body.message, /Only JPEG, PNG, and WebP images are allowed/);

  const spoofedType = await uploadAttachment(task.id, token, Buffer.from('not an image'), {
    type: 'image/png',
    filename: 'fake.png',
  });
  assert.equal(spoofedType.status, 400);
  assert.match(spoofedType.body.message, /valid JPEG, PNG, or WebP image/);

  const wrongField = await uploadAttachment(task.id, token, PNG_BYTES, { field: 'photo' });
  assert.equal(wrongField.status, 400);
  assert.match(wrongField.body.message, /attachment/);

  const oversized = await uploadAttachment(
    task.id,
    token,
    Buffer.alloc(environment.uploads.maxFileSizeBytes + 1, 0x89),
    { type: 'image/png', filename: 'too-large.png' }
  );
  assert.equal(oversized.status, 413);
  assert.match(oversized.body.message, /MB or smaller/);

  const detail = await callApi(`/tasks/${task.id}`, { token });
  assert.equal(detail.body.data.task.attachmentUrl, null);

  const invalidTaskId = await uploadAttachment('not-a-number', token, PNG_BYTES);
  assert.equal(invalidTaskId.status, 400);
  assert.match(invalidTaskId.body.message, /Invalid task ID/);
});

test('attachment access and replacement are restricted to the task owner', async () => {
  const owner = await createAccount('isolation-owner');
  const other = await createAccount('isolation-other');
  const task = await createTaskFor(owner.token);

  const uploaded = await uploadAttachment(task.id, owner.token, PNG_BYTES);
  assert.equal(uploaded.status, 200);

  const foreignDownload = await downloadAttachment(task.id, other.token);
  assert.equal(foreignDownload.status, 404);
  assert.match(foreignDownload.json.message, /Task not found/);

  const foreignUpload = await uploadAttachment(task.id, other.token, JPEG_BYTES, {
    type: 'image/jpeg',
    filename: 'hijack.jpg',
  });
  assert.equal(foreignUpload.status, 404);
  assert.match(foreignUpload.body.message, /Task not found/);

  const ownerDownload = await downloadAttachment(task.id, owner.token);
  assert.equal(ownerDownload.status, 200);
  assert.match(ownerDownload.headers.get('content-type'), /^image\/png/);
  assert.deepEqual(ownerDownload.buffer, PNG_BYTES);
});

test('finished tasks reject new uploads and deleting a task removes its attachment', async () => {
  const { token } = await createAccount('finished-cleanup');
  const task = await createTaskFor(token);

  const uploaded = await uploadAttachment(task.id, token, PNG_BYTES);
  assert.equal(uploaded.status, 200);
  await fs.access(storedTaskFile(task.id, '.png'));

  const finish = await callApi(`/tasks/${task.id}/finish`, {
    method: 'PATCH',
    token,
  });
  assert.equal(finish.status, 200);
  assert.equal(finish.body.data.task.status, 'finished');

  const uploadFinished = await uploadAttachment(task.id, token, JPEG_BYTES, {
    type: 'image/jpeg',
    filename: 'finished.jpg',
  });
  assert.equal(uploadFinished.status, 409);
  assert.match(uploadFinished.body.message, /Finished tasks cannot be edited/);

  const stillReadable = await downloadAttachment(task.id, token);
  assert.equal(stillReadable.status, 200);
  assert.deepEqual(stillReadable.buffer, PNG_BYTES);

  const deleted = await callApi(`/tasks/${task.id}`, { method: 'DELETE', token });
  assert.equal(deleted.status, 200);

  const afterDelete = await downloadAttachment(task.id, token);
  assert.equal(afterDelete.status, 404);
  assert.match(afterDelete.json.message, /Task not found/);

  await assert.rejects(fs.access(storedTaskFile(task.id, '.png')));
});
