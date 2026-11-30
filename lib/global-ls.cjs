'use strict';

const { spawnCapture } = require('./spawn-capture.cjs');

const shell = process.platform === 'win32';

/**
 * @returns {{ globalPrefix: string, packages: Map<string, string> }}
 */
function readGlobalTopLevel() {
  const prefixResult = spawnCapture('npm', ['prefix', '-g'], { useShell: shell });
  if (prefixResult.error || prefixResult.status !== 0) {
    const message =
      prefixResult.error?.message ??
      prefixResult.stderr.trim() ??
      'npm prefix -g failed';
    const err = new Error(message);
    err.code = 'NPM_MISSING';
    throw err;
  }

  const globalPrefix = prefixResult.stdout.trim();

  const lsResult = spawnCapture(
    'npm',
    ['ls', '-g', '--depth=0', '--json'],
    { useShell: shell },
  );

  if (lsResult.error) {
    const err = new Error(lsResult.error.message);
    err.code = 'NPM_MISSING';
    throw err;
  }

  if (lsResult.status !== 0) {
    const err = new Error(lsResult.stderr.trim() || 'npm ls failed');
    err.code = 'NPM_LS_FAILED';
    throw err;
  }

  const packages = new Map();
  let parsed;
  try {
    parsed = JSON.parse(lsResult.stdout);
  } catch {
    const err = new Error('Failed to parse npm ls JSON');
    err.code = 'NPM_LS_FAILED';
    throw err;
  }

  const deps = parsed.dependencies ?? {};
  for (const [name, meta] of Object.entries(deps)) {
    if (meta && typeof meta.version === 'string') {
      packages.set(name, meta.version);
    }
  }

  return { globalPrefix, packages };
}

module.exports = { readGlobalTopLevel };