import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import app from '../src/app.js';
import { closePool, getPool } from '../src/config/database.js';

let server;
let baseUrl;
const createdEmails = [];

const uniqueEmail = (label) =>
  `campusflow.task.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@gmail.com`;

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
    body: { fullName: 'Task Tester', email, password: 'secret123' },
  });

  assert.equal(
    response.status,
    201,
    `register failed: ${response.status} ${JSON.stringify(response.body)}`
  );

  return { email, token: response.body.data.token, userId: response.body.data.user.id };
}

const taskPayload = (overrides = {}) => ({
  subject: 'Mobile Multi Platform',
  date: '2026-12-25',
  time: '09:30',
  notes: 'Bring the draft',
  reminder: 'twoDays',
  ...overrides,
});

async function createTaskFor(token, overrides = {}) {
  const response = await callApi('/tasks', {
    method: 'POST',
    body: taskPayload(overrides),
    token,
  });

  assert.equal(
    response.status,
    201,
    `create task failed: ${response.status} ${JSON.stringify(response.body)}`
  );

  return response.body.data.task;
}

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  try {
    if (createdEmails.length > 0) {
      const placeholders = createdEmails.map(() => '?').join(', ');
      await getPool().execute(`DELETE FROM users WHERE email IN (${placeholders})`, createdEmails);
    }
  } catch (error) {
    console.error('[tasks.test] cleanup failed:', error.message);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closePool();
  }
});

test('task endpoints require authentication', async () => {
  const list = await callApi('/tasks');
  assert.equal(list.status, 401);

  const create = await callApi('/tasks', { method: 'POST', body: taskPayload() });
  assert.equal(create.status, 401);

  const detail = await callApi('/tasks/1');
  assert.equal(detail.status, 401);
});

test('create and read a task with defaults and normalized fields', async () => {
  const { token } = await createAccount('create-read');

  const created = await callApi('/tasks', {
    method: 'POST',
    token,
    body: {
      subject: '  Mobile Multi Platform  ',
      date: '2026-12-25',
      time: '09:30',
      notes: '  Bring the draft  ',
    },
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.success, true);

  const task = created.body.data.task;
  assert.equal(typeof task.id, 'string');
  assert.equal(task.subject, 'Mobile Multi Platform');
  assert.equal(task.date, '2026-12-25');
  assert.equal(task.time, '09:30');
  assert.equal(task.notes, 'Bring the draft');
  assert.equal(task.status, 'active');
  assert.equal(task.reminder, 'threeDays');
  assert.equal(task.userId, undefined);
  assert.equal(typeof task.createdAt, 'string');

  const detail = await callApi(`/tasks/${task.id}`, { token });
  assert.equal(detail.status, 200);
  assert.deepEqual(detail.body.data.task, task);

  const list = await callApi('/tasks', { token });
  assert.equal(list.status, 200);
  assert.deepEqual(list.body.data.tasks, [task]);
});

test('create validates required fields, formats, and limits', async () => {
  const { token } = await createAccount('validation');

  const cases = [
    [{ ...taskPayload(), subject: '   ' }, /Subject is required/],
    [{ ...taskPayload(), subject: 'x'.repeat(161) }, /160/],
    [{ ...taskPayload(), date: '' }, /Date is required/],
    [{ ...taskPayload(), date: '25-12-2026' }, /YYYY-MM-DD/],
    [{ ...taskPayload(), date: '2026-02-31' }, /Date is not valid/],
    [{ ...taskPayload(), time: '' }, /Time is required/],
    [{ ...taskPayload(), time: '9:30' }, /HH:mm/],
    [{ ...taskPayload(), time: '24:00' }, /HH:mm/],
    [{ ...taskPayload(), reminder: 'weekly' }, /Reminder must be one of/],
    [{ ...taskPayload(), notes: 'x'.repeat(5001) }, /5000/],
  ];

  for (const [payload, pattern] of cases) {
    const response = await callApi('/tasks', { method: 'POST', token, body: payload });
    assert.equal(response.status, 400, JSON.stringify(payload));
    assert.match(response.body.message, pattern);
  }
});

test('list supports status filter and returns only the signed-in user tasks', async () => {
  const userA = await createAccount('list-a');
  const userB = await createAccount('list-b');

  const first = await createTaskFor(userA.token, {
    subject: 'First task',
    date: '2026-12-25',
  });
  const second = await createTaskFor(userA.token, {
    subject: 'Second task',
    date: '2026-12-26',
  });
  const other = await createTaskFor(userB.token, { subject: 'Other user task' });

  const finish = await callApi(`/tasks/${second.id}/finish`, {
    method: 'PATCH',
    token: userA.token,
  });
  assert.equal(finish.status, 200);
  assert.equal(finish.body.data.task.status, 'finished');

  const allA = await callApi('/tasks', { token: userA.token });
  assert.equal(allA.status, 200);
  assert.deepEqual(
    allA.body.data.tasks.map((task) => task.id),
    [first.id, second.id]
  );

  const activeA = await callApi('/tasks?status=active', { token: userA.token });
  assert.equal(activeA.status, 200);
  assert.deepEqual(
    activeA.body.data.tasks.map((task) => task.id),
    [first.id]
  );

  const finishedA = await callApi('/tasks?status=finished', { token: userA.token });
  assert.equal(finishedA.status, 200);
  assert.deepEqual(
    finishedA.body.data.tasks.map((task) => task.id),
    [second.id]
  );

  const listB = await callApi('/tasks', { token: userB.token });
  assert.equal(listB.status, 200);
  assert.deepEqual(
    listB.body.data.tasks.map((task) => task.id),
    [other.id]
  );

  const invalidFilter = await callApi('/tasks?status=done', { token: userA.token });
  assert.equal(invalidFilter.status, 400);
  assert.match(invalidFilter.body.message, /active or finished/);
});

test('update changes only provided editable fields', async () => {
  const { token } = await createAccount('update');
  const task = await createTaskFor(token);

  const firstUpdate = await callApi(`/tasks/${task.id}`, {
    method: 'PATCH',
    token,
    body: { subject: '  Updated Subject  ', reminder: 'hour' },
  });
  assert.equal(firstUpdate.status, 200);
  assert.equal(firstUpdate.body.data.task.subject, 'Updated Subject');
  assert.equal(firstUpdate.body.data.task.reminder, 'hour');
  assert.equal(firstUpdate.body.data.task.date, '2026-12-25');
  assert.equal(firstUpdate.body.data.task.time, '09:30');
  assert.equal(firstUpdate.body.data.task.notes, 'Bring the draft');

  const secondUpdate = await callApi(`/tasks/${task.id}`, {
    method: 'PATCH',
    token,
    body: { notes: '', date: '2027-01-05', time: '14:45' },
  });
  assert.equal(secondUpdate.status, 200);
  assert.equal(secondUpdate.body.data.task.notes, '');
  assert.equal(secondUpdate.body.data.task.date, '2027-01-05');
  assert.equal(secondUpdate.body.data.task.time, '14:45');
  assert.equal(secondUpdate.body.data.task.subject, 'Updated Subject');
  assert.equal(secondUpdate.body.data.task.reminder, 'hour');

  const emptyUpdate = await callApi(`/tasks/${task.id}`, {
    method: 'PATCH',
    token,
    body: {},
  });
  assert.equal(emptyUpdate.status, 400);
  assert.match(emptyUpdate.body.message, /editable field/);

  const statusOnlyUpdate = await callApi(`/tasks/${task.id}`, {
    method: 'PATCH',
    token,
    body: { status: 'finished' },
  });
  assert.equal(statusOnlyUpdate.status, 400);

  const invalidReminder = await callApi(`/tasks/${task.id}`, {
    method: 'PATCH',
    token,
    body: { reminder: 'weekly' },
  });
  assert.equal(invalidReminder.status, 400);

  const invalidId = await callApi('/tasks/not-a-number', {
    method: 'PATCH',
    token,
    body: { subject: 'Nope' },
  });
  assert.equal(invalidId.status, 400);
  assert.match(invalidId.body.message, /Invalid task ID/);

  const missing = await callApi('/tasks/999999999', {
    method: 'PATCH',
    token,
    body: { subject: 'Nope' },
  });
  assert.equal(missing.status, 404);
});

test('finish locks editing, allows idempotent finish, and delete only works for finished tasks', async () => {
  const { token } = await createAccount('finish-delete');
  const task = await createTaskFor(token);

  const deleteActive = await callApi(`/tasks/${task.id}`, { method: 'DELETE', token });
  assert.equal(deleteActive.status, 409);
  assert.match(deleteActive.body.message, /Only finished tasks/);

  const finish = await callApi(`/tasks/${task.id}/finish`, { method: 'PATCH', token });
  assert.equal(finish.status, 200);
  assert.equal(finish.body.data.task.status, 'finished');

  const finishAgain = await callApi(`/tasks/${task.id}/finish`, { method: 'PATCH', token });
  assert.equal(finishAgain.status, 200);
  assert.equal(finishAgain.body.data.task.status, 'finished');

  const editFinished = await callApi(`/tasks/${task.id}`, {
    method: 'PATCH',
    token,
    body: { subject: 'Cannot change' },
  });
  assert.equal(editFinished.status, 409);
  assert.match(editFinished.body.message, /Finished tasks cannot be edited/);

  const deleteFinished = await callApi(`/tasks/${task.id}`, { method: 'DELETE', token });
  assert.equal(deleteFinished.status, 200);
  assert.equal(deleteFinished.body.success, true);

  const getDeleted = await callApi(`/tasks/${task.id}`, { token });
  assert.equal(getDeleted.status, 404);

  const deleteAgain = await callApi(`/tasks/${task.id}`, { method: 'DELETE', token });
  assert.equal(deleteAgain.status, 404);
});

test('task resources are isolated per authenticated user', async () => {
  const owner = await createAccount('owner');
  const other = await createAccount('other');
  const task = await createTaskFor(owner.token);

  const attempts = [
    await callApi(`/tasks/${task.id}`, { token: other.token }),
    await callApi(`/tasks/${task.id}`, {
      method: 'PATCH',
      token: other.token,
      body: { subject: 'Hijacked' },
    }),
    await callApi(`/tasks/${task.id}/finish`, { method: 'PATCH', token: other.token }),
    await callApi(`/tasks/${task.id}`, { method: 'DELETE', token: other.token }),
  ];

  for (const attempt of attempts) {
    assert.equal(attempt.status, 404);
  }

  const stillOwned = await callApi(`/tasks/${task.id}`, { token: owner.token });
  assert.equal(stillOwned.status, 200);
  assert.equal(stillOwned.body.data.task.subject, task.subject);
  assert.equal(stillOwned.body.data.task.status, 'active');
});
