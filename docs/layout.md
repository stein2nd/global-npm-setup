# Global npm Package Setup - 配置

overlay manifest とリポジトリ配置です。

## 背景 `{@layout:s-h001}`

v1では `~/dotfiles/setup/package.json` にグローバル npm パッケージ一覧を保持し、`ncu:install` 経由で jq 列挙 → `npm install -g` していました。
v2では npm パッケージ `@s2j/global-npm` として配布し、install は C 型で実装します ([install.md](./install.md))。

v2.0.x は **方式 A: パッケージ同梱** のみでした。
v2.1以降は **方式 B: overlay manifest** を採用し、upstream 正本とユーザー追加分をマージします。

今後の開発では、この overlay 契約を維持したまま、ソース配置を **Vite + FOP** に合わせます。

## 方式の比較 `{@layout:s-h002}`

| | 方式 A: パッケージ同梱のみ | 方式 B: overlay manifest (v2.1以降) |
| --- | --- | --- |
| 配置 | `@s2j/global-npm` 内の `package.json` のみ | upstream 正本 + `$SETUP_DIR` の実効 package.json |
| 更新 | `npm update -g @s2j/global-npm` で upstream 更新 | sync が upstream を実効 package.json に反映 |
| Mac、Windows 同期 | upstream を npm publish で同期 | upstream + 同一 `$SETUP_DIR` 構成で同期 |
| カスタム | fork が必要だった | `user-deps.json`、`global-npm add` で追記 |
| 複雑さ | 低 | 中 |

## 決定事項 (v2.1、維持) `{@layout:s-v2}`

**方式 B: overlay manifest** を採用する。

### 根拠 `{@layout:s-h004}`

* 自宅 macOS と勤務先 Windows 11で **upstream 公式一覧** を `npm update -g` で同期できる。
* 勤務先だけ別 pkg 集合にしたい要件に、`user-deps.json` で対応できる。
* upstream 更新時にユーザー追加分を消さず、未 update の upstream 管理分は新 range に追従できる。
* 姉妹 `global-composer-setup` でも、公式一覧と利用側の追加分を分ける同型を採る。

### レイヤの役割 (マニフェスト) `{@layout:s-h005}`

| レイヤ | パス | 更新者 | 用途 |
| --- | --- | --- | --- |
| Upstream 正本 | `<packageRoot>/package.json` | npm publish | 公式 `dependencies` 一覧 |
| ユーザー overlay | `$SETUP_DIR/user-deps.json` | ユーザー、`global-npm add` | 追加分、ピン留め |
| 実効 `package.json` | `$SETUP_DIR/package.json` | CLI `sync` | ncu、install の実効マニフェスト |
| Meta | `$SETUP_DIR/.upstream-meta.json` | CLI `sync` | 差分検出用スナップショット |

`packageRoot` は CLUI が属する `@s2j/global-npm` のインストール先です。
Vite 再構成後も、実行ファイルからの相対ではなく **パッケージ root** を adapters が解決します。

## setup ディレクトリ (`$SETUP_DIR`) `{@layout:s-setup-setupdir}`

### デフォルト `{@layout:s-h007}`

| OS | パス |
| --- | --- |
| macOS、Linux | `~/.config/global-npm` |
| Windows 11 | `%APPDATA%\global-npm` |

### 環境変数 `{@layout:s-h008}`

| 変数 | 用途 |
| --- | --- |
| `GLOBAL_NPM_SETUP_DIR` | デフォルト setup ディレクトリを上書き |

```ts
const setupDir = path.resolve(
  process.env.GLOBAL_NPM_SETUP_DIR?.trim() || defaultSetupDir(),
);
```

### ファイル構成 `{@layout:s-h009}`

```
~/.config/global-npm/          # または GLOBAL_NPM_SETUP_DIR
├── user-deps.json             # ユーザー追加分・ピン留め
├── package.json               # 実効 `package.json` (ncu、install 入力)
└── .upstream-meta.json        # 同期メタ (ユーザー環境のみ)
```

### `user-deps.json` `{@layout:s-user-deps-json}`

```json
{
  "dependencies": {
    "@s2j/docs-linter": "^1.0.16"
  },
  "devDependencies": {
    "some-dev-tool": "^2.0.0"
  }
}
```

* upstream に存在するパッケージ名でも `dependencies` に書けば、**ピン留め:** 最優先。
* `devDependencies` は実効 package.json にマージするが、global install 対象外 ([install.md](./install.md))。

### 実効 `package.json` `{@layout:s-package-json}`

```json
{
  "name": "global-npm-user-manifest",
  "private": true,
  "dependencies": {},
  "devDependencies": {}
}
```

## マージ仕様 (`syncManifest`) `{@layout:s-syncmanifest}`

`check`、`update`、`install`、`sync`、`add` 実行時に upstream + `user-deps.json` から実効 `package.json` を再生成します。

マージ判断 (`mergeDependencies`、`mergeDevDependencies`) は **ドメインの純関数** です。
ファイルの読み書きとディレクトリ作成はアダプタです。`syncManifest` はその合成 (application) です。

### `dependencies` の優先順位: 高い順 `{@layout:s-dependencies}`

1. `user-deps.json` の `dependencies` にキーがある → その range にピン留め。
2. 実効 `package.json` の値が前回 upstream と異なる → `global-npm update` 済みとみなし維持。
3. それ以外 → 新 upstream の range で上書き。未 update 追従。

### upstream から削除されたパッケージ `{@layout:s-upstream}`

| 種別 | 扱い |
| --- | --- |
| ユーザー追加分 | 実効 `package.json` に維持 |
| upstream 管理分 | 実効 `package.json` から削除 |

### `devDependencies`: B 案 `{@layout:s-devdependencies-b}`

* upstream の `devDependencies` は実効 `package.json` に含めない。リポジトリ開発用ツールをユーザー環境に流さない。
* `user-deps.json` の `devDependencies` のみをマージする。

詳細なマージ手順・実行フローは [overlay-manifest.md](./overlay-manifest.md) をご覧ください。

## リポジトリ構成 (開発) `{@layout:s-h016}`

### 現行 (v2.4) `{@layout:s-v2-2}`

```
global-npm-setup/          # Git リポジトリ root
├── bin/global-npm.cjs     # CLUI エントリ (8サブコマンド)
├── lib/                   # overlay、JSON ABI、upgrade/remove (一覧は overlay-manifest.md)
├── test/                  # spec-compliance、Golden、CLI 結合
├── `package.json`           # upstream 正本 + bin 定義
├── LICENSE
├── README.md
└── docs/                  # cli-json.md 含む確定仕様
```

### 今後 (Vite + FOP 草案) `{@layout:s-vite-fop}`

```
global-npm-setup/
├── src/
│   ├── cli/               # argv、usage、エントリ
│   ├── application/       # サブコマンド相当のユースケース関数
│   ├── domain/            # 純関数 (merge、spec 組み立て)
│   └── adapters/          # fs、spawn、paths、ncu / npm
├── dist/                  # Vite ビルド成果 (bin が指す)
├── vite.config.ts
├── package.json           # upstream 正本 + bin 定義
├── LICENSE
├── README.md
├── docs/                  # 確定仕様
└── docsMod/               # 改修中の進行記録
```

Clean Architecture のフルセット (entities / use-cases / interface-adapters / frameworks の機械的分割) は採用しません。
上の4ディレクトリは、CLUI に必要な依存の向きを固定するための最小構成です。

### upstream `package.json` の役割 `{@layout:s-upstream-package-json}`

| フィールド | 用途 |
| --- | --- |
| `name` | `@s2j/global-npm` |
| `bin` | `global-npm` コマンド (現行は `bin/`、今後は `dist/`) |
| `dependencies` | 公式グローバルインストール対象 |
| `files` | publish 同梱パス (現行は `bin/`、`lib/`。今後は `dist/` 等) |

`@s2j/global-npm` 自身も `dependencies` に含めます (自己参照)。

### 自己参照の range `{@layout:s-range}`

`dependencies` の `@s2j/global-npm` は、**npm publish 済みの最新バージョン** を `^x.y.z` で明示します。

| タイミング | 記載する range |
| --- | --- |
| 開発中 (`version` を未 publish の版に bump 済み) | `^<registry 上の latest>` (= 前回 publish 版) |
| publish 直後 | `^<いま publish した版>` に更新 |

* `latest` や `*` は使いません (`check`、`update` の ncu、`sync` のマージ判定との相性のため)。
* 確認: `npm view @s2j/global-npm version`

## ローカル開発配置 `{@layout:s-h021}`

| 環境 | 推奨パス |
| --- | --- |
| macOS | `~/dotfiles/global-npm-setup/` |
| Windows 11 | `%USERPROFILE%\dotfiles\global-npm-setup\` |

開発時は `GLOBAL_NPM_SETUP_DIR` を `.sandbox/setup` 等に向けて overlay を検証します。

```sh
npm link
GLOBAL_NPM_SETUP_DIR=.sandbox/setup global-npm sync
```

Vite 再構成後は、link の前にビルド (または watch) が必要になります。手順は実装時に README に落とします。

## npm publish 時の注意 `{@layout:s-npm-publish}`

* `files` に実行に必要な成果物 (`dist/` または現行の `bin/`、`lib/`) と `package.json` が tarball に含まれることを確認する。
* publish される `package.json` は **upstream 正本**。ユーザーの実効 package.json は各環境の `$SETUP_DIR` に生成される。

## 関連ドキュメント `{@layout:s-h023}`

* [specs.md](./specs.md): 設計方針
* [overlay-manifest.md](./overlay-manifest.md): マージ詳細、CLUI 一覧
* [cli-json.md](./cli-json.md): `check` / `list` の JSON ABI
* [npm-publish.md](./npm-publish.md): `files` と bin

## ステータス `{@layout:s-h024}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/layout.md](./archive/v2-specs/layout.md)。
