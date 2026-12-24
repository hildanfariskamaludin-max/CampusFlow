import assert from 'node:assert/strict';
import test from 'node:test';

import app from '../src/app.js';


test('express app is initialised', () => {
  assert.equal(typeof app, 'function');
});
