import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import app from '../src/app.js';
import { closePool, getPool } from '../src/config/database.js';

let server;
let baseUrl;
const createdEmails = [];

const uniqueEmail = (label) =>
  `campusflow.profile.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@gmail.com`;

const uniqueStudentId = () =>
  `2026${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')}`;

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
    body: { fullName: 'Profile Tester', email, password: 'secret123' },
  });

  assert.equal(
    response.status,
    201,
    `register failed: ${response.status} ${JSON.stringify(response.body)}`
  );

  return { email, token: response.body.data.token, user: response.body.data.user };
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
    console.error('[profile.test] cleanup failed:', error.message);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closePool();
  }
});

test('profile endpoints require authentication', async () => {
  const getProfile = await callApi('/profile');
  assert.equal(getProfile.status, 401);

  const updateProfile = await callApi('/profile', {
    method: 'PATCH',
    body: { fullName: 'No Token' },
  });
  assert.equal(updateProfile.status, 401);

  const password = await callApi('/profile/password', {
    method: 'PATCH',
    body: { currentPassword: 'secret123', newPassword: 'newsecret123' },
  });
  assert.equal(password.status, 401);
});

test('get and update profile reflect changes in login and me endpoints', async () => {
  const account = await createAccount('update');

  const initial = await callApi('/profile', { token: account.token });
  assert.equal(initial.status, 200);
  assert.equal(initial.body.data.user.email, account.email);
  assert.equal(initial.body.data.user.fullName, 'Profile Tester');
  assert.equal(initial.body.data.user.studentId, null);
  assert.equal(initial.body.data.user.avatarUrl, null);
  assert.equal(initial.body.data.user.password, undefined);

  const newEmail = uniqueEmail('updated');
  createdEmails.push(newEmail);
  const newStudentId = uniqueStudentId();

  const updated = await callApi('/profile', {
    method: 'PATCH',
    token: account.token,
    body: {
      fullName: '  Aulia   Rahma  ',
      email: ` ${newEmail.toUpperCase()} `,
      studentId: ` ${newStudentId} `,
      avatarUrl: ' https://example.com/avatar.png ',
    },
  });

  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.user.fullName, 'Aulia Rahma');
  assert.equal(updated.body.data.user.email, newEmail);
  assert.equal(updated.body.data.user.studentId, newStudentId);
  assert.equal(updated.body.data.user.avatarUrl, 'https://example.com/avatar.png');
  assert.equal(updated.body.data.user.password, undefined);

  const fetched = await callApi('/profile', { token: account.token });
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.user.email, newEmail);
  assert.equal(fetched.body.data.user.studentId, newStudentId);

  const me = await callApi('/auth/me', { token: account.token });
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.email, newEmail);

  const loginNewEmail = await callApi('/auth/login', {
    method: 'POST',
    body: { email: newEmail, password: 'secret123' },
  });
  assert.equal(loginNewEmail.status, 200);

  const loginOldEmail = await callApi('/auth/login', {
    method: 'POST',
    body: { email: account.email, password: 'secret123' },
  });
  assert.equal(loginOldEmail.status, 401);

  const cleared = await callApi('/profile', {
    method: 'PATCH',
    token: account.token,
    body: { studentId: null, avatarUrl: null },
  });
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.data.user.studentId, null);
  assert.equal(cleared.body.data.user.avatarUrl, null);
});

test('profile update validates input and rejects duplicate email or student id', async () => {
  const userA = await createAccount('dup-a');
  const userB = await createAccount('dup-b');
  const studentIdB = uniqueStudentId();

  const setStudentIdB = await callApi('/profile', {
    method: 'PATCH',
    token: userB.token,
    body: { studentId: studentIdB },
  });
  assert.equal(setStudentIdB.status, 200);
  assert.equal(setStudentIdB.body.data.user.studentId, studentIdB);

  const duplicateEmail = await callApi('/profile', {
    method: 'PATCH',
    token: userA.token,
    body: { email: userB.email },
  });
  assert.equal(duplicateEmail.status, 409);
  assert.match(duplicateEmail.body.message, /Email is already registered/);

  const duplicateStudentId = await callApi('/profile', {
    method: 'PATCH',
    token: userA.token,
    body: { studentId: studentIdB },
  });
  assert.equal(duplicateStudentId.status, 409);
  assert.match(duplicateStudentId.body.message, /Student ID is already registered/);

  const ownStudentId = uniqueStudentId();
  const setOwn = await callApi('/profile', {
    method: 'PATCH',
    token: userA.token,
    body: { email: userA.email, studentId: ownStudentId },
  });
  assert.equal(setOwn.status, 200);

  const sameAgain = await callApi('/profile', {
    method: 'PATCH',
    token: userA.token,
    body: { email: userA.email, studentId: ownStudentId },
  });
  assert.equal(sameAgain.status, 200);

  const empty = await callApi('/profile', {
    method: 'PATCH',
    token: userA.token,
    body: {},
  });
  assert.equal(empty.status, 400);
  assert.match(empty.body.message, /profile field/);

  const invalidCases = [
    [{ email: 'not-an-email' }, /valid email/],
    [{ fullName: '   ' }, /Full name/],
    [{ studentId: 'x'.repeat(31) }, /30/],
    [{ avatarUrl: 'x'.repeat(501) }, /500/],
  ];

  for (const [body, pattern] of invalidCases) {
    const response = await callApi('/profile', {
      method: 'PATCH',
      token: userA.token,
      body,
    });
    assert.equal(response.status, 400, JSON.stringify(body));
    assert.match(response.body.message, pattern);
  }
});

test('change password verifies the current password and replaces the hash', async () => {
  const account = await createAccount('password');

  const wrongCurrent = await callApi('/profile/password', {
    method: 'PATCH',
    token: account.token,
    body: { currentPassword: 'wrong-password', newPassword: 'newsecret123' },
  });
  assert.equal(wrongCurrent.status, 400);
  assert.match(wrongCurrent.body.message, /Current password is incorrect/);

  const shortNew = await callApi('/profile/password', {
    method: 'PATCH',
    token: account.token,
    body: { currentPassword: 'secret123', newPassword: '123' },
  });
  assert.equal(shortNew.status, 400);
  assert.match(shortNew.body.message, /at least 6/);

  const samePassword = await callApi('/profile/password', {
    method: 'PATCH',
    token: account.token,
    body: { currentPassword: 'secret123', newPassword: 'secret123' },
  });
  assert.equal(samePassword.status, 400);
  assert.match(samePassword.body.message, /different/);

  const missingCurrent = await callApi('/profile/password', {
    method: 'PATCH',
    token: account.token,
    body: { newPassword: 'newsecret123' },
  });
  assert.equal(missingCurrent.status, 400);
  assert.match(missingCurrent.body.message, /Current password is required/);

  const success = await callApi('/profile/password', {
    method: 'PATCH',
    token: account.token,
    body: { currentPassword: 'secret123', newPassword: 'newsecret123' },
  });
  assert.equal(success.status, 200);
  assert.equal(success.body.success, true);
  assert.equal(success.body.data, undefined);

  const loginOldPassword = await callApi('/auth/login', {
    method: 'POST',
    body: { email: account.email, password: 'secret123' },
  });
  assert.equal(loginOldPassword.status, 401);

  const loginNewPassword = await callApi('/auth/login', {
    method: 'POST',
    body: { email: account.email, password: 'newsecret123' },
  });
  assert.equal(loginNewPassword.status, 200);
  assert.equal(typeof loginNewPassword.body.data.token, 'string');

  const existingTokenStillWorks = await callApi('/profile', { token: account.token });
  assert.equal(existingTokenStillWorks.status, 200);
});
