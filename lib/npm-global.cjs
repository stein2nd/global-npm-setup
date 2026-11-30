'use strict';

const { spawnCapture } = require('./spawn-capture.cjs');

const shell = process.platform === 'win32';

/**
 * @param {string} spec name@version
 * @returns {{ ok: boolean, message: string }}
 */
function npmInstallGlobal(spec) {
  const result = spawnCapture('npm', ['install', '-g', spec], { useShell: shell });
  if (result.error) {
    return { ok: false, message: result.error.message };
  }
  if (result.status !== 0) {
    return {
      ok: false,
      message: (result.stderr || result.stdout).trim() || `npm install -g ${spec} failed`,
    };
  }
  return { ok: true, message: '' };
}

/**
 * @param {string} name
 * @returns {{ ok: boolean, message: string, notFound?: boolean }}
 */
function npmUninstallGlobal(name) {
  const result = spawnCapture('npm', ['uninstall', '-g', name], {
    useShell: shell,
  });
  if (result.error) {
    return { ok: false, message: result.error.message };
  }
  if (result.status === 0) {
    return { ok: true, message: '' };
  }

  const text = `${result.stderr}\n${result.stdout}`.toLowerCase();
  const notFound =
    text.includes('not found') ||
    text.includes('is not installed') ||
    text.includes('npm error 404');

  return {
    ok: false,
    notFound,
    message: (result.stderr || result.stdout).trim() || `npm uninstall -g ${name} failed`,
  };
}

module.exports = {
  npmInstallGlobal,
  npmUninstallGlobal,
};