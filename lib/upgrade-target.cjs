'use strict';

const { spawnSync } = require('child_process');

const shell = process.platform === 'win32';
const { loadNcuUpgrades } = require('./check-json.cjs');
const { resolvePinnedVersion } = require('./install-spec.cjs');

/**
 * @param {string} name
 * @param {string} spec
 * @returns {boolean}
 */
function registryHasVersion(name, spec) {
  const result = spawnSync('npm', ['view', `${name}@${spec}`, 'version'], {
    encoding: 'utf8',
    shell,
  });
  return result.status === 0 && result.stdout.trim().length > 0;
}

/**
 * @param {string} name
 * @param {string} packageFile
 * @param {string | undefined} explicitTo
 * @returns {Promise<{ concrete?: string, code?: number, message?: string }>}
 */
async function resolveUpgradeTarget(name, packageFile, explicitTo) {
  if (explicitTo) {
    if (!registryHasVersion(name, explicitTo)) {
      return {
        code: 4,
        message: `Cannot resolve ${name}@${explicitTo} on the registry.`,
      };
    }

    const concrete = resolvePinnedVersion(name, explicitTo);
    return { concrete };
  }

  const upgraded = await loadNcuUpgrades(packageFile);
  if (Object.hasOwn(upgraded, name)) {
    return { concrete: upgraded[name] };
  }

  return {
    code: 1,
    message: `No upgrade candidate for ${name} (already up to date or not managed in check).`,
  };
}

module.exports = {
  resolveUpgradeTarget,
  registryHasVersion,
};