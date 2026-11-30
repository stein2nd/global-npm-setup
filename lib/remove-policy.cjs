'use strict';

const SELF_PACKAGE = '@s2j/global-npm';

/**
 * @param {object} input
 * @param {string} input.name
 * @param {boolean} input.isDev
 * @param {object} input.upstream
 * @param {object} input.userDeps
 * @param {object | null} input.materialized
 * @returns {{ allowed: boolean, reason?: string }}
 */
function evaluateRemovePolicy({
  name,
  isDev,
  upstream,
  userDeps,
  materialized,
}) {
  if (name === SELF_PACKAGE) {
    return {
      allowed: false,
      reason: `Refusing to remove ${SELF_PACKAGE} via remove (use npm uninstall -g separately if needed).`,
    };
  }

  const section = isDev ? 'devDependencies' : 'dependencies';
  const userSection = userDeps[section] ?? {};
  const upstreamDeps = upstream?.dependencies ?? {};
  const upstreamDev = upstream?.devDependencies ?? {};
  const matSection = materialized?.[section] ?? {};

  if (Object.hasOwn(userSection, name)) {
    return { allowed: true };
  }

  const upstreamSection = isDev ? upstreamDev : upstreamDeps;
  if (Object.hasOwn(upstreamSection, name)) {
    return {
      allowed: false,
      reason:
        'Package is upstream-managed. Add an explicit user-deps entry or edit user-deps.json before remove.',
    };
  }

  if (Object.hasOwn(matSection, name)) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: 'Package is not in the effective manifest for this section.',
  };
}

/**
 * @param {object} userDeps
 * @param {string} name
 * @param {boolean} isDev
 * @returns {object} new userDeps
 */
function removeFromUserDeps(userDeps, name, isDev) {
  const section = isDev ? 'devDependencies' : 'dependencies';
  const next = {
    dependencies: { ...(userDeps.dependencies ?? {}) },
    devDependencies: { ...(userDeps.devDependencies ?? {}) },
  };

  delete next[section][name];
  return next;
}

module.exports = {
  SELF_PACKAGE,
  evaluateRemovePolicy,
  removeFromUserDeps,
};