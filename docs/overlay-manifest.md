# Global npm Package Setup - Overlay Manifest (方式 B)

v2.1 **方式 B (overlay manifest)** の詳細仕様です。要点は [layout.md](./layout.md)、[cli.md](./cli.md)、[install.md](./install.md) に反映済みです。

関連: [archive/v2-os-agnostic/modification.md](./archive/v2-os-agnostic/modification.md)

マージ規則は **ドメインの純関数** として固定します。FOP / Vite 再構成でも入出力契約は変えません。

## 背景 `{@overlay-manifest:s-h001}`

v2.0.x は **方式 A (パッケージ同梱)** のみでした。
`@s2j/global-npm` 同梱の `package.json` が setup ディレクトリ兼 upstream 正本でした。

v2.1では下記を同時に満たします。

* 利用側が希望する npm モジュールを global に追加できる。
* upstream (`@s2j/global-npm`) が `dependencies` を更新しても、利用側の追加分は消えない。
* upstream 更新時、利用側が未 update の upstream 管理パッケージは新 range に追従する。
* 勤務先のみ別 pkg 集合にしたい要件 (方式 B) に対応する。

姉妹 `global-composer-setup` でも、公式一覧と利用側の追加分を分ける同型を採ります。

## 決定事項サマリー `{@overlay-manifest:s-h002}`

| 項目 | 決定 |
| --- | --- |
| 方式 | 常時 overlay。同梱 `package.json` は upstream 正本のみ。 |
| setup デフォルト | macOS、Linux: `~/.config/global-npm`、Windows 11: `%APPDATA%\global-npm` |
| 環境変数 | `GLOBAL_NPM_SETUP_DIR` でデフォルトを上書き可能。 |
| `devDependencies` | **B 案:** `user-deps.json` の `devDependencies` を実効 package.json にマージ。`install` は `dependencies` のみ。 |
| upstream `devDependencies` | 実効 package.json に含めない (リポジトリ開発用ツールをユーザー環境に流さない)。 |
| `user-deps` による range オーバーライト | 可能 (upstream 管理パッケージのピン留め可、最優先)。 |
| upstream から削除 | ユーザー追加分は維持、upstream 管理分は実効 package.json から削除。 |
| サブコマンド | v2.1 `sync` / `add`、v2.2 `list` (overlay 非参照)、v2.4の JSON / `upgrade` / `remove` ([cli-json.md](./cli-json.md))。 |
| `add` の range 省略 | オンライン: `npm view <pkg> version` → `^x.y.z`。オフライン: `*` にフォールバック。 |
| 内部設計 | マージは domain 純関数。I/O は adapters。フルセット Clean Architecture は使わない。 |

## アーキテクチャー全体像 `{@overlay-manifest:s-h003}`

```mermaid
flowchart TB
  subgraph upstream ["Upstream (@s2j/global-npm 同梱)"]
    U_PKG["package.json<br/>dependencies のみ参照"]
  end

  subgraph setup ["$SETUP_DIR"]
    USER["user-deps.json<br/>追加分・ピン留め"]
    META[".upstream-meta.json<br/>前回同期スナップショット"]
    MAT["package.json<br/>実効 package.json"]
  end

  subgraph fop ["FOP レイヤ"]
    DOM["domain: mergeDependencies / mergeDevDependencies"]
    APP["application: syncManifest"]
    AD["adapters: fs / paths"]
  end

  U_PKG --> AD
  USER --> AD
  META --> AD
  MAT --> AD
  AD --> APP
  APP --> DOM
  DOM --> APP
  APP --> MAT

  MAT --> CHECK["check、update (ncu)"]
  MAT --> INSTALL["install (dependencies のみ)"]
```

### マニフェストレイヤの役割 `{@overlay-manifest:s-h004}`

| レイヤ | パス | 更新者 | 用途 |
| --- | --- | --- | --- |
| Upstream 正本 | `<packageRoot>/package.json` | npm publish | 公式 `dependencies` 一覧 |
| ユーザー overlay | `$SETUP_DIR/user-deps.json` | ユーザー、`global-npm add` | 追加分、ピン留め |
| 実効 package.json | `$SETUP_DIR/package.json` | CLI `sync` | ncu、install の実効マニフェスト |
| Meta | `$SETUP_DIR/.upstream-meta.json` | CLI `sync` | 差分検出用スナップショット |

`packageRoot` は CLUI が属する `@s2j/global-npm` のインストール先です。

## パス解決 `{@overlay-manifest:s-h005}`

### デフォルト `SETUP_DIR` `{@overlay-manifest:s-setupdir}`

| OS | デフォルト |
| --- | --- |
| macOS、Linux | `~/.config/global-npm` |
| Windows 11 | `%APPDATA%\global-npm` (`process.env.APPDATA`、未設定時は `%USERPROFILE%\AppData\Roaming\global-npm`) |

### 解決式 `{@overlay-manifest:s-h007}`

```ts
const setupDir = path.resolve(
  process.env.GLOBAL_NPM_SETUP_DIR?.trim() || defaultSetupDir(),
);
```

パス解決は adapters に置きます。返るコンテキストはイミュータブルなプレーンオブジェクトです。

`GLOBAL_NPM_SETUP_DIR` 未設定時も overlay が有効です。
v2.0.x の「package root = setup」は廃止済みです。

## ファイル構成 `{@overlay-manifest:s-h008}`

### `$SETUP_DIR` 一覧 `{@overlay-manifest:s-setupdir-2}`

```
~/.config/global-npm/          # または GLOBAL_NPM_SETUP_DIR
├── user-deps.json             # ユーザー追加分、ピン留め
├── package.json               # 実効 package.json (ncu、install 入力)
└── .upstream-meta.json        # 同期メタ (Git 管理外、ユーザー環境のみ)
```

### `user-deps.json` `{@overlay-manifest:s-user-deps-json}`

```json
{
  "dependencies": {
    "@s2j/docs-linter": "^1.0.16",
    "typescript": "^5.9.3"
  },
  "devDependencies": {
    "some-dev-tool": "^2.0.0"
  }
}
```

* 存在しないキーは `{}` として扱う。
* upstream に存在するパッケージ名でも `dependencies` に書けば、**ピン留め** (最優先)。

### `.upstream-meta.json` `{@overlay-manifest:s-upstream-meta-json}`

```json
{
  "upstreamVersion": "2.1.0",
  "dependencies": {
    "@s2j/global-npm": "^2.1.0",
    "textlint": "^15.7.1"
  },
  "userDeps": {
    "dependencies": {
      "@s2j/docs-linter": "^1.0.16"
    },
    "devDependencies": {
      "some-dev-tool": "^2.0.0"
    }
  }
}
```

* `dependencies`: 前回同期時の upstream `dependencies` のコピー。
* `userDeps`: 前回同期時の `user-deps.json` のコピー (`devDependencies` の ncu 済み判定に使用)。
* upstream の `devDependencies` は記録しない。

### 実効 `package.json` `{@overlay-manifest:s-package-json}`

```json
{
  "name": "global-npm-user-manifest",
  "private": true,
  "dependencies": {},
  "devDependencies": {}
}
```

`name`、`private` は固定値です。ncu が読める最小構成とします。

## `syncManifest()`: マージ仕様 `{@overlay-manifest:s-syncmanifest}`

`check`、`update`、`install`、`sync`、`add` (sync 実行時) の前に呼びます。
初回は `SETUP_DIR` を作成し、空の `user-deps.json` を bootstrap します。

`mergeDependencies` / `mergeDevDependencies` は引数のオブジェクトだけを見て、新しいオブジェクトを返します (I/O なし)。

### `dependencies` の優先順位 (高い順) `{@overlay-manifest:s-dependencies}`

1. `user-deps.json` の `dependencies` にキーがある → その range (ピン留め)
2. 実効 package.json の値が前回 upstream と異なる → `global-npm update` 済みとみなし維持
3. それ以外 → 新 upstream の range でオーバーライト (未 update 追従)

### `dependencies` マージ手順 `{@overlay-manifest:s-dependencies-2}`

**フェーズ1: upstream 管理パッケージ**

```
for (name, upstreamRange) in upstream.dependencies:
  if name in userDeps.dependencies:
    merged[name] = userDeps.dependencies[name]     // ピン留め
  else if current[name] exists AND meta.dependencies[name] exists
          AND current[name] !== meta.dependencies[name]:
    merged[name] = current[name]                     // ncu update 済み
  else:
    merged[name] = upstreamRange                   // 未 update → 追従
```

**フェーズ2: upstream にない user 追加分**

```
for (name, range) in userDeps.dependencies:
  if name not in upstream.dependencies:
    merged[name] = range
```

**フェーズ3: レガシー救済と upstream 削除**

```
for (name, range) in current.dependencies:
  if name in merged: continue

  wasUpstream = name in meta.dependencies
  stillUpstream = name in upstream.dependencies

  if wasUpstream AND NOT stillUpstream AND name not in userDeps.dependencies:
    continue   // upstream 削除 → 実効 package.json からも削除

  merged[name] = range   // ユーザー追加分のみ → 維持
```

### `devDependencies` マージ (B 案) `{@overlay-manifest:s-devdependencies-b}`

upstream `devDependencies` は参照しません。`user-deps.json` の `devDependencies` のみが入力源です。

**優先順位**

1. `user-deps.json` の `devDependencies` にキーがある → その range (ピン留め)
2. 実効 package.json が前回 `meta.userDeps.devDependencies` と異なる → ncu update 済みとみなし維持
3. それ以外 → `user-deps` の range を採用

**フェーズ3 (レガシー)**

* `current.devDependencies` にのみ存在し `user-deps` にないキー → 維持 (移行期間の救済)。
* `user-deps` から削除されたキー → 実効 package.json からも削除。

### sync 後の meta 更新 `{@overlay-manifest:s-sync-meta}`

```
meta = {
  upstreamVersion: upstream.version,
  dependencies: { ...upstream.dependencies },
  userDeps: {
    dependencies: { ...userDeps.dependencies },
    devDependencies: { ...userDeps.devDependencies },
  },
}
```

### `--dry-run` `{@overlay-manifest:s-dry-run}`

`global-npm sync --dry-run` はファイルを書き込まず、追加、更新、削除の差分を stderr に表示します。
dry-run でもマージ純関数は同じ入力で走らせ、ファイルへの書き込みだけ行いません。

## CLUI サブコマンド `{@overlay-manifest:s-clui}`

### 一覧 `{@overlay-manifest:s-h020}`

```
global-npm <check|update|install|sync|add|list|upgrade|remove>
```

| サブコマンド | 事前 sync | 操作対象 |
| --- | --- | --- |
| `check` | あり | 実効 package.json → ncu、または `--format json` ([cli-json.md](./cli-json.md)) |
| `update` | あり | 実効 package.json → `ncu -g --format time -u --packageFile` |
| `install` | あり | 実効 package.json の **dependencies のみ** → `npm install -g` |
| `sync` | — | upstream + user-deps → 実効 package.json |
| `add` | 後続 sync | `user-deps.json` に追記 → sync |
| `list` | **なし** | global 実体。`tree` は `npm ls -g --depth=0`、`json` は [cli-json.md](./cli-json.md) |
| `upgrade` | あり | 実効 manifest (と user-deps の同名) の1エントリ → `npm install -g <name>@<concrete>` |
| `remove` | **なし** (編集後 sync) | `user-deps` 削除 → `syncManifest` → (通常) `npm uninstall -g` |

`check`、`update` は実効 package.json の `dependencies` と `devDependencies` の両方を ncu が読みます。
`install` は `dependencies` のみとします (`devDependencies` は global install しない)。
`check --format json` と `list --format json` は stdout に **単一の JSON オブジェクトのみ** を出し、ncu / npm の生テキストを混ぜません。

### `global-npm add <pkg>[@range] [--dev]` `{@overlay-manifest:s-h021}`

| 引数 | 内容 |
| --- | --- |
| `<pkg>` | npm パッケージ名 (スコープ可) |
| `[@range]` | semver range またはバージョン (省略可) |
| `--dev` | `devDependencies` に追加 (省略時は `dependencies`) |

**range 省略時のデフォルト値**

1. **オンライン (デフォルト):** `npm view <pkg> version` で最新版を取得し、`^x.y.z` を設定する。
2. **オフライン、取得失敗時:** `*` にフォールバック。次回 `global-npm check`、`update` で ncu が解決する。

`parseAddSpec` (文字列 → 名前と range) は domain の純関数です。
`resolveDefaultRange` は npm view アダプタを使うため application 側の合成です。

```ts
function resolveDefaultRange(pkgName: string): string {
  const result = runNpmView(pkgName); // adapter

  if (result.status === 0) {
    const version = JSON.parse(result.stdout.trim());
    if (typeof version === 'string' && version) {
      return `^${version}`;
    }
  }

  console.error(
    `Warning: could not resolve latest version for ${pkgName}; using "*".`,
  );
  return '*';
}
```

* 既存キーがある場合はオーバーライト (ピン変更) とする。
* `add` 完了後に `syncManifest()` を実行する。自動 `install` はしない。

### `global-npm upgrade` / `global-npm remove` (v2.4) `{@overlay-manifest:s-upgrade-remove}`

| サブコマンド | domain / application の要点 |
| --- | --- |
| `upgrade` | `parseUpgradeArgs` → 実効 manifest 上の存在確認 → `resolveUpgradeTarget` (ncu または `--to`) → range 更新 → 同名が user-deps にあれば同期 → `npmInstallGlobal` |
| `remove` | `evaluateRemovePolicy` (upstream 正本のみは拒否、`@s2j/global-npm` 拒否) → `removeFromUserDeps` → `syncManifest` → 除非 `--keep-global` で `npmUninstallGlobal` |

`update`+`install` の代替ではなく、**1パッケージ** と **宣言削除** 用です。詳細は [cli.md](./cli.md) をご覧ください。

### usage `{@overlay-manifest:s-usage}`

```
Usage: global-npm <check|update|install|sync|add|list|upgrade|remove>

  check    Check for available updates (ncu -g)
  update   Update version ranges in package.json (ncu -g -u)
  install  Install dependencies globally (npm install -g …)
  sync     Merge upstream + user-deps into materialized package.json
  add      Add a package to user-deps.json (optional: --dev)
  list     List top-level globally installed packages (npm ls -g --depth=0)
  upgrade  Upgrade one package (manifest + global)
  remove   Remove one package from user-deps/manifest and global
```

## サブコマンド実行フロー `{@overlay-manifest:s-h023}`

CLUI エントリは `resolveSetupContext()` でパスを解決し、サブコマンドごとに下記フローに分岐します。
Vite 再構成後も、この流れは application 関数の呼び出し順として維持します。

### 全体分岐 `{@overlay-manifest:s-h024}`

```mermaid
flowchart TD
  START([global-npm 起動]) --> PARSE[argv からサブコマンド取得]
  PARSE --> CTX[resolveSetupContext]
  CTX --> SW{subcommand}

  SW -->|check| FLOW_CHECK
  SW -->|update| FLOW_UPDATE
  SW -->|install| FLOW_INSTALL
  SW -->|sync| FLOW_SYNC
  SW -->|add| FLOW_ADD
  SW -->|list| FLOW_LIST
  SW -->|upgrade| FLOW_UPG
  SW -->|remove| FLOW_RM
  SW -->|未知、未指定| USAGE[usage 表示 `exit code: 1`]

  FLOW_CHECK[prepare → ncu または check json]
  FLOW_UPDATE[prepare → ncu update]
  FLOW_INSTALL[prepare → npm install -g]
  FLOW_SYNC[syncManifest]
  FLOW_ADD[resolveRange → user-deps 更新 → syncManifest]
  FLOW_LIST[tree: npm ls -g / json: buildListJsonPayload]
  FLOW_UPG[prepare → resolveUpgradeTarget → manifest → npm install -g 1件]
  FLOW_RM[policy → user-deps → syncManifest → npm uninstall -g?]
```

### 共通: `prepare()` `{@overlay-manifest:s-prepare}`

`check`、`update`、`install` が呼ぶ共通前処理です。

```mermaid
sequenceDiagram
  participant CLI as global-npm
  participant IO as adapters
  participant S as syncManifest
  participant U as upstream package.json
  participant UD as user-deps.json
  participant M as 実効 package.json
  participant META as .upstream-meta.json

  CLI->>IO: ensureSetupDir()
  Note over IO: SETUP_DIR 未作成なら mkdir<br/>user-deps.json を {} で bootstrap
  CLI->>S: syncManifest(ctx)
  S->>U: read upstream
  S->>UD: read user-deps
  S->>M: read current 実効 package.json
  S->>META: read meta
  S->>S: mergeDependencies + mergeDevDependencies
  S->>M: write 実効 package.json
  S->>META: write meta
  S-->>CLI: { changed, report }
```

### `check`、`update` `{@overlay-manifest:s-check-update}`

```mermaid
sequenceDiagram
  participant U as User
  participant CLI as global-npm
  participant P as prepare
  participant N as ncu
  participant M as 実効 package.json

  U->>CLI: global-npm check
  CLI->>P: prepare()
  P-->>CLI: sync 完了
  CLI->>N: ncu -g --format time --packageFile M
  N-->>U: 更新候補を表示 (package.json 不変)

  U->>CLI: global-npm update
  CLI->>P: prepare()
  P-->>CLI: sync 完了
  CLI->>N: ncu -g --format time -u --packageFile M
  N->>M: dependencies、devDependencies の range を更新
  N-->>U: 結果表示
```

* `check`、`update` は実効 package.json の `dependencies` と `devDependencies` の両方を ncu が読む。
* `update` は実効 package.json のみ変更する。`user-deps.json` と upstream 正本は変更しない。

### `install` `{@overlay-manifest:s-install}`

```mermaid
sequenceDiagram
  participant U as User
  participant CLI as global-npm
  participant P as prepare
  participant M as 実効 package.json
  participant N as npm

  U->>CLI: global-npm install
  CLI->>P: prepare()
  P-->>CLI: sync 完了
  CLI->>M: read dependencies のみ
  Note over CLI: devDependencies は読まない
  CLI->>N: npm install -g name@range …
  N-->>U: global node_modules、bin を更新
```

* `dependencies` が空のときは `No dependencies to install.` で `exit code: 1`。

### `sync`、`sync --dry-run` `{@overlay-manifest:s-sync-sync-dry-run}`

```mermaid
sequenceDiagram
  participant U as User
  participant CLI as global-npm
  participant IO as adapters
  participant S as syncManifest
  participant M as 実効 package.json

  U->>CLI: global-npm sync [--dry-run]
  CLI->>IO: ensureSetupDir()
  CLI->>S: syncManifest(ctx, { dryRun })
  alt dryRun = false
    S->>M: write 実効 package.json + meta
    S-->>U: 差分レポート (任意)
  else dryRun = true
    S-->>U: 追加、更新、削除を stderr 表示のみ
    Note over S,M: ファイル書き込みなし
  end
```

* `sync` 単体では ncu、npm は呼ばない。

### `add` `{@overlay-manifest:s-add}`

```mermaid
sequenceDiagram
  participant U as User
  participant CLI as global-npm
  participant R as resolveDefaultRange
  participant NPM as npm view
  participant UD as user-deps.json
  participant S as syncManifest

  U->>CLI: global-npm add pkg[@range] [--dev]
  CLI->>CLI: 引数解析 (pkg、range、--dev)
  alt range 省略
    CLI->>R: resolveDefaultRange(pkg)
    R->>NPM: npm view pkg version --json
    alt 取得成功
      NPM-->>R: x.y.z
      R-->>CLI: ^x.y.z
    else オフライン、失敗
      R-->>CLI: * (stderr に warning)
    end
  else range 指定あり
    CLI->>CLI: 指定 range を採用
  end
  CLI->>UD: dependencies または devDependencies に追記
  CLI->>S: syncManifest(ctx)
  S-->>U: 完了 (install は自動実行しない)
```

* 既存キーがある場合はオーバーライト (ピン変更)。
* `add` 後の自動 `install` は行わない。ユーザーが `global-npm install` を実行する。

### 定番フロー (ユーザー操作) `{@overlay-manifest:s-h030}`

```mermaid
sequenceDiagram
  participant U as User
  participant CLI as global-npm

  Note over U,CLI: 初回セットアップ
  U->>CLI: add @s2j/docs-linter@^1.0.16
  U->>CLI: install

  Note over U,CLI: 定期更新
  U->>CLI: check
  U->>CLI: update
  U->>CLI: install

  Note over U,CLI: upstream 更新後 (npm update -g @s2j/global-npm 済み)
  U->>CLI: check
  Note over CLI: prepare 内 sync で<br/>未 update 分が新 range に追従
```

## モジュール分割 `{@overlay-manifest:s-h031}`

### 現行 (v2.4) `{@overlay-manifest:s-v2}`

```
bin/global-npm.cjs          # エントリ (サブコマンド振り分け)
lib/
  paths.cjs                 # defaultSetupDir, resolveSetupContext
  pkg-io.cjs                # readJson, writeJson, ensureSetupDir
  sync-manifest.cjs         # mergeDependencies, mergeDevDependencies, syncManifest
  resolve-range.cjs         # resolveDefaultRange (npm view、* フォールバック)
  install-spec.cjs          # toGlobalInstallSpec, resolvePinnedVersion
  resolve-ncu.cjs           # 同梱 ncu パス解決
  parse-format-args.cjs     # check / list の --format
  check-json.cjs            # buildCheckJsonPayload, loadNcuUpgrades
  list-json.cjs             # buildListJsonPayload
  global-ls.cjs             # npm ls -g --json (list json 用)
  spawn-capture.cjs         # spawn ラッパ
  parse-subcommand-args.cjs # upgrade / remove 引数
  upgrade-target.cjs        # resolveUpgradeTarget
  remove-policy.cjs         # evaluateRemovePolicy, removeFromUserDeps
  npm-global.cjs            # npm install -g / uninstall -g (1件)
```

### 今後 (FOP + Vite 草案) `{@overlay-manifest:s-fop-vite}`

| 現行 | 今後の置き場 | レイヤ |
| --- | --- | --- |
| `bin/global-npm.cjs` | `src/cli/` | cli |
| `lib/paths.cjs` | `src/adapters/` | adapters |
| `lib/pkg-io.cjs` | `src/adapters/` | adapters |
| `mergeDependencies` 等 | `src/domain/` | domain (純関数) |
| `syncManifest` | `src/application/` | application |
| `parseAddSpec` | `src/domain/` | domain |
| `resolveDefaultRange` | `src/application/` + npm adapter | application |
| `toGlobalInstallSpec` の文字列化 | `src/domain/` | domain |
| `npm view` / `spawn` | `src/adapters/` | adapters |
| ncu 起動 | `src/adapters/` | adapters |

Entity / Repository / Presenter クラスは置きません。
テストは domain 純関数を優先してユニット化し、adapters は必要なら差し替えます。

### `package.json` (publish) `{@overlay-manifest:s-package-json-publish}`

現行は `bin/`、`lib/` を同梱します。Vite 再構成後は `dist/` を同梱します ([npm-publish.md](./npm-publish.md))。

## 利用フロー `{@overlay-manifest:s-h035}`

### 初回セットアップ `{@overlay-manifest:s-h036}`

```sh
npm install -g @s2j/global-npm
global-npm add @s2j/docs-linter@^1.0.16
global-npm install
```

### upstream 更新後 `{@overlay-manifest:s-upstream}`

```sh
npm update -g @s2j/global-npm
global-npm check
global-npm update
global-npm install
```

### ピン留め `{@overlay-manifest:s-h038}`

`user-deps.json` の `dependencies` に upstream パッケージ名を書くと、upstream 更新後もその range を維持します。

## v2.0.x からの移行 (破壊的変更、実施済み) `{@overlay-manifest:s-v2-x}`

| v2.0.x | v2.1以降 |
| --- | --- |
| setup = package root | setup = `~/.config/global-npm` (Windows: `%APPDATA%\global-npm`) |
| 同梱 `package.json` を直接 ncu | 実効 package.json を ncu |
| 3サブコマンド | 8サブコマンド (`sync`、`add`、`list`、`upgrade`、`remove`、JSON `--format`) |

移行手順は、下記になります。

1. `npm update -g @s2j/global-npm` で v2.1以降に上げる。
2. 追加分を `global-npm add …` で `user-deps.json` に登録する。
3. `global-npm sync` で実効 package.json を生成する。
4. `global-npm install` で global 環境を同期する。

既存のグローバルパッケージは自動ではアンインストールされません。
管理定義の置き場所が `$SETUP_DIR` に移るだけです。

## テスト計画 `{@overlay-manifest:s-h040}`

domain 純関数は I/O なしで検証します。FOP 再構成後も ID と期待は維持します。

### マージ (純関数ユニット) `{@overlay-manifest:s-h041}`

| ID | 観点 | 期待 |
| --- | --- | --- |
| SYNC-01 | user-only `dependencies` | upstream 更新後も維持 |
| SYNC-02 | 未 update の upstream パッケージ | 新 upstream range にオーバーライトする |
| SYNC-03 | `global-npm update` 済み | 実効 package.json 維持 |
| SYNC-04 | `user-deps` による upstream ピン | 最優先で維持 |
| SYNC-05 | upstream 削除 (upstream 管理) | 実効 package.json から削除 |
| SYNC-06 | upstream 削除 (user 追加分) | 維持 |
| SYNC-07 | `user-deps.devDependencies` マージ | 実効 package.json に反映 |
| SYNC-08 | upstream `devDependencies` | 実効 package.json に含まれない |
| SYNC-09 | `user-deps` から devDep 削除 | 実効 package.json からも削除 |
| SYNC-10 | devDep の ncu update 済み | 実効 package.json 維持 |

### range 解決 `{@overlay-manifest:s-range}`

| ID | 観点 | 期待 |
| --- | --- | --- |
| RANGE-01 | `npm view` 成功 | `^x.y.z` を返す |
| RANGE-02 | `npm view` 失敗 (オフライン等) | `*` を返し warning を stderr |

### 仕様準拠 `{@overlay-manifest:s-h043}`

CLI-08、LAY-10、CLI-07、CLI-13〜15、LAY-11〜12、CLI-20〜22を維持します。
ソースパスが `src/` に移ったら、静的確認の対象ファイルを追従します。

### E2E (`.sandbox/`) `{@overlay-manifest:s-e2e-sandbox}`

`GLOBAL_NPM_SETUP_DIR=.sandbox/setup` で `sync` → `install` の一連動作を検証します。

## 関連ドキュメント `{@overlay-manifest:s-h045}`

* [layout.md](./layout.md): `$SETUP_DIR` とソース配置
* [cli.md](./cli.md): サブコマンド契約
* [specs.md](./specs.md): FOP と部分的 Clean Architecture

## ステータス `{@overlay-manifest:s-h046}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/overlay-manifest.md](./archive/v2-specs/overlay-manifest.md)。
