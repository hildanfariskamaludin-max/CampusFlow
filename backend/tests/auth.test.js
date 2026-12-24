import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import app from '../src/app.js';
import { closePool, getPool } from '../src/config/database.js';

let server;
let baseUrl;
const createdEmails = [];

const uniqueEmail = (label) =>
  `campusflow.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@gmail.com`;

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

async function registerUser(label) {
  const email = uniqueEmail(label);
  createdEmails.push(email);

  const response = await callApi('/auth/register', {
    method: 'POST',
    body: { fullName: 'Test Student', email, password: 'secret123' },
  });

  return { email, response };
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
    console.error('[auth.test] cleanup failed:', error.message);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closePool();
  }
});

test('GET /api/health reports the database as connected', async () => {
  const response = await callApi('/health');

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.database, 'connected');
});

test('POST /api/auth/register creates a user and returns a JWT', async () => {
  const email = uniqueEmail('register');
  createdEmails.push(email);

  const response = await callApi('/auth/register', {
    method: 'POST',
    body: {
      fullName: '  Test   Student ',
      email: email.toUpperCase(),
      password: 'secret123',
    },
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.user.fullName, 'Test Student');
  assert.equal(response.body.data.user.email, email);
  assert.equal(response.body.data.user.studentId, null);
  assert.equal(response.body.data.user.password, undefined);
  assert.equal(typeof response.body.data.token, 'string');
});

test('POST /api/auth/register validates input and rejects duplicate email', async () => {
  const nonGmail = await callApi('/auth/register', {
    method: 'POST',
    body: { fullName: 'Test Student', email: 'test@example.com', password: 'secret123' },
  });
  assert.equal(nonGmail.status, 400);
  assert.match(nonGmail.body.message, /Gmail/);

  const shortPassword = await callApi('/auth/register', {
    method: 'POST',
    body: { fullName: 'Test Student', email: uniqueEmail('short'), password: '123' },
  });
  assert.equal(shortPassword.status, 400);
  assert.match(shortPassword.body.message, /at least 6/);

  const email = uniqueEmail('duplicate');
  createdEmails.push(email);
  const payload = { fullName: 'Test Student', email, password: 'secret123' };

  const first = await callApi('/auth/register', { method: 'POST', body: payload });
  assert.equal(first.status, 201);

  const duplicate = await callApi('/auth/register', { method: 'POST', body: payload });
  assert.equal(duplicate.status, 409);
  assert.match(duplicate.body.message, /already registered/i);
});

test('POST /api/auth/login returns a token for valid credentials and 401 otherwise', async () => {
  const { email, response: registered } = await registerUser('login');
  assert.equal(registered.status, 201);

  const success = await callApi('/auth/login', {
    method: 'POST',
    body: { email, password: 'secret123' },
  });
  assert.equal(success.status, 200);
  assert.equal(success.body.data.user.email, email);
  assert.equal(typeof success.body.data.token, 'string');

  const wrongPassword = await callApi('/auth/login', {
    method: 'POST',
    body: { email, password: 'wrong-password' },
  });
  assert.equal(wrongPassword.status, 401);

  const unknownEmail = await callApi('/auth/login', {
    method: 'POST',
    body: { email: uniqueEmail('missing'), password: 'secret123' },
  });
  assert.equal(unknownEmail.status, 401);
  assert.equal(wrongPassword.body.message, unknownEmail.body.message);
});

test('GET /api/auth/me requires a valid bearer token', async () => {
  const { email, response: registered } = await registerUser('me');
  const token = registered.body.data.token;

  const success = await callApi('/auth/me', { token });
  assert.equal(success.status, 200);
  assert.equal(success.body.data.user.email, email);

  const missingToken = await callApi('/auth/me');
  assert.equal(missingToken.status, 401);

  const invalidToken = await callApi('/auth/me', { token: 'not-a-valid-token' });
  assert.equal(invalidToken.status, 401);
});

test('POST /api/auth/logout revokes the current token', async () => {
  const { email, response: registered } = await registerUser('logout');
  const token = registered.body.data.token;

  const logout = await callApi('/auth/logout', { method: 'POST', token });
  assert.equal(logout.status, 200);
  assert.equal(logout.body.message, 'Logout successful');

  const revokedMe = await callApi('/auth/me', { token });
  assert.equal(revokedMe.status, 401);
  assert.match(revokedMe.body.message, /revoked/i);

  const login = await callApi('/auth/login', {
    method: 'POST',
    body: { email, password: 'secret123' },
  });
  assert.equal(login.status, 200);

  const freshMe = await callApi('/auth/me', { token: login.body.data.token });
  assert.equal(freshMe.status, 200);
  assert.equal(freshMe.body.data.user.email, email);
});
