# Global npm Package Setup - CLI JSON ABI

S2J CLI Manager など **外部ツール向け** の JSON 出力です (mod-s-clui / Issue `#9`、`#10`)。

## 共通 `{@cli-json:s-h001}`

| 項目 | 内容 |
| --- | --- |
| `schemaVersion` | 現時点は `1` |
| stdout | 単一の JSON オブジェクトのみ |
| stderr | ログ、prepare — パース対象外 |

`schemaVersion` をインクリメントするときは [CHANGELOG](../CHANGELOG.md) に **破壊的変更** として明記します (v2.4.0で `1` を導入)。

## `global-npm check --format json` `{@cli-json:s-global-npm-check-format-json}`

正本: [Issue #9](https://github.com/stein2nd/global-npm-setup/issues/9)

| フィールド | 説明 |
| --- | --- |
| `command` | `"check"` |
| `setupDir` | 実効 `GLOBAL_NPM_SETUP_DIR` |
| `checkedAt` | UTC (ISO `8601`) |
| `upToDate` | `packages` が空なら `true` |
| `packages[]` | outdated 一覧 (`name` / `current` / `wanted` / `installSpec` 等) |

事前に `syncManifest()` を実行します。人間向け省略時は ncu `--format time` です ([cli.md](./cli.md))。

| exit (json) | 意味 |
| --- | --- |
| `0` | JSON 生成成功 |
| `1` | 用法エラー |
| `2` | setup 作成 / 書き込み失敗、node / npm 未検出 |
| `3` | ncu / 内部エラー |

実装: `lib/check-json.cjs`。検証: `test/check-json.test.cjs`、`CHECK-JSON-02` (`setupDir` = `GLOBAL_NPM_SETUP_DIR` 解決結果)。

## `global-npm list --format json` `{@cli-json:s-global-npm-list-format-json}`

正本: [Issue #10](https://github.com/stein2nd/global-npm-setup/issues/10)

| フィールド | 説明 |
| --- | --- |
| `command` | `"list"` |
| `setupDir` | `resolveSetupContext` の絶対パス (manifest は読まないが、Adapter 切り分け用) |
| `globalPrefix` | `npm prefix -g` 相当 (ルートフィールド) |
| `listedAt` | UTC (ISO `8601`) |
| `packages[]` | トップレベル global (`name` / `version` / `installPath`) |

事前に `syncManifest()` は **呼びません** ([cli-list.md](./cli-list.md))。

| exit (json) | 意味 |
| --- | --- |
| `0` | JSON 生成成功 (0件でも `0`) |
| `1` | 用法エラー |
| `2` | node / npm 未検出 |
| `3` | `npm ls` 失敗か JSON 生成不能 |

実装: `lib/list-json.cjs`、`lib/global-ls.cjs`。検証: `test/list-json.test.cjs`、`test/list-cli-exit.test.cjs`。

## 関連 `{@cli-json:s-related}`

| ドキュメント | 内容 |
| --- | --- |
| [cli.md](./cli.md) | 全サブコマンド、`upgrade` / `remove` (v2.4、JSON 非対応 v1) |
| [overlay-manifest.md](./overlay-manifest.md) | 事前 sync マトリックス、モジュール一覧 |
| [docsMod/mod-s-clui/](../docsMod/mod-s-clui/) | S2J CLI Manager 連携 initiative、100% チェックリスト |