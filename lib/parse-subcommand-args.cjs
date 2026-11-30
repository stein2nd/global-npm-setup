'use strict';

/**
 * @param {string[]} args
 * @returns {{ name: string, isDev: boolean, toVersion?: string, invalid: boolean }}
 */
function parseUpgradeArgs(args) {
  let isDev = false;
  let toVersion;
  const positional = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dev') {
      isDev = true;
    } else if (arg === '--to') {
      const value = args[i + 1];
      if (!value || value.startsWith('--')) {
        return { name: '', isDev, invalid: true };
      }
      toVersion = value;
      i += 1;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1) {
    return { name: '', isDev, toVersion, invalid: true };
  }

  return { name: positional[0], isDev, toVersion, invalid: false };
}

/**
 * @param {string[]} args
 * @returns {{ name: string, isDev: boolean, keepGlobal: boolean, invalid: boolean }}
 */
function parseRemoveArgs(args) {
  let isDev = false;
  let keepGlobal = false;
  const positional = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dev') {
      isDev = true;
    } else if (arg === '--keep-global') {
      keepGlobal = true;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1) {
    return { name: '', isDev, keepGlobal, invalid: true };
  }

  return { name: positional[0], isDev, keepGlobal, invalid: false };
}

module.exports = {
  parseUpgradeArgs,
  parseRemoveArgs,
};