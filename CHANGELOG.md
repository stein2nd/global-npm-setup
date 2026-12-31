# Global npm Package Setup - CHANGELOG

## Unreleased

## v2.4.5: 2026-12-31

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.4.0のまま)。JSON ABI `schemaVersion: 1` は据え置き
* LICENSE の GPL テンプレートを置き換え、著作権 (C) `2026 Koutarou ISHIKAWA` とプログラム名を明記 (tarball 同梱)

### リポジトリ整備 (tarball 非同梱)

* devDependencies: `@s2j/docs-linter` ^1.0.44
* PUB-02を `2.4.5` に追従

## v2.4.4: 2026-12-31

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.4.0のまま)。JSON ABI `schemaVersion: 1` は据え置き

### リポジトリ整備 (tarball 非同梱)

* `scripts/sync-package-lock-version.mjs` と `version:check:lock` / `version:sync:lock` — `package.json` の `version` と `package-lock.json` ルートバージョンの同期・検証 (リリース前の取りこぼし防止)
* `eslint.config.mjs`: `**/*.mjs` を lint 対象に追加
* manifest / devDependencies を `ncu -u` で追従 (`textlint` ^16.2.6、`@s2j/docs-linter` ^1.0.42、`globals` ^17.15.1)
* PUB-02を `2.4.4` に追従

## v2.4.3: 2026-12-21

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.4.0のまま)。JSON ABI `schemaVersion: 1` は据え置き

### リポジトリ整備 (tarball 非同梱)

* `.gitignore`: `.cursor/` のローカル用ファイルを除外し、共有する `.cursor/rules/` のみ追跡対象に整理
* PUB-02を `2.4.3` に追従

## v2.4.2: 2026-12-21

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.4.0のまま)。JSON ABI `schemaVersion: 1` は据え置き

### リポジトリ整備 (tarball 非同梱)

* manifest / devDependencies を `ncu -u` で追従 (`run` ^3.0.0、`@s2j/docs-linter` ^1.0.41、`eslint` ^10.17.0、`prettier` ^3.10.3、`@typescript/native` ^7.1.2)
* PUB-02を `2.4.2` に追従

## v2.4.1: 2026-12-09

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.4.0のまま)

### リポジトリ整備 (tarball 非同梱)

* README に `--format json`、`upgrade` / `remove` など v2.4追加 CLI を反映
* `test/spec-compliance.test.cjs`: 仕様準拠レポート (`docsMod/test-results.md`) の生成文言を textlint 準拠にし、`lint-docs` CI を修正
* `lint:docs` 対象を整理 (`docsMod/status.md` / `modification.md` のみ。自動生成 `test-results.md` は `npm test` で更新)
* mod-s-clui 完了記録を `docs/archive/mod-s-clui/` に退避。GitHub Issue `#9`–`#12` を close
* PUB-02を `2.4.1` に追従

## v2.4.0: 2026-11-30

### パッケージ本体

* `global-npm check --format json` / `list --format tree|json` (S2J CLI Manager 連携、Issue `#9` / `#10`)
* JSON ABI **`schemaVersion: 1`** を導入 ([cli-json.md](./docs/cli-json.md))。`schemaVersion` を上げるときは CHANGELOG に破壊的変更を明記する
* `global-npm upgrade <name> [--to <semver>] [--dev]` — 単体パッケージの manifest + global 更新 (Issue `#11`)
* `global-npm remove <name> [--dev] [--keep-global]` — user-deps 削除と (通常) global アンインストール (Issue `#12`)
* 新規 lib: JSON 出力、`upgrade` / `remove` 用ポリシー、引数解析、npm spawn adapters

### リポジトリ整備 (tarball 非同梱)

* PUB-02を `2.4.0` に追従
* `docs/cli-json.md`、`docs/cli.md` / `usage` の拡張、`docsMod/mod-s-clui/` 進捗更新

## v2.3.0: 2026-11-26

### パッケージ本体

* `engines.node` を `>=22.22.2` に引き上げ (同梱 `npm` 12 / `npm-check-updates` 等の宣言に合わせる)
* README / 仕様ドキュメントの Node 下限を v22.22.2に統一
* 振る舞い変更なし (`bin/`、`lib/` は v2.2.15のまま)

### リポジトリ整備 (tarball 非同梱)

* PUB-02を `2.3.0`、PUB-03を `>=22.22.2` に追従

## v2.2.15: 2026-11-26

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.14のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `textlint` ^16.1.3、`textlint-rule-preset-ja-technical-writing` ^12.1.0、`@s2j/docs-linter` ^1.0.35を追従
* README: GPL v3バッジのリンク先を `https://www.gnu.org/` に変更
* audit 残は `npm@12.2.3` 同梱ほか推移的依存 `moderate` 19 (v2.2.14と同水準)
* PUB-02を `2.2.15` に追従

## v2.2.14: 2026-11-20

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.13のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `npm` ^12.2.3、`run` ^2.1.13、`textlint` ^16.1.1、`textlint-rule-preset-ja-spacing` ^3.1.0、`@s2j/docs-linter` ^1.0.34、`eslint` ^10.15.0、`prettier` ^3.10.1を追従
* audit 残は `npm@12.2.3` 同梱ほか推移的依存19moderate (`npm@12.2.2` 比39件から減少)。`overrides` では置換不可
* PUB-02を `2.2.14` に追従

## v2.2.13: 2026-11-07

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.12のまま)

### リポジトリ整備 (tarball 非同梱)

* CI: `lint-docs` / `publish` の Actions を Node v24対応版に更新 (`checkout@v5`、`setup-node@v5`、`upload-artifact@v6`、`action-gh-release@v3`)。runner を `ubuntu-24.04` に固定 (`ubuntu-latest` 移行警告の回避)
* PUB-02を `2.2.13` に追従

## v2.2.12: 2026-11-05

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.11のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `npm` ^12.2.2、`run` ^2.1.11、`@s2j/docs-linter` ^1.0.32、`eslint` ^10.14.0、`globals` ^17.14.0を追従
* audit 残は `npm@12.2.2` 同梱中心 `39` moderate (`npm@12.2.1` 比2件から増加)。`overrides` では置換不可
* PUB-02を `2.2.12` に追従

## v2.2.11: 2026-10-24

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.10のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `npm` ^12.2.1、`run` ^2.1.10、`@s2j/docs-linter` ^1.0.30、`eslint` ^10.13.0、`textlint-rule-preset-ja-spacing` ^3.0.4を追従
* audit 残は `npm@12.2.1` 同梱 (`undici`) 2件 (`npm@12.2.0` 比で16件から減少)
* PUB-02を `2.2.11` に追従

## v2.2.10: 2026-10-15

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.9のまま)

### リポジトリ整備 (tarball 非同梱)

* `.vscode/settings.json`: 非推奨の `typescript.tsdk` / `typescript.enablePromptUseWorkspaceTsdk` を `js/ts.tsdk.path` / `js/ts.tsdk.promptToUseWorkspaceVersion` に置換。`json.schemaDownload.enable` を追加
* `ncu -u`: `@s2j/docs-linter` ^1.0.29、`eslint` ^10.12.0、`prettier` ^3.9.10、`npm-check-updates` ^23.1.1、`run` ^2.1.8を追従。自己参照 `@s2j/global-npm` を ^2.2.9に追従
* audit 残は `npm@12.2.0` 同梱ほか推移的依存。`npm` 同梱分は [npm/cli#10062](https://github.com/npm/cli/issues/10062) 待ち
* PUB-02を `2.2.10` に追従

## v2.2.9: 2026-10-02

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.8のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `npm` ^12.2.0、`run` ^2.1.7、`@s2j/docs-linter` ^1.0.26、`globals` ^17.13.0を追従
* audit 残は `npm@12.2.0` 同梱 (`brace-expansion` 5.0.9、`ip-address` 10.5.0、`undici` 6.28.0)。`overrides` では置換不可。上流に同梱 lockfile の更新を依頼 ([npm/cli#10062](https://github.com/npm/cli/issues/10062))
* PUB-02を `2.2.9` に追従

## v2.2.8: 2026-09-26

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.7のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `npm` ^12.1.0、`run` ^2.1.5、`@s2j/docs-linter` ^1.0.25、`eslint` ^10.11.0、`prettier` ^3.9.9を追従
* README: 未実装の Vite バッジを外す (FOP / Vite 再構成まで)
* PUB-02を `2.2.8` に追従

## v2.2.7: 2026-09-09

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.6のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `@s2j/docs-linter` ^1.0.24、`eslint` ^10.10.0、`globals` ^17.12.0、`run` ^2.1.4を追従
* `overrides`: `parse-link-header` ^2.0.0 (`wpapi`)、`tmp` ^0.2.7 (`editorconfig-cli` → `inquirer` → `external-editor`)
* audit 残は `npm@12.0.2` 同梱 (`tar` 7.5.19、`brace-expansion` 5.0.7、`ip-address` 10.2.0、`undici` 6.27.0)。`overrides` では置換不可。`npm audit fix --force` は `npm@11.19.1` へのダウングレードになるため非採用
* PUB-02を `2.2.7` に追従

## v2.2.6: 2026-08-31

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.5のまま)

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: `corepack` ^0.36.0、`npm-check-updates` ^23.1.0、`run` ^2.1.0、`wp-handbook-converter` ^2.0.0、`@s2j/docs-linter` ^1.0.23、`eslint` ^10.9.1を追従
* deprecated / audit 残は `wpapi`、`npm` 同梱、`editorconfig-cli` の推移的依存 (`wp-handbook-converter` は v2で解消)
* README: macOS バッジを `26.6.2` に追従
* PUB-02を `2.2.6` に追従

## v2.2.5: 2026-08-17

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.4のまま)

### リポジトリ整備 (tarball 非同梱)

* publish 後: 自己参照 `@s2j/global-npm` を `^2.2.4` に追従
* README: macOS バッジを `26.6.1` に追従
* PUB-02を `2.2.5` に追従

## v2.2.4: 2026-08-15

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.3のまま)

### リポジトリ整備 (tarball 非同梱)

* TypeScript: 公式 side-by-side。`tsc` は `@typescript/native` (`typescript@^7`)、`require('typescript')` と `tsc6` は `@typescript/typescript6` (`typescript-eslint` 等の API 互換)
* `typecheck` (`tsc`)、`typecheck:6` (`tsc6`) を追加
* `.npmignore` を追加。同梱の正本は `files`。npm の `.gitignore` fallback 警告を避ける
* PUB-02を `2.2.4` に追従
* ncu: 直接依存に更新なし。deprecated / audit 残は `wpapi`、`wp-handbook-converter`、`npm` 同梱、`editorconfig-cli` の推移的依存

## v2.2.3: 2026-08-15

### パッケージ本体

* 振る舞い変更なし (`bin/`、`lib/` は v2.2.2のまま。Vite / FOP 再構成は未着手)

### リポジトリ整備 (tarball 非同梱)

* 仕様書12件を FOP + Clean Coding、部分的 Clean Architecture、Vite、CLUI、Global Package Setup シリーズの方針でリライトして確定
* 以前の `docs/` を `docs/archive/v2-specs/` に freeze。進行記録は `docs/archive/mod-fop-vite/`
* `docsMod/` の草案を `docs/` に正本化。`lint:docs` の対象を `docs/` に戻す

## v2.2.2: 2026-08-15

### リポジトリ整備 (tarball 非同梱)

* `ncu -u`: npm v12、npm-check-updates v23、eslint v10、TypeScript v7、@s2j/docs-linter v1.0.22ほかを追従
* npm v12: 推移的 Git 依存 (`@s2j/docs-linter` → `textlint-rule-preset-wp-docs-ja`) の `EALLOWGIT` 回避のため、`.npmrc` に `allow-git=all` を追加
* npm v12: `allowScripts` で `@s2j/docs-linter` の `postinstall` を許可。`spawn-sync` は拒否

## v2.2.1: 2026-06-13

### リポジトリ整備 (tarball 非同梱)

* publish 後: 自己参照 `@s2j/global-npm` を `^2.2.0` に追従
* `README.md`: `list` の簡潔な使い方セクションを追記
* `docs/usage.md`: `list` 専用セクションとよくあるシナリオを追記
* v2.2改修完了に伴う docs 整理: `docsMod/mod-cli-list.md` → `docs/cli-list.md`、進行記録を `docs/archive/mod-cli-list/` に退避
* Windows 11実機: `global-npm list` (prefix 行 + 一覧) を確認 (#5完了)
* 運用メモ: 定番フロー後の `check` 差分残存 (overlay manifest 既知ギャップ) を `docs/usage.md` に記載

## v2.2.0: 2026-06-13

### パッケージ本体

* `global-npm list` サブコマンドを追加 (`npm ls -g --depth=0` を透過実行。事前 sync なし)

### リポジトリ整備 (tarball 非同梱)

* `docs/cli.md`、`README.md`、`docs/usage.md` (コマンド一覧表) に `list` を追記
* 仕様準拠テスト CLI-20〜22を追加
* README に Node.js / macOS / Windows 11バッジ (shields.io) を追記

## v2.1.3: 2026-06-09

### リポジトリ整備 (tarball 非同梱)

* `docsMod/status.md` を更新: フェーズ3、v2系 **100%**、macOS と Windows 11実機確認、完了条件、既知ギャップを反映
* Windows 11 (PowerShell) 実機確認が完了: `check` (`install` 前)、`update`、`install`、`sync`、`add` → `install`、`textlint --version` → `v15.7.1`
* macOS 実機確認: `check` → `update` → `install` で `@s2j/global-npm` 2.0.3→2.1.2。最終 `check` で up-to-date
* 運用メモ: 追加分は `user-deps.json` の range が sync で優先され、`update` → `install` 後も差分が残りうる → `npm update -g <pkg>` または `user-deps.json` 手動更新
* `docsMod/modification.md`: v2残タスク #8 (Windows 実機) を ✅ に更新
* 仕様準拠テスト WIN-05: Windows 11実機確認済みを反映。`npm test` 仕様準拠 **63/63 (PASS)** (WARN: 0)
* `docs/specs.md`、`docs/npm-publish.md` の表記調整
* publish 後: リポジトリの自己参照を `^2.1.3` に追従

## v2.1.2: 2026-06-09

### パッケージ本体

* `global-npm check`、`update` が同梱 `npm-check-updates` を優先起動。`npm install -g @s2j/global-npm` 直後でも PATH に `ncu` がなくても動作。
* `global-npm install` が各 dependency の range を `npm view` で具体 version に解決し、`npm install -g <name>@<version>` を実行するよう変更 (ncu `check` が案内する global 更新と同等)
* `lib/resolve-ncu.cjs` を追加。同梱 tarball に `lib/` が含まれる
* publish 後: リポジトリの自己参照を `^2.1.2` に追従

## v2.1.1: 2026-06-09

### パッケージ本体

* 同梱 tarball: 自己参照 `@s2j/global-npm` を `^2.1.0` に更新
* publish 後: リポジトリの自己参照を `^2.1.1` に追従

### リポジトリ整備 (tarball 非同梱)

* 自己参照の range 運用を明文化: npm publish 済み latest を `^x.y.z` で明示 (`docs/layout.md`、`docs/npm-publish.md`)
* `docs/usage.md` を追加: 鮮度管理、各サブコマンドの役割、`sync` の要否、upstream 管理分と追加分の衝突
* README に「使い方」セクションを追加し、`docs/usage.md` に導線。`specs.md` にも同ファイルを追記
* 各種ドキュメントで用語を **実効 package.json** に統一 (`materialized`、誤訳「物理的なアーカイブ」を整理)
* textlint (prh) に合わせた表記調整 (README、`docs/`、`docsMod/` ほか)

## v2.1.0: 2026-06-08

### パッケージ本体

* **方式 B (overlay manifest)** を実装: upstream 同梱 `package.json` と `user-deps.json` をマージし、実効 `package.json` を生成。
* setup ディレクトリのデフォルトを `~/.config/global-npm` (Windows: `%APPDATA%\global-npm`) に変更。`GLOBAL_NPM_SETUP_DIR` で上書き可能。
* `global-npm sync`、`global-npm add` サブコマンドを追加。
* `add` の range 省略時は `npm view` で `^x.y.z` を設定。失敗時は `*` にフォールバック。
* `user-deps.json` の `devDependencies` を、実効 package.json にマージ (`install` は `dependencies` のみ)

### リポジトリ整備 (tarball 同梱)

* `lib/` モジュール分割 (`paths`, `pkg-io`, `sync-manifest`, `resolve-range`, `install-spec`)
* 仕様: [docsMod/mod-overlay-manifest.md](./docsMod/mod-overlay-manifest.md)
* ユニットテスト `test/sync-manifest.test.cjs`、`test/resolve-range.test.cjs` を追加

## v2.0.3: 2026-06-07

### パッケージ本体

* `global-npm install` が `dependencies` の semver 範囲付きで `npm install -g` を実行するよう変更 (`name@range` 形式)
* `global-npm update` 後の install で、既存 global パッケージも semver 範囲に沿って更新される
* `dependencies` の `@s2j/global-npm` 自己参照を `^2.0.2` に更新

### リポジトリ整備 (tarball 非同梱)

* 確定仕様8件を `docsMod/mod-*.md` から `docs/` に移行 ([specs.md](./docs/specs.md))
* GitHub Actions + npm OIDC による自動 publish を追加 (`.github/workflows/npm-publish.yml`)
* release tag と `package.json` version の一致検証を追加 (`scripts/verify-release-tag.cjs`)
* install、npm-publish 仕様書を semver 付き install、OIDC CI に合わせて更新
* 仕様準拠テスト (INS-01、INS-03等) を v2.0.3向けに更新

## v2.0.2: 2026-06-07

* `dependencies` に `@s2j/global-npm` 自己参照を追加 (`^2.0.1`)
* `global-npm install` (C 型) で CLI 自身も global install 対象に含め、自己更新を可能にする

## v2.0.1: 2026-06-07

* npm レジストリのルートメタデータ不整合を解消するため再 publish
* `package.json` の `bin` パス表記を修正 (`./bin/global-npm.cjs` → `bin/global-npm.cjs`)
* `repository.url` を `git+https://…` 形式に正規化

## v2.0.0: 2026-06-07

初回 npm publish 向け (`@s2j/global-npm@2.0.0`、`npm publish --access public`)。

### パッケージ本体

* npm パッケージ名を `@s2j/global-npm` に変更 (CLI コマンド名 `global-npm` は維持)
* Node.js CLI (`bin/global-npm.cjs`) を追加: `check`、`update`、`install` サブコマンド
* `global-npm install` を C 型 (Node 列挙 → `npm install -g <each>`) で実装。jq ランタイム不要
* `install-global.zsh` と `~/bin/global-npm` (Zsh ラッパー) を廃止
* v1の README の SETUP_DIR 問題を解消: CLI は package root (`npm install -g` 先) を setup ディレクトリとして参照
* ライセンスを MIT から GPL-3.0-or-later に変更 (`LICENSE` 追加)
* `ncu:check`、`ncu:update` に `--packageFile package.json` を追加 (開発用 scripts として維持)
* `ncu:install` を削除 (`global-npm install` に移行)
* README を v2向けに更新 (macOS、Windows 11対応、移行手順)
* tarball 同梱は `bin/`、`package.json`、`LICENSE`、`README.md` の4ファイル

### リポジトリ整備 (tarball 非同梱)

* CLI、テストを `.cjs` 化 (CommonJS 明示)
* ESLint、Prettier、仕様準拠テスト (`npm test`、58項目) を追加
* `npm run pack`、`pack:dry-run` で `./artifacts/` に tarball を生成
* Docs Lint 基盤 (`@s2j/docs-linter`、`lint:docs` script、`.textlintrc.json`、GitHub Actions workflow)

## v1.0.1: 2026-06-07

* `dependencies` を最新版に更新 (`npm-check-updates` ^22.2.3ほか)
* `ncu:check`、`ncu:update`、`ncu:install` に `--format time` を追加し、公開日時を表示
