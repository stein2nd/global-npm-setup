# Global npm Package Setup - 実装状況

**Initiative:** mod-s-clui (S2J CLI Manager 連携 CLUI)

| 項目 | 内容 |
| --- | --- |
| 最終更新 | 2026-11-30 |
| npm 版 (候補) | `package.json` → **2.4.0** (npm **latest** は **2.3.0** — publish は [§ゲート外](#status-s-status-gates)) |

## 概要 `{@status:s-h001}`

本ファイルは **mod-s-clui** initiative の実装スナップショットです。CLUI 契約の正本は Issue [#9](https://github.com/stein2nd/global-npm-setup/issues/9)〜[#12](https://github.com/stein2nd/global-npm-setup/issues/12)、索引は [modification.md](./modification.md) です。

## 目的 `{@status:s-h002}`

* フェーズ別の完了度と、**今フォーカスすべき未了** を短時間で把握する。
* **100% 完了条件チェックリスト** で Must を `[x]` / `[ ]` として追跡する。
* [S2J CLI Manager — 外部 CLUI Issue](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#external-clui-issues) と進捗を突き合わせる入口にする。

## 非目的 `{@status:s-h003}`

* [#13](https://github.com/stein2nd/global-npm-setup/issues/13) (Adapter JSON 優先切替) — **S2J CLI Manager 側** の完了条件 ([modification.md §正本の階層](./modification.md) 参照)。
* 完了済み initiative の長期アーカイブ ( [docs/archive/](../../docs/archive/README.md) )。

## 正本との関係 `{@status:s-h004}`

| トピック | 正本 |
| --- | --- |
| v1の CLUI 契約 | Issue `#9`〜`#12` |
| 索引・フェーズ | [modification.md](./modification.md) |
| JSON ABI | [docs/cli-json.md](../../docs/cli-json.md) |
| 利用者向け CLI | [docs/cli.md](../../docs/cli.md)、[usage.md](../../docs/usage.md) |
| 横断進捗 (Adapter UI) | [S2J CLI Manager `docs/status.md`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md) |

**運用:** マイルストーン完了や Issue 受け入れのたびに **最終更新** と [§100% 完了条件チェックリスト](#status-s100) を更新する。

**完了条件列:** `[x]` = 満たし済み、`[ ]` = 未。実装％は当該§の `[x]` 数 ÷ 全項目数。**分母外:** [§ゲート外](#status-s-status-gates) (publish、実機、[#13](https://github.com/stein2nd/global-npm-setup/issues/13) Adapter 追随)。

## 機能一覧 `{@status:s-features}`

| 機能名 | 実装済み/未実装 | 実装％ | 完了条件 (100%) |
| --- | --- | --- | --- |
| Initiative 索引と docs | 完了 | 100 | [§索引と docs](#status-s-status-docs) (5/5) |
| 横断マイルストーン (`#1`–`#6`) | 完了 | 100 | [§横断マイルストーン](#status-s-status-milestones) (6/6) |
| Issue `#9` `check --format json` | 完了 | 100 | [§Issue #9](#status-s-status-issue-9) (4/4) |
| Issue `#10` `list --format` | 完了 | 100 | [§Issue #10](#status-s-status-issue-10) (4/4) |
| Issue `#11` `upgrade` | 完了 | 100 | [§Issue #11](#status-s-status-issue-11) (2/2) |
| Issue `#12` `remove` | 完了 | 100 | [§Issue #12](#status-s-status-issue-12) (1/1) |
| 品質ゲート (ローカル) | 完了 | 100 | [§品質 (ローカル)](#status-s-status-quality) (3/3) |

**Must 合計 (ゲート外除く):** **24項目中24項目** = **100%**。

## 全体進捗 (サマリー) `{@status:s-h001-summary}`

| 区分 | 進捗 | 備考 |
| --- | --- | --- |
| **Must チェックリスト** | **100%** | publish ・ 実機は [§ゲート外](#status-s-status-gates) |
| **フェーズ A – D (`#9`–`#12`)** | **実装済** | CLI + domain テスト |
| **横断マイルストーン #7** | **後続** | npm publish (ゲート外) |
| **横断進捗の正本** | — | [S2J CLI Manager `{@status:s-clui-issue}`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#external-clui-issues) |

> **進捗率の算定**
>
> * 上表の％は [§100% 完了条件チェックリスト](#status-s100) の `[x]` / 全項目 (ゲート外を除く)。
> * Adapter / UI の％は S2J CLI Manager 側（[#13](https://github.com/stein2nd/global-npm-setup/issues/13) 含む）。

## 横断マイルストーン `{@status:s-milestones}`

| # | タスク | 完了条件 | 状態 |
| --- | --- | --- | --- |
| 1 | Issue 同期 | 契約正本= Issue、modification =索引 ([modification.md](./modification.md)) | ✅ |
| 2 | docs 確定 | `cli-json.md` / `cli.md` / `cli-list.md` / `usage` 反映 | ✅ |
| 3 | 実装 A – B | `#9`–`#10`、`json` + `time` / `tree` 回帰 | ✅ |
| 4 | 実装 C – D | `#11`–`#12`、テキスト stdout | ✅ |
| 5 | テスト | Golden、exit code、仕様準拠、人間出力 | ✅ |
| 6 | README / usage | 利用者向け | ✅ |
| 7 | npm publish | v2.4.0の tag | ⬜ ([§ゲート外](#status-s-status-gates)) |

## Issue 対応表 `{@status:s-issue}`

| Issue | フェーズ | 状態 | modification 参照 |
| --- | --- | --- | --- |
| [#9](https://github.com/stein2nd/global-npm-setup/issues/9) | A | ✅ Must 完了 | § `check` — Issue `#9` |
| [#10](https://github.com/stein2nd/global-npm-setup/issues/10) | B | ✅ Must 完了 | § `list` — Issue `#10` |
| [#11](https://github.com/stein2nd/global-npm-setup/issues/11) | C | ✅ Must 完了 | § `upgrade` — Issue `#11` |
| [#12](https://github.com/stein2nd/global-npm-setup/issues/12) | D | ✅ Must 完了 | § `remove` — Issue `#12` |

## 100% 完了条件チェックリスト `{@status:s100}`

[S2J CLI Manager `docs/status.md`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md) 同型。検証は `npm test` / `npm run lint:docs` を正本とする。**publish と実機確認** は [§ゲート外](#status-s-status-gates) に分離し、本リストのぶんぼ外とする。

### Initiative 索引と docs `{@status:s-status-docs}`

* [x] [modification.md](./modification.md) — Issue 索引、フェーズ、Deltas
* [x] [status.md](./status.md) — 実装状況の入口と本チェックリスト
* [x] [docs/cli-json.md](../../docs/cli-json.md) — `check` / `list` JSON ABI
* [x] [docs/cli.md](../../docs/cli.md) / [usage.md](../../docs/usage.md) / README — 利用者向け (`upgrade` / `remove` 含む)
* [x] `npm run lint:docs` が `docsMod/**/*.md` を対象に含む

### 横断マイルストーン (`#1`–`#6`) `{@status:s-status-milestones}`

* [x] マイルストーン1: Issue 同期 (契約正本= Issue)
* [x] マイルストーン2: docs 確定 (`cli-json` / `cli` / `cli-list` / `usage`)
* [x] マイルストーン3: 実装フェーズ A – B (`#9` / `#10`)
* [x] マイルストーン4: 実装フェーズ C – D (`#11` / `#12`)
* [x] マイルストーン5: テスト (仕様準拠 CLI-23〜26、domain Golden、`LIST-CLI-*`)
* [x] マイルストーン6: README / usage

### Issue `#9` `check` `{@status:s-status-issue-9}`

* [x] `docs/cli.md` / `docs/usage.md` に `--format json` を追記
* [x] Golden: `test/fixtures/check-json-*.json` + spec-compliance (CLI-23/24)
* [x] `schemaVersion` 導入と将来インクリメント時の CHANGELOG 運用 ([cli-json.md](../../docs/cli-json.md)、CHANGELOG v2.4.0)
* [x] `GLOBAL_NPM_SETUP_DIR` 上書き時 `setupDir` が JSON に反映 (`CHECK-JSON-02`、`LIST-CLI-01`)

### Issue `#10` `list` `{@status:s-status-issue-10}`

* [x] `docs/cli-list.md` に `--format tree|json` (事前 sync なし維持)
* [x] Golden: `LIST-JSON-01` + spec-compliance CLI-24
* [x] `globalPrefix` がルートフィールドであること (パッケージ行ではない)
* [x] `json` の exit 正規化 (`0` 成功、用法エラー `1`) — `LIST-CLI-02` / `LIST-CLI-03` (`tree` は npm 委譲のため実機はゲート外)

### Issue `#11` `upgrade` `{@status:s-status-issue-11}`

* [x] `docs/cli.md` にサブコマンド追加 (usage 行数・サブコマンド数の更新)
* [x] domain 純関数 + spec-compliance CLI-25 (spawn は adapters)

### Issue `#12` `remove` `{@status:s-status-issue-12}`

* [x] `docs/cli.md` に `remove` 追記 (`add` と対称) + spec-compliance CLI-26 + `remove-policy` テスト

### 品質 (ローカル) `{@status:s-status-quality}`

* [x] `npm test` がローカルで緑 (仕様準拠レポート含む)
* [x] `npm run lint:docs` が緑
* [x] CHANGELOG **v2.4.0**、`package.json` version **2.4.0** (PUB-02)

## ゲート外 (後続) `{@status:s-status-gates}`

**100% 分母外。** 未完了でも [§100% 完了条件](#status-s100) の Must は **100%** のままとする。

| # | 内容 | 備考 |
| --- | --- | --- |
| G1 | マイルストーン7: **npm publish** v2.4.0 (tag、registry、post-release 自己参照) | PUB-02 / CHANGELOG 準備済 |
| G2 | Issue `#9`: macOS / Windows 11 **実機** で `setupDir` 再確認 | サンドボックスで [`CHECK-JSON-02`](../../test/check-json.test.cjs) 済 |
| G3 | Issue `#10`: `tree` モードの exit code が npm 委譲どおりであること (**実機**) | `json` は `LIST-CLI-*` で検証済 |
| G4 | Issue `#11`: upgrade 後 `check` / user-deps 再 sync (**実機**、fixture 拡張余地あり) | |
| G5 | Issue `#12`: remove 後 `list` / `check` / `--keep-global` (**実機**、Windows 11 / nvm) | |
| G6 | Issue `#9`〜`#12` の GitHub **受け入れクローズ** | 実機ゲート完了後 |
| G7 | [#13](https://github.com/stein2nd/global-npm-setup/issues/13) Adapter JSON 優先 | S2J CLI Manager 側 |

## 補足 `{@status:s-h009}`

### ローカル検証メモ (2026-11-30) `{@status:s-h010}`

| 確認項目 | 結果 |
| --- | --- |
| Must チェックリスト | **24/24 = 100%** (publish、実機はゲート外) |
| 実装 | Phase A – D + `LIST-CLI-*` exit テスト |
| バージョン | `package.json` **2.4.0** (publish は G1) |

### 既知の前提 `{@status:s-h011}`

* ランタイム Node **≥22.22.2** (`engines`、npm **latest** 2.3.0時点)。
* v2.2までのサブコマンド契約は維持。`list` は **事前 sync なし**、`check` は **事前 sync あり**([modification.md](./modification.md) マトリックス)。