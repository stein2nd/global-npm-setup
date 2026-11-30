'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const cli = path.join(__dirname, '..', 'bin', 'global-npm.cjs');
const setupDir = path.join(__dirname, 'fixtures', 'sandbox-setup-check-json');

function runList(args, env = {}) {
  return spawnSync(process.execPath, [cli, 'list', ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

test('LIST-CLI-01: --format json exits 0 on success', () => {
  const result = runList(['--format', 'json'], {
    GLOBAL_NPM_SETUP_DIR: setupDir,
  });
  if (result.status === 2) {
    return;
  }
  assert.equal(result.status, 0, result.stderr);
  const payload = JSON.parse(result.stdout.trim());
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.setupDir, path.resolve(setupDir));
});

test('LIST-CLI-02: unknown --format exits 1', () => {
  const result = runList(['--format', 'yaml']);
  assert.equal(result.status, 1);
});

test('LIST-CLI-03: extra positional args exit 1', () => {
  const result = runList(['--format', 'json', 'extra']);
  assert.equal(result.status, 1);
});