'use strict';

const { spawnSync } = require('child_process');

/**
 * @param {string} command
 * @param {string[]} args
 * @param {{ useShell?: boolean }} [opts]
 * @returns {{ status: number | null, stdout: string, stderr: string, error?: Error }}
 */
function spawnCapture(command, args, { useShell = false } = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    shell: useShell,
  });

  return {
    status: result.status,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    error: result.error,
  };
}

module.exports = { spawnCapture };