# Global npm Package Setup - CLI

Global Package Setup シリーズ (npm 実装) の CLUI 仕様です。

## 位置付け `{@cli:s-h001}`

`global-npm` は **CLUI ユーティリティ** です。対話 TUI や GUI は持ちません。
macOS、Windows 11で同一のサブコマンドを提供します。

v2.1以降は **overlay manifest** を採用します。
`check`、`update`、`install` は実効 `package.json` を操作します ([layout.md](./layout.md))。

install の実装は **C 型 (列挙 → 明示 `npm install -g`)** とします。詳細は [install.md](./install.md) をご覧ください。

内部構造は [specs.md](./specs.md) の方針に従います。

* FOP + Clean Coding (ドメインは純関数、副作用はアダプタ)。
* Clean Architecture のフルセットは使わず、domain / application / adapters / cli の依存の向きだけ借りる。
* ビルドは Vite。公開されるコマンド契約は変えない。

## コマンド一覧 `{@cli:s-h002}`

```
global-npm check    # グローバルパッケージの更新確認 (ncu)
global-npm update   # package.json のバージョン範囲を更新 (ncu -u)
global-npm install  # dependencies を列挙して npm install -g を実行
global-npm sync     # upstream + user-deps → 実効 package.json を再生成
global-npm add      # user-deps.json にパッケージを追記
global-npm list     # global にインストール済み pkg を一覧 (--format tree|json)
global-npm upgrade  # 1パッケージの manifest + global 更新 (--to / --dev)
global-npm remove   # user-deps 削除 + sync + (通常) global アンインストール
```

## 各サブコマンドの仕様 `{@cli:s-h003}`

v2.2のコア契約を維持しつつ、v2.4で JSON ABI と単体 `upgrade` / `remove` を追加しました。
実装ファイルの置き場所は、今後 Vite / FOP 再構成で変わる可能性があります。

### 共通: 事前 sync `{@cli:s-sync}`

| サブコマンド | 事前 `syncManifest()` | 備考 |
| --- | --- | --- |
| `check` (`time` / `json`) | **あり** | `prepare()` |
| `update` / `install` | **あり** | `prepare()` |
| `upgrade` | **あり** | `prepare()` |
| `list` (`tree` / `json`) | **なし** | [cli-list.md](./cli-list.md) |
| `remove` | **なし** | user-deps 削除の **後** に `syncManifest()` |
| `sync` / `add` | 契約どおり | `add` は追記後 sync |

詳細なマトリックスは [overlay-manifest.md](./overlay-manifest.md#overlay-manifest-s-clui) をご覧ください。

### `global-npm check` `{@cli:s-global-npm-check}`

| 項目 | 内容 |
| --- | --- |
| 目的 | 管理対象パッケージに利用可能な更新があるか確認する。 |
| 事前処理 | `syncManifest()` |
| 実装 | 同梱 `npm-check-updates` を優先起動し、`-g --format time --packageFile <materialized>/package.json`。`--format json` は [cli-json.md](./cli-json.md) |
| 副作用 | 実効 package.json は sync により更新されうる。ncu 自体は check 時に range を書き換えない。 |
| v1相当 | `npm run ncu:check` |

`--format time` により各パッケージの公開日時を表示します。
実効 package.json の `dependencies` と `devDependencies` の両方を ncu が読みます。

### `global-npm update` `{@cli:s-global-npm-update}`

| 項目 | 内容 |
| --- | --- |
| 目的 | 実効 package.json のバージョン範囲を、最新に書き換える。 |
| 事前処理 | `syncManifest()` |
| 実装 | 同梱 `npm-check-updates` を優先起動し、`-g --format time -u --packageFile <materialized>/package.json` |
| 副作用 | 実効 package.json を更新する。`user-deps.json` と upstream 正本は変更しない。 |
| v1相当 | `npm run ncu:update` |

### `global-npm install` `{@cli:s-global-npm-install}`

| 項目 | 内容 |
| --- | --- |
| 目的 | 実効 package.json の `dependencies` を **各々トップレベルの global pkg** としてインストールする。 |
| 事前処理 | `syncManifest()` |
| 実装 | C 型: 実効 package.json の `dependencies` を読み、range を `npm view` で具体 version に解決して `npm install -g <name>@<version>…` |
| 副作用 | グローバル node_modules、`{prefix}/bin` を更新。 |
| v1相当 | `ncu:install` の install 部分 |

`devDependencies` は install 対象外です ([install.md](./install.md))。

#### 定番フロー `{@cli:s-h008}`

```sh
global-npm check
global-npm update
global-npm install
```

### `global-npm sync` `{@cli:s-global-npm-sync}`

| 項目 | 内容 |
| --- | --- |
| 目的 | upstream + `user-deps.json` → 実効 package.json を再生成する。 |
| 実装 | `syncManifest()` |
| 副作用 | `$SETUP_DIR/package.json` と `.upstream-meta.json` を更新。 |
| オプション | `--dry-run`: ファイル書き込みなし。差分を stderr に表示。 |

ncu、npm は呼びません。マージ判断そのものはドメインの純関数です。

### `global-npm add <pkg>[@range] [--dev]` `{@cli:s-h010}`

| 項目 | 内容 |
| --- | --- |
| 目的 | `user-deps.json` にパッケージを追記し、sync する。 |
| `--dev` | `devDependencies` に追加 (省略時は `dependencies`)。 |
| range 省略 | `npm view <pkg> version` → `^x.y.z`。失敗時は `*` にフォールバック。 |
| 副作用 | `user-deps.json` 更新 → `syncManifest()`。自動 `install` はしない。 |

```sh
global-npm add @s2j/docs-linter@^1.0.16
global-npm add typescript --dev
global-npm add lodash          # npm view で ^x.y.z を自動設定
```

### `global-npm upgrade <name> [--to <semver>] [--dev]` `{@cli:s-global-npm-upgrade}`

| 項目 | 内容 |
| --- | --- |
| 目的 | 指定1パッケージの実効 `package.json` (必要なら `user-deps.json`) と global 実体を、あるバージョンにそろえる。 |
| 事前処理 | `syncManifest()` を実行 (`prepare` と同様)。 |
| `--to` | 省略時は `check` と同様 ncu で当該 pkg の更新候補を採用。指定時は registry 上に存在する版を解決。 |
| `--dev` | `devDependencies` 側を対象にする。 |
| 副作用 | 実効 `package.json`、該当時 `user-deps.json`、`npm install -g <name>@<concrete>`。 |
| exit code | `0` 完了、`1` 用法 / manifest 未管理、`2` 書き込み失敗、`3` ncu / npm 失敗、`4` バージョン解決不能 |

全件の range 更新は `update`、global 一括反映は `install` のままです。単体だけ上げるときに使います。

```sh
global-npm upgrade typescript
global-npm upgrade eslint --to 9.0.0
global-npm upgrade typescript --dev
```

### `global-npm remove <name> [--dev] [--keep-global]` `{@cli:s-global-npm-remove}`

| 項目 | 内容 |
| --- | --- |
| 目的 | `add` の逆。`user-deps.json` から削除し `syncManifest()` 後、通常は `npm uninstall -g` する。 |
| 事前処理 | `syncManifest()` は **呼ばない** (削除後に sync)。 |
| `--keep-global` | manifest / user-deps だけ更新し、global からは落とさない。 |
| ポリシー | upstream 正本のみで user-deps にないパッケージは **拒否** (`exit 1`)。`@s2j/global-npm` の remove も拒否。 |
| exit code | `0` 完了 (冪等含む)、`1` 用法 / ポリシー拒否、`2` 書き込み失敗、`3` `npm uninstall` 失敗 |

```sh
global-npm remove typescript
global-npm remove eslint --dev
global-npm remove lodash --keep-global
```

### `global-npm list` `{@cli:s-global-npm-list}`

| 項目 | 内容 |
| --- | --- |
| 目的 | 現在の global 環境にインストールされているトップレベルパッケージを一覧する。 |
| 事前処理 | なし (`syncManifest()` を呼ばない) |
| 実装 | `npm ls -g --depth=0` を透過実行 (`stdio: 'inherit'`) |
| 副作用 | なし |
| exit code | 子プロセス (`npm`) の status をそのまま返す |

npm 出力1行目の **global prefix パス** は省略しません (nvm 等での切り分けに必要)。
定番フロー (`check` → `update` → `install`) には含めません。詳細は [cli-list.md](./cli-list.md) をご覧ください。

## CLUI 実装 `{@cli:s-clui}`

### レイヤ分担 (部分的 Clean Architecture) `{@cli:s-clean-architecture}`

| レイヤ | 責務 | 例 |
| --- | --- | --- |
| cli | argv の解釈、usage、exit code | 未知サブコマンド → usage → `exit 1` |
| application | サブコマンド相当のユースケース関数 | `handleCheck`、`handleInstall` |
| domain | 純関数 | `mergeDependencies`、`parseAddSpec` |
| adapters | fs、spawn、パス、ncu / npm 起動 | `readJson`、`runNcu`、`runNpm` |

フルセットの Controller / Presenter / Gateway クラスは置きません。
CLUI なので「表示」は stdout / stderr の `inherit` か、短いメッセージにとどめます。

### ツールチェイン `{@cli:s-h014}`

| 項目 | 現行 (v2.2) | 今後 (草案) |
| --- | --- | --- |
| 言語 | Node.js (CommonJS) | TypeScript。Vite が Node 向けにビルド |
| エントリ | `bin/global-npm.cjs` | `src/cli/main.ts` → `dist/global-npm.js` |
| ライブラリ | `lib/*.cjs` | `src/domain`、`src/application`、`src/adapters` |
| shebang | `#!/usr/bin/env node` | ビルド成果に付与 |
| 引数解析 | サブコマンド8つ。未知の引数は usage 表示して `exit code: 1` | 同じ契約。CLI フレームワークは必須にしない |
| 子プロセス | `child_process.spawnSync` | adapters に閉じる。Windows では `shell: true` |
| JSON 処理 | `fs` + `JSON.parse` (**jq 不要**) | 同じ。I/O は adapters |

### usage `{@cli:s-usage}`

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

## setup ディレクトリの解決 `{@cli:s-setup}`

| 項目 | 内容 |
| --- | --- |
| upstream 正本 | パッケージ root の `package.json` |
| 実効 package.json | `$SETUP_DIR/package.json` |
| デフォルト `$SETUP_DIR` | `~/.config/global-npm`。Windows 11では `%APPDATA%\global-npm` |
| 上書き | `GLOBAL_NPM_SETUP_DIR` |

パス解決は環境に依存するため **adapters** に置きます。
返る `SetupContext` はイミュータブルなプレーンオブジェクトです。

```ts
const setupDir = path.resolve(
  process.env.GLOBAL_NPM_SETUP_DIR?.trim() || defaultSetupDir(),
);
```

## サブコマンド実行フロー `{@cli:s-h017}`

詳細なシークェンス図は [overlay-manifest.md](./overlay-manifest.md#サブコマンド実行フロー) をご覧ください。

```mermaid
flowchart TD
  START([global-npm 起動]) --> CTX[resolveSetupContext]
  CTX --> SW{subcommand}
  SW -->|check、update、install| PREP[prepare → syncManifest]
  PREP --> ACT[ncu または npm install -g]
  SW -->|sync| SYNC[syncManifest]
  SW -->|add| ADD[resolveRange → user-deps → syncManifest]
  SW -->|list| LIST[npm ls -g --depth=0]
```

`list` 以外は application が domain (merge) と adapters (I/O) を組み合わせます。
`list` は読み取り専用のため、manifest ドメインを通さず npm アダプタだけを呼びます。

## 廃止するもの `{@cli:s-h018}`

| v1 | v2以降 |
| --- | --- |
| `~/bin/global-npm` (Zsh) | 廃止 |
| `install-global.zsh` | 廃止 |
| `ncu:install` 内 `jq` | 列挙 (C 型) に置換 |
| package root = setup (v2.0.x) | overlay manifest (v2.1) |

`package.json` の `scripts` (`ncu:check` 等) は開発・デバッグ用として残してもよいが、ユーザー向け入口は CLUI に一本化します。

## 関連ドキュメント `{@cli:s-h019}`

* [specs.md](./specs.md): FOP と部分的 Clean Architecture
* [cli-list.md](./cli-list.md): `list` の詳細
* [install.md](./install.md): C 型 install
* [overlay-manifest.md](./overlay-manifest.md): マージと実行フロー
* [layout.md](./layout.md): `$SETUP_DIR` とソース配置

## ステータス `{@cli:s-h020}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/cli.md](./archive/v2-specs/cli.md)。
