'use strict';

const { readGlobalTopLevel } = require('./global-ls.cjs');

/**
 * @param {import('./paths.cjs').SetupContext} ctx
 * @returns {object}
 */
function buildListJsonPayload(ctx) {
  const { globalPrefix, packages } = readGlobalTopLevel();

  const list = [...packages.entries()]
    .map(([name, version]) => ({
      name,
      version,
      installPath: null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    schemaVersion: 1,
    command: 'list',
    setupDir: ctx.setupDir,
    globalPrefix,
    listedAt: new Date().toISOString(),
    packages: list,
  };
}

module.exports = { buildListJsonPayload };