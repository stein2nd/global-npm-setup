# Global npm Package Setup - Modification

**mod-s-clui** — S2J CLI Manager 連携向け CLUI 拡張の **索引・未決事項・横断タスク** です。

**v1契約の正本:** GitHub Issue [#9](https://github.com/stein2nd/global-npm-setup/issues/9)〜[#12](https://github.com/stein2nd/global-npm-setup/issues/12)。本ファイルと Issue の差分は **Deltas** のみ記載します。確定後は [docs/cli-json.md](../../docs/cli-json.md)(新規) に昇格し、[docs/cli.md](../../docs/cli.md) / [docs/cli-list.md](../../docs/cli-list.md) に利用者向け行を追記します。

## 用語 `{@modification:s-h001}`

| 用語 | 意味 |
| --- | --- |
| 実効 `package.json` | `$SETUP_DIR/package.json`(overlay マージ後。コード上は materialized) |
| `syncManifest()` | 実効 `package.json` を再生成する内部処理 (利用者向けサブコマンド名は `sync`) |
| `setupDir` | `GLOBAL_NPM_SETUP_DIR` 解決後の絶対パス (JSON ルートのフィールド名) |
| `globalPrefix` | `npm prefix -g` 相当 (`list` JSON ルート。**パッケージ行のフィールドではない**) |

表記は **S2J CLI Manager** に統一します。

## 正本の階層 `{@modification:s-h002}`

| 層 | 場所 |
| --- | --- |
| v1の CLUI 契約 | Issue `#9`〜`#12` |
| 本 initiative | 本ファイル + [status.md](./status.md)(タスク、Issue 別受け入れ) |
| 横断進捗％ | [S2J CLI Manager status.md — `{@status:s-clui-issue}`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#external-clui-issues)(見出しタグ変更に注意) |
| Adapter 消費側 | [global-npm-adapter-implementation-memo.md](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/global-npm-adapter-implementation-memo.md) |
| 下流追随 | [global-npm-setup#13](https://github.com/stein2nd/global-npm-setup/issues/13) — **リポジトリは global-npm-setup、実装は S2J CLI Manager が Adapter で追随**(本 initiative の完了条件に含めない) |

**運用:** Adapter 列 (下表) は **索引用**。CLI 契約は Issue / 左列が正です。

## GitHub Issue (CLUI 先行) `{@modification:s-github-issue-clui}`

| Issue | CLI 契約 (正本) | Adapter 索引 (S2J CLI Manager) |
| --- | --- | --- |
| [#9](https://github.com/stein2nd/global-npm-setup/issues/9) | `check [--format time\|json]` | `NpmCheckParser` / Refresh merge |
| [#10](https://github.com/stein2nd/global-npm-setup/issues/10) | `list [--format tree\|json]` | `NpmListParser` / Installed 一覧 |
| [#11](https://github.com/stein2nd/global-npm-setup/issues/11) | `upgrade <name> [--to <semver>] [--dev]`(v1はテキスト stdout) | `runUpgradePackage` |
| [#12](https://github.com/stein2nd/global-npm-setup/issues/12) | `remove <name> [--dev] [--keep-global]`(v1はテキスト stdout) | `runUninstallGlobal` |

## 実装フェーズ (依存順) `{@modification:s-h004}`

Cli Manager [status.md](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md) と同型です。

| フェーズ | Issue | 内容 | v1stdout |
| --- | --- | --- | --- |
| A | `#9` | `check --format json` | `time` 互換 + `json` |
| B | `#10` | `list --format json` | `tree` 互換 + `json` |
| C | `#11` | 単体 `upgrade` | テキスト (`--format json` は `#13` 連動または後続) |
| D | `#12` | `remove` | テキスト (同上) |

## 事前 `syncManifest()` マトリックス `{@modification:s-syncmanifest}`

| サブコマンド | 事前 `syncManifest()` | 備考 |
| --- | --- | --- |
| `check`(`time` / `json`) | **あり** | prepare / sync は stderr (`#9`) |
| `list`(`tree` / `json`) | **なし** | [cli-list.md](../../docs/cli-list.md) 維持。`setupDir` は JSON 参照用のみ |
| `upgrade` | **あり** | `#11` |
| `remove` | **なし** (user-deps 削除 **後** sync) | `#12` |
| `update` / `install` | **あり** | 既存どおり |
| `sync` / `add` | 契約どおり | 既存どおり |

## JSON 共通 (`check` / `list` の `json` 時) `{@modification:s-json-check-list-json}`

| 項目 | 契約 |
| --- | --- |
| stdout | **JSON の1オブジェクトのみ**(ncu / npm 生テキストを混ぜない) |
| stderr | ログ、prepare、子プロセス診断 — **パース対象にしない** |
| `schemaVersion` | 現時点は常に `1`([ #9 ](https://github.com/stein2nd/global-npm-setup/issues/9)、[ #10 ](https://github.com/stein2nd/global-npm-setup/issues/10)) |
| Golden | `test/fixtures/check-json-*.json` 等 (#9受け入れ条件) |

### サブコマンド別 `--format` `{@modification:s-format}`

| サブコマンド | 省略時 (現行互換) | 追加値 | 人間モードの委譲先 |
| --- | --- | --- | --- |
| `check` | `time` | `json` | ncu `--format time`(**`tree` は不可**) |
| `list` | `tree` | `json` | `npm ls -g --depth=0` 透過 (**`time` は不可**) |

## `check` — Issue `#9` `{@modification:s-check-issue}`

* **正本:** [#9](https://github.com/stein2nd/global-npm-setup/issues/9)(スキーマ全文・サンプル JSON)
* **要約:** ルートに `command: "check"`、`setupDir`、`checkedAt`、`upToDate`、`packages[]`(`name` / `current` / `wanted` / `publishedAt?` / `installSpec?`)
* **exit code (`time` と `json` で同一):** `0` 完了 (outdated ありでも0)、`1` 用法エラー、`2` sync / prepare 失敗、`3` ncu 失敗か JSON 生成不能
* **`time` モード:** ncu / npm の exit を **委譲**(現行互換)。**`json` モード:** 上表どおり **ラッパーが正規化**

## `list` — Issue `#10` `{@modification:s-list-issue}`

* **正本:** [#10](https://github.com/stein2nd/global-npm-setup/issues/10)
* **要約:** ルートに `command: "list"`、`setupDir`、`globalPrefix`(旧テキスト1行目相当)、`listedAt`、`packages[]`(`name` / `version` / `installPath?`、v1は `null` 可)
* **exit code (`tree` と `json` で同一):** `0` 成功 (0件でも0)、`1` 用法エラー、`2` node / npm 未検出、`3` `npm ls` 失敗か JSON 生成不能
* **`tree` モード:** npm の exit を委譲。**`json` モード:** ラッパー正規化
* **契約変更:** [cli-list.md](../../docs/cli-list.md) の「追加引数なし」は **`--format` 追加で更新** (タスク `#2`)

## `upgrade` — Issue `#11` (v1) `{@modification:s-upgrade-issue-v1}`

```sh
global-npm upgrade <name> [--to <semver>] [--dev]
```

| 項目 | 内容 |
| --- | --- |
| 目的 | 指定1パッケージの global 実体と実効 `package.json` (必要なら user-deps) を整合 |
| 非目的 | manifest 未登録の野良 global のみ更新、全件 `update`+`install` の代替 |
| `update` との関係 | **`update` は全件 ncu `-u` のまま**。新規は **`upgrade` のみ** 単体用。usage の並びは `check` → `update` → `install` → `upgrade` → `remove` 案 |
| 処理順 (application) | `#11` 記載どおり: `syncManifest()` → 存在検証 → 目標版確定 → 実効 manifest の当該 range のみ更新 → user-deps 同期 → `npm install -g <name>@<concrete>` |
| overlay | [overlay-manifest.md](../../docs/overlay-manifest.md) |
| stdout | v1 **人間向けサマリ**(`--format json` は本 initiative 外。`#13` または後続) |
| exit code | `0` 完了、`1` 用法 / manifest 未管理、`2` sync 書き込み失敗、`3` ncu / npm 失敗、`4` 版解決不能 |

## `remove` — Issue `#12` (v1) `{@modification:s-remove-issue-v1}`

```sh
global-npm remove <name> [--dev] [--keep-global]
```

| 項目 | 内容 |
| --- | --- |
| 目的 | `add` の逆。宣言削除 + (通常) global アンインストール |
| 処理順 | `user-deps.json` から削除 → `syncManifest()` → 除非 `--keep-global` で `npm uninstall -g` |
| エッジ (v1方針) | upstream 正本のみ、user-deps なしの管理対象は **削除拒否 + usage 案内** (`#12`)。global にないが manifest にある → sync のみで `0`(冪等)。global に有り manifest になし → **拒否** (`--force` は v2候補) |
| `@s2j/global-npm` | `#12`「仕様で決める」に合流 (ガード方針は Issue 確定時に Deltas に) |
| stdout | v1テキスト (削除サマリ) |
| exit code | `0` 完了 (冪等含む)、`1` 用法 / ポリシー拒否、`2` user-deps / manifest 書き込み失敗、`3` `npm uninstall` 失敗 |

## 非目標 (S2J CLI Manager 側) `{@modification:s-s2j-cli-manager}`

Maintenance Store との三軸 merge、ワークスペース UI、Store 永続化は S2J CLI Manager の責務です。本ツールは CLUI 契約と global / 実効 `package.json` の整合を提供します。

## Deltas (Issue 正本との差分メモ) `{@modification:s-deltas-issue}`

| 項目 | 内容 |
| --- | --- |
| global-Composer-setup | `list` は [ #4 ](https://github.com/stein2nd/global-composer-setup/issues/4) 等で npm と対称。**`tree` \| `json` 命名をそろえる** (ずれる場合のみ、ここに理由を書く) |
| `@s2j/global-npm` remove | 未決。`#12` 受け入れと同時に確定 |

(差分がないときは本表を空のままにし、Issue を正本とする)

## 確定先ドキュメント (方針固定) `{@modification:s-h014}`

| ファイル | 内容 |
| --- | --- |
| [docs/cli-json.md](../../docs/cli-json.md) | JSON ABI 専用 (`#9` / `#10`。`schemaVersion`、フィールド、exit code) |
| [docs/cli.md](../../docs/cli.md) | サブコマンド行、`upgrade` / `remove`、共通 `--format` 導線 |
| [docs/cli-list.md](../../docs/cli-list.md) | `list [--format tree\|json]`、事前 sync なし |
| [docs/usage.md](../../docs/usage.md) | 利用シナリオ |
| [docs/specs.md](../../docs/specs.md) | 一覧に `cli-json.md` を1行追加 |

## 版番号候補 (非破壊の追加を前提) `{@modification:s-h015}`

| リリース | 範囲 |
| --- | --- |
| **v2.4.0** (準備済み) | フェーズ A – D 一式 (`#9`–`#12`)、`--format json` + `upgrade` / `remove` |
| 次版以降 | `#13` 追随、JSON の `upgrade` / `remove` (未決) |

CHANGELOG **v2.4.0** に集約。publish は [status ゲート外 G1](./status.md#status-s-status-gates)。

## 横断マイルストーン (残タスク) `{@modification:s-h016}`

| # | タスク | 概要 | 状態 |
| --- | --- | --- | --- |
| 1 | Issue 同期完了 | 実装に着手可能な状態 (本ファイル=索引、契約= Issue)。**Deltas のみ未決** | ✅ |
| 2 | 仕様書 (docs) | 上記確定先 + overlay-manifest / layout / install 等に v2.4反映 | ✅ |
| 3 | 実装フェーズ A – B | `check` / `list` の `json` + 人間モード回帰 | ✅ |
| 4 | 実装フェーズ C – D | `upgrade` / `remove`(v1テキスト) | ✅ |
| 5 | テスト | Golden JSON、exit code、仕様準拠の項目、人間向け出力の回帰 | ✅ (Must) |
| 6 | README / usage | 利用者向け | ✅ |
| 7 | npm publish | フェーズごとに tag (候補 v2.4 / v2.5) + post-release 自己参照 | ⬜ ([status ゲート外](./status.md#status-s-status-gates)) |

Issue 別の受け入れと Must 合計は [status.md §100% 完了条件チェックリスト](./status.md#status-s100) を正本とする。

## 確定時の移行 `{@modification:s-h017}`

1. [status.md](./status.md) と Issue チェックリストを完了にする。
2. `docs/specs.md` に `cli-json.md` を追加する。
3. `docsMod/mod-s-clui/` を [docs/archive/mod-s-clui/](../../docs/archive/) に退避 (完了版 `@s2j/global-npm@x.y.z` を記録)。

## ベストプラクティス (運用) `{@modification:s-h018}`

1. **契約変更は Issue か `docs/cli-json.md` で行い**、modification は Deltas に追記だけする。
2. **実装はフェーズ順** (A、B、C、D)。`#11` / `#12` は `#9` の `installSpec` / `wanted` と接続しやすい。
3. **テスト:** ドメインは純関数、spawn は adapters。JSON は fixture + スナップショット。
4. **#13:** Adapter 切替は S2J CLI Manager 側。本リポジトリでは CLUI を先に merge / publish する。
