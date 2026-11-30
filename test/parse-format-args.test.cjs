'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { parseFormatArg } = require('../lib/parse-format-args.cjs');

test('parseFormatArg defaults', () => {
  assert.deepEqual(
    parseFormatArg([], {
      allowed: ['time', 'json'],
      defaultFormat: 'time',
    }),
    { format: 'time', invalid: false },
  );
});

test('parseFormatArg accepts json', () => {
  assert.deepEqual(
    parseFormatArg(['--format', 'json'], {
      allowed: ['time', 'json'],
      defaultFormat: 'time',
    }),
    { format: 'json', invalid: false },
  );
});

test('parseFormatArg rejects unknown values', () => {
  assert.deepEqual(
    parseFormatArg(['--format', 'yaml'], {
      allowed: ['tree', 'json'],
      defaultFormat: 'tree',
    }),
    { format: null, invalid: true },
  );
});

test('parseFormatArg rejects extra positional args', () => {
  assert.deepEqual(
    parseFormatArg(['extra'], {
      allowed: ['tree', 'json'],
      defaultFormat: 'tree',
    }),
    { format: null, invalid: true },
  );
});