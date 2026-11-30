'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { buildListJsonPayload } = require('../lib/list-json.cjs');

test('LIST-JSON-01: payload shape', () => {
  const ctx = {
    setupDir: '/tmp/global-npm-test',
  };
  const payload = buildListJsonPayload(ctx);

  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.command, 'list');
  assert.equal(payload.setupDir, ctx.setupDir);
  assert.equal(typeof payload.globalPrefix, 'string');
  assert.ok(payload.globalPrefix.length > 0);
  assert.equal(typeof payload.listedAt, 'string');
  assert.ok(Array.isArray(payload.packages));

  for (const row of payload.packages) {
    assert.equal(typeof row.name, 'string');
    assert.equal(typeof row.version, 'string');
    assert.equal(row.installPath, null);
    assert.ok(!Object.hasOwn(row, 'globalPrefix'));
  }
});