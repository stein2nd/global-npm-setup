'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
  parseUpgradeArgs,
  parseRemoveArgs,
} = require('../lib/parse-subcommand-args.cjs');

test('UPG-PARSE-01: upgrade positional name', () => {
  assert.deepEqual(parseUpgradeArgs(['foo']), {
    name: 'foo',
    isDev: false,
    toVersion: undefined,
    invalid: false,
  });
});

test('UPG-PARSE-02: upgrade --to and --dev', () => {
  assert.deepEqual(parseUpgradeArgs(['eslint', '--to', '9.0.0', '--dev']), {
    name: 'eslint',
    isDev: true,
    toVersion: '9.0.0',
    invalid: false,
  });
});

test('UPG-PARSE-03: upgrade rejects missing --to value', () => {
  assert.equal(parseUpgradeArgs(['foo', '--to']).invalid, true);
});

test('RM-PARSE-01: remove with keep-global', () => {
  assert.deepEqual(parseRemoveArgs(['lodash', '--keep-global']), {
    name: 'lodash',
    isDev: false,
    keepGlobal: true,
    invalid: false,
  });
});

test('RM-PARSE-02: remove rejects extra positional', () => {
  assert.equal(parseRemoveArgs(['a', 'b']).invalid, true);
});