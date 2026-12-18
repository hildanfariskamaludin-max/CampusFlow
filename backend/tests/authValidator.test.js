import assert from 'node:assert/strict';
import test from 'node:test';

import { validateLoginInput, validateRegisterInput } from '../src/validators/authValidator.js';

test('register validator normalises valid input', () => {
  assert.deepEqual(
    validateRegisterInput({
      fullName: '  Aulia   Rahma ',
      email: ' Aulia.Rahma@Gmail.com ',
      password: 'secret123',
    }),
    {
      fullName: 'Aulia Rahma',
      email: 'aulia.rahma@gmail.com',
      password: 'secret123',
    }
  );
});

test('register validator rejects invalid input', () => {
  assert.throws(
    () => validateRegisterInput({ fullName: 'Aulia', email: 'aulia@example.com', password: 'secret123' }),
    /Gmail/
  );
  assert.throws(
    () => validateRegisterInput({ fullName: 'Aulia', email: 'aulia@gmail.com', password: '123' }),
    /at least 6/
  );
  assert.throws(
    () => validateRegisterInput({ fullName: ' ', email: 'aulia@gmail.com', password: 'secret123' }),
    /Full name/
  );
});

test('login validator normalises valid input and rejects invalid credentials input', () => {
  assert.deepEqual(
    validateLoginInput({ email: ' AULIA@Gmail.com ', password: 'secret123' }),
    { email: 'aulia@gmail.com', password: 'secret123' }
  );
  assert.throws(
    () => validateLoginInput({ email: 'not-an-email', password: 'secret123' }),
    /valid email/
  );
  assert.throws(
    () => validateLoginInput({ email: 'aulia@gmail.com', password: '' }),
    /Password/
  );
});
