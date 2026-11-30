'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
  evaluateRemovePolicy,
  removeFromUserDeps,
  SELF_PACKAGE,
} = require('../lib/remove-policy.cjs');

test('REMOVE-01: blocks upstream-only without user-deps', () => {
  const result = evaluateRemovePolicy({
    name: 'textlint',
    isDev: false,
    upstream: { dependencies: { textlint: '^16.0.0' } },
    userDeps: { dependencies: {}, devDependencies: {} },
    materialized: { dependencies: { textlint: '^16.0.0' } },
  });
  assert.equal(result.allowed, false);
});

test('REMOVE-02: allows user-deps entry', () => {
  const result = evaluateRemovePolicy({
    name: 'foo',
    isDev: false,
    upstream: { dependencies: {} },
    userDeps: { dependencies: { foo: '^1.0.0' }, devDependencies: {} },
    materialized: { dependencies: { foo: '^1.0.0' } },
  });
  assert.equal(result.allowed, true);
});

test('REMOVE-03: blocks self remove', () => {
  const result = evaluateRemovePolicy({
    name: SELF_PACKAGE,
    isDev: false,
    upstream: { dependencies: { [SELF_PACKAGE]: '^2.0.0' } },
    userDeps: { dependencies: {}, devDependencies: {} },
    materialized: { dependencies: { [SELF_PACKAGE]: '^2.0.0' } },
  });
  assert.equal(result.allowed, false);
});

test('REMOVE-04: allows materialized-only (user-deps empty)', () => {
  const result = evaluateRemovePolicy({
    name: 'orphan',
    isDev: false,
    upstream: { dependencies: {} },
    userDeps: { dependencies: {}, devDependencies: {} },
    materialized: { dependencies: { orphan: '^1.0.0' } },
  });
  assert.equal(result.allowed, true);
});

test('REMOVE-05: removeFromUserDeps', () => {
  const next = removeFromUserDeps(
    { dependencies: { foo: '^1', bar: '^2' }, devDependencies: {} },
    'foo',
    false,
  );
  assert.deepEqual(next.dependencies, { bar: '^2' });
});