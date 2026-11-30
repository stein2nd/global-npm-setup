'use strict';

/**
 * @param {string[]} restArgs
 * @param {{ allowed: string[], defaultFormat: string, flag: string }} opts
 * @returns {string}
 */
function parseFormatArg(restArgs, { allowed, defaultFormat, flag = '--format' }) {
  let format = defaultFormat;
  const extras = [];

  for (let i = 0; i < restArgs.length; i += 1) {
    const arg = restArgs[i];
    if (arg === flag) {
      const value = restArgs[i + 1];
      if (value === undefined || !allowed.includes(value)) {
        return { format: null, invalid: true };
      }
      format = value;
      i += 1;
    } else {
      extras.push(arg);
    }
  }

  if (extras.length > 0) {
    return { format: null, invalid: true };
  }

  return { format, invalid: false };
}

module.exports = { parseFormatArg };