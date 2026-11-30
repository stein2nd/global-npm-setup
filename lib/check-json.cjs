'use strict';

const { readJson } = require('./pkg-io.cjs');
const { readGlobalTopLevel } = require('./global-ls.cjs');

/**
 * @param {string} packageFile
 * @returns {Promise<Record<string, string>>}
 */
async function loadNcuUpgrades(packageFile) {
  const mod = await import('npm-check-updates');
  const ncu = mod.default ?? mod;
  const upgraded = await ncu({
    packageFile,
    global: true,
    loglevel: 'silent',
    silent: true,
    format: ['time'],
  });

  if (!upgraded || typeof upgraded !== 'object') {
    return {};
  }

  return /** @type {Record<string, string>} */ (upgraded);
}

/**
 * @param {string} name
 * @param {string} packageFile
 * @returns {string | undefined}
 */
function declaredVersionFallback(name, packageFile) {
  const pkg = readJson(packageFile);
  if (!pkg) {
    return undefined;
  }

  const range =
    pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? undefined;
  if (typeof range !== 'string') {
    return undefined;
  }

  return range.replace(/^[^\d]*/, '') || range;
}

/**
 * @param {import('./paths.cjs').SetupContext} ctx
 * @returns {Promise<object>}
 */
async function buildCheckJsonPayload(ctx) {
  const upgraded = await loadNcuUpgrades(ctx.pkgPath);
  const { packages: globalPackages } = readGlobalTopLevel();

  /** @type {Array<object>} */
  const packages = [];

  for (const [name, wanted] of Object.entries(upgraded)) {
    const current =
      globalPackages.get(name) ??
      declaredVersionFallback(name, ctx.pkgPath) ??
      wanted;

    packages.push({
      name,
      current,
      wanted,
      installSpec: `${name}@${wanted}`,
    });
  }

  packages.sort((a, b) => a.name.localeCompare(b.name));

  return {
    schemaVersion: 1,
    command: 'check',
    setupDir: ctx.setupDir,
    checkedAt: new Date().toISOString(),
    upToDate: packages.length === 0,
    packages,
  };
}

module.exports = {
  buildCheckJsonPayload,
  loadNcuUpgrades,
  declaredVersionFallback,
};