#!/usr/bin/env node

const { spawnSync } = require('child_process');
const path = require('path');

const { buildCheckJsonPayload } = require('../lib/check-json.cjs');
const { toGlobalInstallSpec } = require('../lib/install-spec.cjs');
const { buildListJsonPayload } = require('../lib/list-json.cjs');
const { parseFormatArg } = require('../lib/parse-format-args.cjs');
const {
  ensureSetupDir,
  readDependencies,
  readJson,
  readUserDeps,
  writeJson,
} = require('../lib/pkg-io.cjs');
const { npmInstallGlobal, npmUninstallGlobal } = require('../lib/npm-global.cjs');
const {
  parseUpgradeArgs,
  parseRemoveArgs,
} = require('../lib/parse-subcommand-args.cjs');
const {
  evaluateRemovePolicy,
  removeFromUserDeps,
} = require('../lib/remove-policy.cjs');
const { resolveUpgradeTarget } = require('../lib/upgrade-target.cjs');
const { resolveSetupContext } = require('../lib/paths.cjs');
const { resolveNcuInvocation } = require('../lib/resolve-ncu.cjs');
const { parseAddSpec, resolveDefaultRange } = require('../lib/resolve-range.cjs');
const { formatReport, syncManifest } = require('../lib/sync-manifest.cjs');

const packageRoot = path.resolve(__dirname, '..');
const ctx = resolveSetupContext(packageRoot);
const { pkgPath } = ctx;
const shell = process.platform === 'win32';

function usage() {
  console.error(`Usage: global-npm <check|update|install|sync|add|list|upgrade|remove> [options]

  check    Check for available updates (ncu -g). --format time|json (default: time)
  update   Update version ranges in package.json (ncu -g -u)
  install  Install dependencies globally (npm install -g <name>@<range>…)
  sync     Merge upstream + user-deps into materialized package.json
  add      Add a package to user-deps.json (optional: --dev)
  list     List top-level global packages. --format tree|json (default: tree)
  upgrade  Upgrade one package (manifest + global). <name> [--to <semver>] [--dev]
  remove   Remove one package from user-deps/manifest and global. <name> [--dev] [--keep-global]`);
  process.exit(1);
}

function run(command, args, { useShell = shell } = {}) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: useShell,
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }

  process.exit(result.status ?? 1);
}

function runNcu(args) {
  const { command, prefixArgs, useShell } = resolveNcuInvocation(packageRoot);
  run(command, [...prefixArgs, ...args], { useShell });
}

function prepare() {
  try {
    ensureSetupDir(ctx);
    syncManifest(ctx);
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }
}

function handleSync(dryRun) {
  ensureSetupDir(ctx);
  const { changed, report } = syncManifest(ctx, { dryRun });

  if (dryRun) {
    const lines = formatReport(report);
    if (lines.length === 0) {
      console.error('No changes.');
    } else {
      for (const line of lines) {
        console.error(line);
      }
    }
    process.exit(0);
  }

  if (changed) {
    console.error(`Synced materialized manifest: ${pkgPath}`);
  }

  process.exit(0);
}

function handleAdd(args) {
  const isDev = args.includes('--dev');
  const positional = args.filter((arg) => arg !== '--dev');

  if (positional.length !== 1) {
    console.error('Usage: global-npm add <pkg>[@range] [--dev]');
    process.exit(1);
  }

  const { name, range: explicitRange } = parseAddSpec(positional[0]);
  if (!name) {
    console.error('Package name is required.');
    process.exit(1);
  }

  const range =
    explicitRange !== undefined ? explicitRange : resolveDefaultRange(name);

  ensureSetupDir(ctx);
  const userDeps = readUserDeps(ctx);
  const section = isDev ? 'devDependencies' : 'dependencies';
  userDeps[section][name] = range;
  writeJson(ctx.userDepsPath, userDeps);

  syncManifest(ctx);
  console.error(`Added ${name}@${range} to user-deps.json (${section}).`);
  process.exit(0);
}

function invalidFormatUsage() {
  console.error('Invalid or unknown arguments.');
  usage();
}

function exitFromSpawnError(err) {
  const code = err?.code === 'NPM_MISSING' ? 2 : 3;
  console.error(err.message);
  process.exit(code);
}

async function handleCheckJson() {
  try {
    const payload = await buildCheckJsonPayload(ctx);
    console.log(JSON.stringify(payload));
    process.exit(0);
  } catch (err) {
    exitFromSpawnError(err);
  }
}

function handleListJson() {
  try {
    const payload = buildListJsonPayload(ctx);
    console.log(JSON.stringify(payload));
    process.exit(0);
  } catch (err) {
    exitFromSpawnError(err);
  }
}

async function handleUpgrade(args) {
  const parsed = parseUpgradeArgs(args);
  if (parsed.invalid) {
    console.error('Usage: global-npm upgrade <name> [--to <semver>] [--dev]');
    process.exit(1);
  }

  prepare();
  const section = parsed.isDev ? 'devDependencies' : 'dependencies';
  const materialized = readJson(pkgPath);
  if (!materialized?.[section]?.[parsed.name]) {
    console.error(
      `${parsed.name} is not in materialized ${section} (manifest not managed).`,
    );
    process.exit(1);
  }

  let resolved;
  try {
    resolved = await resolveUpgradeTarget(parsed.name, pkgPath, parsed.toVersion);
  } catch (err) {
    console.error(err.message);
    process.exit(3);
  }

  if (!resolved.concrete) {
    console.error(resolved.message ?? 'Upgrade target could not be resolved.');
    process.exit(resolved.code ?? 4);
  }

  const concrete = resolved.concrete;
  materialized[section][parsed.name] = `^${concrete}`;
  try {
    writeJson(pkgPath, materialized);
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }

  const userDeps = readUserDeps(ctx);
  if (Object.hasOwn(userDeps[section], parsed.name)) {
    userDeps[section][parsed.name] = `^${concrete}`;
    try {
      writeJson(ctx.userDepsPath, userDeps);
    } catch (err) {
      console.error(err.message);
      process.exit(2);
    }
  }

  const spec = `${parsed.name}@${concrete}`;
  const installed = npmInstallGlobal(spec);
  if (!installed.ok) {
    console.error(installed.message);
    process.exit(3);
  }

  console.log(`Upgraded ${parsed.name} to ${concrete} (manifest + global).`);
  process.exit(0);
}

function handleRemove(args) {
  const parsed = parseRemoveArgs(args);
  if (parsed.invalid) {
    console.error('Usage: global-npm remove <name> [--dev] [--keep-global]');
    process.exit(1);
  }

  try {
    ensureSetupDir(ctx);
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }

  const upstream = readJson(ctx.upstreamPkgPath);
  const userDeps = readUserDeps(ctx);
  const materialized = readJson(pkgPath);

  const policy = evaluateRemovePolicy({
    name: parsed.name,
    isDev: parsed.isDev,
    upstream,
    userDeps,
    materialized,
  });

  if (!policy.allowed) {
    console.error(policy.reason);
    process.exit(1);
  }

  const nextUserDeps = removeFromUserDeps(userDeps, parsed.name, parsed.isDev);
  try {
    writeJson(ctx.userDepsPath, nextUserDeps);
    syncManifest(ctx);
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }

  const actions = ['user-deps', 'manifest'];
  if (!parsed.keepGlobal) {
    const removed = npmUninstallGlobal(parsed.name);
    if (!removed.ok && !removed.notFound) {
      console.error(removed.message);
      process.exit(3);
    }
    if (removed.ok) {
      actions.push('global');
    }
  }

  console.log(`Removed ${parsed.name} (${actions.join(', ')}).`);
  process.exit(0);
}

const subcommand = process.argv[2];
const restArgs = process.argv.slice(3);

switch (subcommand) {
  case 'check': {
    const parsed = parseFormatArg(restArgs, {
      allowed: ['time', 'json'],
      defaultFormat: 'time',
    });
    if (parsed.invalid) {
      invalidFormatUsage();
    }

    prepare();
    if (parsed.format === 'json') {
      void handleCheckJson();
      break;
    }

    runNcu(['-g', '--format', 'time', '--packageFile', pkgPath]);
    break;
  }

  case 'update':
    prepare();
    runNcu(['-g', '--format', 'time', '-u', '--packageFile', pkgPath]);
    break;

  case 'install': {
    prepare();
    const dependencies = readDependencies(pkgPath);
    const specs = Object.entries(dependencies).map(([name, versionRange]) =>
      toGlobalInstallSpec(name, versionRange, { pinVersion: true }),
    );

    if (specs.length === 0) {
      console.error('No dependencies to install.');
      process.exit(1);
    }

    run('npm', ['install', '-g', ...specs]);
    break;
  }

  case 'sync':
    handleSync(restArgs.includes('--dry-run'));
    break;

  case 'add':
    handleAdd(restArgs);
    break;

  case 'list': {
    const parsed = parseFormatArg(restArgs, {
      allowed: ['tree', 'json'],
      defaultFormat: 'tree',
    });
    if (parsed.invalid) {
      invalidFormatUsage();
    }

    if (parsed.format === 'json') {
      handleListJson();
      break;
    }

    run('npm', ['ls', '-g', '--depth=0']);
    break;
  }

  case 'upgrade':
    void handleUpgrade(restArgs);
    break;

  case 'remove':
    handleRemove(restArgs);
    break;

  default:
    usage();
}