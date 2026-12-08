import assert from 'node:assert/strict';
import test from 'node:test';

import app from '../src/app.js';

/**
 * Scaffolding smoke test: the Express app must load without errors.
 * API behaviour tests will be added together with the endpoints.
 */
test('express app is initialised', () => {
  assert.equal(typeof app, 'function');
});
