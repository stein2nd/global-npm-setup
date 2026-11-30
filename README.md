# 📦 Global npm Package Setup

[![License: GPL v3](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](https://www.gnu.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![macOS](https://img.shields.io/badge/macOS-26.6.2-000000?logo=apple&logoColor=white)](https://www.apple.com/os/macos/)
[![Windows 11](https://img.shields.io/badge/Windows-11%2025H2-000000?logo=windows&logoColor=white)](https://www.microsoft.com/windows/)

Node.js の **グローバル npm パッケージ管理** を `package.json` で一元化する CLI です。
macOS、Windows 11で同じ `global-npm` フローを使えます。

GitHub: [stein2nd/global-npm-setup](https://github.com/stein2nd/global-npm-setup)

## 想定環境

本ツールは、下記に挙げる、Node.js (npm) が利用でき、グローバルインストールが許容される環境での利用を想定します。

* macOS (Intel / Apple Silicon)
* Windows 11
* Ubuntu Developer Workstation

下記環境は、推奨外とします。

* 本番サーバー
* AWS Lambda
* 共有ホスティング

## コマンド

v2.4時点で **8** サブコマンドです。契約の正本は [docs/cli.md](./docs/cli.md) です。

```
global-npm check    # グローバルパッケージの更新確認 (ncu)。--format time|json
global-npm update   # package.json のバージョン範囲を更新 (ncu -u)
global-npm install  # dependencies を列挙して npm install -g を実行
global-npm sync     # upstream + user-deps → 実効 package.json を再生成
global-npm add      # user-deps.json にパッケージを追記
global-npm list     # global にインストール済み pkg を一覧 (--format tree|json)
global-npm upgrade  # 1パッケージの manifest と global を更新 (--to / --dev)
global-npm remove   # user-deps 削除 + sync + (通常) global アンインストール
```

定番フローは、下記の順番になるかと思います。なお、`install` 単体では ncu は実行しません。

```sh
global-npm check
global-npm update
global-npm install
```

## global 環境の確認 (`list`)

```sh
global-npm list              # 人間向け (npm ls -g --depth=0 と同等)
global-npm list --format json
```

global にインストール済みのトップレベル pkg を一覧します。
省略時は `npm ls -g --depth=0` のテキスト出力です。`--format json` は [cli-json.md](./docs/cli-json.md) の ABI に従います。
実効 `package.json` ではなく、**現在の Node.js / npm が指す global prefix 配下** を読みます。
事前 `sync` なしで、定番フローとは独立しています。

`install` 直後の反映確認、Node.js 切り替え後の prefix 確認、`check` と実環境の食い違いの切り分けなどに使います。
詳細は [使い方](./docs/usage.md#list-global-環境の確認) をご覧ください。

## JSON 出力 (外部連携、`--format json`)

[S2J CLI Manager](https://github.com/stein2nd/s2j-cli-manager) など外部ツール向けに、stdout に **JSON のみ** を出すモードがあります (`schemaVersion: 1`)。

```sh
global-npm check --format json
global-npm list --format json
```

人間向けのデフォルト動作 (`check` は ncu time 形式、`list` は npm のツリー) は変わりません。フィールド定義と exit code は [docs/cli-json.md](./docs/cli-json.md) をご覧ください。

## 単体の `upgrade` / `remove` (v2.4)

`update` + `install` が **一括** の定番フローであるのに対し、`upgrade` / `remove` は **1パッケージ** 向けです。

```sh
global-npm upgrade typescript
global-npm upgrade eslint --to 9.0.0
global-npm remove typescript
global-npm remove lodash --keep-global   # manifest のみ。global には残す
```

`remove` は `add` の逆操作です (upstream 正本のみの pkg や `@s2j/global-npm` 自身は拒否)。詳細は [使い方](./docs/usage.md) の `upgrade` / `remove` 節をご覧ください。

## しくみ (v2.1)

| レイヤ | 場所 | 役割 |
| --- | --- | --- |
| Upstream 正本 | `@s2j/global-npm` 同梱 `package.json` | 公式 `dependencies` 一覧 |
| ユーザー overlay | `$SETUP_DIR/user-deps.json` | 追加分、ピン留め |
| 実効 package.json | `$SETUP_DIR/package.json` | ncu、install が読む実効マニフェスト |

**setup ディレクトリ (`$SETUP_DIR`) のデフォルト**

| OS | パス |
| --- | --- |
| macOS、Linux | `~/.config/global-npm` |
| Windows 11 | `%APPDATA%\global-npm` |

`GLOBAL_NPM_SETUP_DIR` 環境変数で上書きできます。詳細は [docs/layout.md](./docs/layout.md) をご覧ください。

## セットアップ

`@s2j/global-npm` は npm パッケージとして利用することを推奨します。

### macOS での下準備

Homebrew、Node.js v22.22.2以降が未導入の場合は、先にインストールしてください。

1. `node -v` を実行する。
   1. 失敗する場合は、`brew install node` または `nvm install` などで、Node.js をインストールする。
2. `node --version`、`npm --version` でバージョンを確認する。
3. 移行する場合、`~/bin/global-npm` (Zsh ラッパー) が PATH に残っていないか確認する。残っている場合は削除する (npm グローバル bin の `global-npm` と競合する場合がある)。

* 推奨配置 (開発): `~/dotfiles/global-npm-setup/`  
* setup ディレクトリ: `~/.config/global-npm`  
* npm グローバル bin: 通常 `$(npm prefix -g)/bin` (nvm 利用時はその Node に紐づく prefix)

### Windows での下準備

Node.js v22.22.2以上 (LTS 推奨) が未導入の場合は、先にインストールしてください。[fnm](https://github.com/Schniz/fnm)、[nvm-windows](https://github.com/coreybutler/nvm-windows)、[Volta](https://volta.sh/)、公式インストーラのいずれでもかまいません。

1. `node -v` を実行する。
   1. 失敗する場合は、[Node.js 公式サイト](https://nodejs.org/ja) などから Node.js をインストールする。
   2. PowerShell で `where.exe node`、`where.exe npm` を実行して、Node.js が正常にインストールされているか確認する。
2. PowerShell でスクリプトの実行権限を `Get-ExecutionPolicy` (勤務先 PC の場合は `Get-ExecutionPolicy -List`) で確認する。
   1. `Restricted` の場合は、`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` を実行する。
   2. あらためて `Get-ExecutionPolicy` で `RemoteSigned` になっているか確認する。
3. `node --version`、`npm --version` でバージョンを確認する。
4. PowerShell を再起動後、`global-npm check` (導入後) で PATH を確認する。

* 推奨配置 (開発): `%USERPROFILE%\dotfiles\global-npm-setup\`  
* setup ディレクトリ: `%APPDATA%\global-npm`  
* npm グローバル bin: `%AppData%\npm` (通常 PATH に含まれる)

### npm パッケージの導入

```sh
npm install -g @s2j/global-npm   # CLI 本体の導入 (これは一度だけ)
global-npm check                 # 同梱 ncu で動作 (PATH に ncu 不要)
global-npm add @s2j/docs-linter@^1.0.16   # 任意: ユーザー追加分
global-npm install               # 実効 package.json の dependencies を global install
```

初回の `global-npm install` で `~/.config/global-npm/` (Windows 11では `%APPDATA%\global-npm\`) に実効 `package.json` が生成されます。
`global-npm install` は、`@s2j/global-npm` 自身 (自己参照) も含め、`dependencies` のキーを列挙して `npm install -g` します。

### 開発: リポジトリ clone

```sh
git clone https://github.com/stein2nd/global-npm-setup.git
cd global-npm-setup
npm link
GLOBAL_NPM_SETUP_DIR=.sandbox/setup global-npm sync
global-npm install
```

## ユーザー追加分の管理

```sh
# 追加分を登録 (range 省略時は npm view で ^x.y.z、失敗時は *)
global-npm add typescript
global-npm add eslint --dev

# マージ結果を確認 (書き込みなし)
global-npm sync --dry-run
```

* upstream (`npm update -g @s2j/global-npm`) 更新後も、ユーザー追加分は消えない。
* upstream 管理パッケージのうち未 update 分は、次回 `check` 時の sync で新 range に追従する。
* upstream パッケージをピン留めする場合は、`user-deps.json` の `dependencies` に同名で range を書く。

## 使い方

下記については、[使い方](./docs/usage.md) をご覧ください。

* 各コマンドの役割 (`check`、`update`、`install`、`add`、`sync`、`list`、`upgrade`、`remove`)
* 定番フロー (`check` → `update` → `install`)
* 毎回 `sync` を実行する必要があるか
* upstream 管理分と追加分の衝突が起こった場合 

## 日常の更新サイクル

```mermaid
flowchart LR
  A["global-npm check"] --> B{"更新あり?"}
  B -->|Yes| C["global-npm update"]
  C --> D["global-npm install"]
  B -->|No| E["終了"]
```

* **check:** sync 後に ncu で更新候補を表示。ncu 自体は range を書き換えない。
* **update:** 実効 package.json の `dependencies`、`devDependencies` の range を更新。
* **install:** 実効 package.json の **dependencies** のみ global install。

## 開発用 scripts

CLI 実装のデバッグ用に、リポジトリ root から下記の npm scripts も使えます。

```sh
npm run ncu:check
npm run ncu:update
npm run typecheck    # tsc (TypeScript 7 native)
npm run typecheck:6  # tsc6 (TypeScript 6、API 互換)
```

`typescript` は公式の npm alias で `@typescript/typescript6` を指します (`require('typescript')`、エディター tsdk)。`tsc` は `@typescript/native` (`typescript@^7`) です。

## 移行

### v1→ v2

| v1 | v2 |
| --- | --- |
| `~/bin/global-npm` (Zsh) | 廃止: `npm install -g @s2j/global-npm` |
| `install-global.zsh` | 廃止: `global-npm install` |
| `ncu:install` (jq 列挙) | `global-npm install` (Node 列挙) |

### v2.0.x → v2.1

| v2.0.x | v2.1 |
| --- | --- |
| setup = package root | setup = `~/.config/global-npm`。Windows は `%APPDATA%\global-npm` |
| 同梱 `package.json` を直接 ncu | 実効 package.json を ncu |
| 3サブコマンド | 5サブコマンド (`sync`、`add` 追加) |

### v2.4での CLI 追加

| v2.3まで | v2.4 |
| --- | --- |
| `check` / `list` はテキストのみ | `check --format json`、`list --format tree|json` |
| 単体の manifest 整合付き更新なし | `upgrade` / `remove` を追加 |

移行手順は、下記のとおりです。

1. `npm update -g @s2j/global-npm` で v2.1に上げる。
2. 追加分を `global-npm add …` で登録する。
3. `global-npm sync` で 実効 package.json を生成する。
4. `global-npm install` で global 環境を同期する。

## ライセンス

GPL-3.0-or-later: 詳細は [LICENSE](./LICENSE) をご覧ください。
