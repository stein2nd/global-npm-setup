# Global npm Package Setup - CLI list サブコマンド

`global-npm list` サブコマンドの詳細仕様です。要点は [cli.md](./cli.md) に反映済みです。

関連: [archive/mod-cli-list/modification.md](./archive/mod-cli-list/modification.md)

## 背景 `{@cli-list:s-h001}`

v2.1までの CLUI は、実効 `package.json` を起点に **更新確認、range 更新、global install** を行うコマンドが中心でした。
一方、ユーザーが「いま global に何が入っているか」を確認するには、毎回 `npm ls -g --depth=0` を直接実行する必要があります。

`global-npm list` は、この確認を CLUI から提供します。
manifest の内容ではなく、**実際に global インストールされている、トップレベルパッケージ** を表示します。

FOP の観点では、`list` はドメイン (マージ) を持たない **読み取り専用アダプタ呼び出し** です。
副作用を起こさないため、`syncManifest()` の前段に置きません。

## 決定事項サマリー `{@cli-list:s-h002}`

| 項目 | 決定 |
| --- | --- |
| サブコマンド名 | `list` |
| 実装 | `npm ls -g --depth=0` を透過実行 (`stdio: 'inherit'`) |
| 事前 `syncManifest()` | **呼ばない** (読み取り専用) |
| 出力 | npm の標準出力を **そのまま** 表示する (加工やフィルターなし) |
| prefix 行 | **省略しない** (1行目の global prefix パスを npm 出力どおり残す) |
| 追加引数 | `--format tree|json` のみ (省略時 `tree`)。未知引数は usage → exit code `1` |
| `json` 出力 | [cli-json.md](./cli-json.md) (`schemaVersion: 1`、`globalPrefix` はルート) |
| `json` exit | 成功 `0`、用法 / 生成不能 `1`、`2` node / npm 未検出、`3` 内部失敗 (ラッパー正規化) |
| `tree` exit | `npm ls` の status を委譲 (変更なし) |
| 定番フロー | **含めない** (`check` → `update` → `install` とは独立) |
| バージョン | v2.2.0に追加。v2.4.0に `--format json` を拡張 |

## 目的と非目的 `{@cli-list:s-h003}`

### 目的 `{@cli-list:s-h004}`

* 現在の Node.js / npm 環境における **global インストール先 (prefix)** を示す。
* トップレベルの global パッケージ一覧を、npm と同じ形式で確認できる。
* macOS (nvm 等)、Windows 11で同一のサブコマンド名を提供する。

### 非目的 (行わない) `{@cli-list:s-h005}`

* 実効 `package.json` との差分表示。
* manifest 管理対象のみに絞った一覧。
* npm 出力の再フォーマット (ツリー記号や prefix 行の加工)。
* `npm ls` の `--depth` 等オプションの透過。
* Presenter 層での整形 (部分的 Clean Architecture でも、ここは npm に委譲する)。

## `$SETUP_DIR` との関係 `{@cli-list:s-setupdir}`

| 概念 | パス例 | `list` で示すか |
| --- | --- | --- |
| 実効 manifest | `$SETUP_DIR/package.json` | 否 (manifest は表示しない) |
| global prefix | `npm prefix -g` 配下 (例: nvm 利用時 `~/.nvm/versions/node/v26.3.0/lib`) | **是** (npm 出力1行目) |

`list` は **「global ってどこ ?」** を npm に委ねて表示します。
`GLOBAL_NPM_SETUP_DIR` の値そのものは出力しません (必要なら別途 `echo $GLOBAL_NPM_SETUP_DIR` 等)。

## コマンド仕様 `{@cli-list:s-h007}`

### `global-npm list` `{@cli-list:s-global-npm-list}`

| 項目 | 内容 |
| --- | --- |
| 目的 | 現在の global 環境にインストールされているトップレベルパッケージを一覧する。 |
| 事前処理 | なし (`syncManifest()` を呼ばない) |
| 実装 | `spawnSync('npm', ['ls', '-g', '--depth=0'], { stdio: 'inherit', shell: win32 })` |
| 副作用 | なし (ファイル読み書きなし) |
| exit code (`tree`) | 子プロセス (`npm`) の status をそのまま返す |
| exit code (`json`) | 上表のラッパー正規化 (`test/list-cli-exit.test.cjs`) |

`--format json` 時は `lib/list-json.cjs` が `npm ls -g --json` を読み、stdout に JSON のみを出します。
Vite 再構成後も、application の `handleList` は format に応じて npm アダプタまたは JSON ビルダを呼びます。
domain モジュールは使いません。

### 出力例 (macOS + nvm) `{@cli-list:s-macos-nvm}`

```
/Users/ユーザー名/.nvm/versions/node/v26.3.0/lib
├── @s2j/docs-linter@1.0.18
├── @s2j/global-npm@2.1.3
├── corepack@0.35.0
…
└── wpapi@1.2.2
```

1行目の prefix パスは **省略しません**。nvm、fnm、Volta 等で Node.js を切り替えた際の切り分けに必要なためです。

### usage への追記 `{@cli-list:s-usage}`

```
Usage: global-npm <check|update|install|sync|add|list|upgrade|remove>
  …
  list     List top-level globally installed packages (npm ls -g --depth=0)
```

## 実行フロー `{@cli-list:s-h011}`

```mermaid
flowchart TD
  START([global-npm list]) --> FMT{--format}
  FMT -->|tree 省略| NPM["npm ls -g --depth=0 inherit"]
  FMT -->|json| JSON[buildListJsonPayload → stdout JSON]
  NPM --> EXIT1[npm exit を委譲]
  JSON --> EXIT0[exit 0 またはラッパー正規化]
```

`check`、`update`、`install` と異なり、`resolveSetupContext` 以降の manifest 操作は行いません。
cli はサブコマンド判定のあと、application → npm adapter に渡します。

## 実装メモ `{@cli-list:s-h012}`

| 場所 | 現行 (v2.2) | 今後 (草案) |
| --- | --- | --- |
| エントリ | `bin/global-npm.cjs` の `case 'list':` | `src/cli` の振り分け → `handleList` |
| npm 起動 (`tree`) | `spawnSync` inherit | `src/adapters` の npm 実行 |
| JSON (`json`) | `lib/list-json.cjs` + `global-ls.cjs` | 同 |
| 新規ドメイン | 不要 | 不要のまま |

仕様準拠テスト (CLI-20〜22、CLI-24、`LIST-JSON-01`、`LIST-CLI-*`) の観点を維持します。

## 仕様準拠テスト `{@cli-list:s-h013}`

| ID | 条件 |
| --- | --- |
| CLI-20 | `list` サブコマンドが `npm ls -g --depth=0` を spawn すること。 |
| CLI-21 | `list` の実装が `syncManifest` / `prepare` を呼ばないこと (ソース静的確認)。 |
| CLI-22 | `usage` 文字列に `list` が含まれること。 |
| CLI-24 | `list --format json` と `buildListJsonPayload` (仕様準拠) |
| LIST-CLI-* | `json` 時の exit code (`test/list-cli-exit.test.cjs`) |

JSON フィールド契約は [cli-json.md](./cli-json.md) をご覧ください。

## 実機確認 (任意) `{@cli-list:s-h014}`

| OS | 確認項目 |
| --- | --- |
| macOS | prefix 行が表示される。一覧が `npm ls -g --depth=0` と一致する。 |
| Windows 11 | 同上 (PowerShell)。 |

## ステータス `{@cli-list:s-h015}`

**確定:** 2026-08-15。`list` の振る舞い契約は v2.2確定済み ([archive/mod-cli-list/](./archive/mod-cli-list/modification.md))。以前の版は [archive/v2-specs/cli-list.md](./archive/v2-specs/cli-list.md)。
