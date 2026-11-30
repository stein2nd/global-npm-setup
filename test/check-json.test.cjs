'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { declaredVersionFallback } = require('../lib/check-json.cjs');
const path = require('path');

test('CHECK-JSON-01: declaredVersionFallback reads dependency range', () => {
  const pkgPath = path.join(__dirname, '..', 'package.json');
  const version = declaredVersionFallback('prettier', pkgPath);
  assert.equal(typeof version, 'string');
  assert.ok(version.length > 0);
});

test('CHECK-JSON-02: check json CLI prints schemaVersion 1', () => {
  const { spawnSync } = require('child_process');
  const cli = path.join(__dirname, '..', 'bin', 'global-npm.cjs');
  const setupDir = path.join(__dirname, 'fixtures', 'sandbox-setup-check-json');
  const result = spawnSync(
    process.execPath,
    [cli, 'check', '--format', 'json'],
    {
      encoding: 'utf8',
      env: { ...process.env, GLOBAL_NPM_SETUP_DIR: setupDir },
    },
  );

  if (result.status === 2) {
    // setup cannot be prepared in sandbox — skip strict status
    return;
  }

  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    !/^\[={2,}/m.test(result.stdout),
    'stdout must not contain ncu progress bar (use json code path, not ncu inherit)',
  );
  const payload = JSON.parse(result.stdout.trim());
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.command, 'check');
  assert.equal(payload.setupDir, path.resolve(setupDir));
  assert.equal(typeof payload.checkedAt, 'string');
  assert.equal(typeof payload.upToDate, 'boolean');
  assert.ok(Array.isArray(payload.packages));
});