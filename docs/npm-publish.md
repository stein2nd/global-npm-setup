# Global npm Package Setup - npm 公開

`@s2j/global-npm` の公開方針です。

## 背景 `{@npm-publish:s-h001}`

v1では `"private": true` により npm 公開を禁止していました。
v2では `@s2j/global-npm` として npmjs に公開し、Mac、Windows 双方で `npm install -g` による導入および更新を可能にします。

Global Package Setup シリーズでは、各エコシステムの標準レジストリから CLUI を配ります。
npm 実装の配布物は npmjs です。姉妹 `global-composer-setup` の配布先は、そちらの仕様に委ねます。

Vite 再構成後は、tarball に載せる実行ファイルが `bin/` + `lib/` から `dist/` に変わります。
パッケージ名、コマンド名、Trusted Publishing の流れは維持します。

## 決定事項 `{@npm-publish:s-h002}`

| 項目 | v1.0.0 | v2以降 |
| --- | --- | --- |
| npm パッケージ名 | `global-npm-packages` | `@s2j/global-npm` |
| 公開 | `private: true` | 公開 (`private` 削除または `false`) |
| スコープ | なし | `@s2j` |
| バージョン | 1.0.x | 2.x (公開済み) |
| レジストリ | — | https://registry.npmjs.org |
| ビルド | なし (CJS をそのまま同梱) | 今後: Vite で `dist/` を生成してから publish |

## 名称の可用性 `{@npm-publish:s-h003}`

| 名称 | 状態 |
| --- | --- |
| `@s2j/global-npm` | 登録済み (運用中) |
| `global-npm` (非スコープ) | 登録済み (別用途): 使用不可 |
| `global-npm-setup` (非スコープ) | 未登録: リポジトリ名として使用可 |

maintainer: `stein2nd` (`@s2j/docs-linter` と同一)。

## `package.json` (公開用) `{@npm-publish:s-package-json}`

現行 (v2.2) の `bin` は `bin/global-npm.cjs` です。Vite 再構成後の想定は、下記です。

```json
{
  "name": "@s2j/global-npm",
  "description": "Manage globally installed npm packages via package.json with ncu.",
  "author": "Koutarou ISHIKAWA <stein2nd@gmail.com>",
  "license": "GPL-3.0-or-later",
  "bin": {
    "global-npm": "dist/global-npm.js"
  },
  "files": [
    "dist/",
    "package.json",
    "LICENSE",
    "README.md"
  ],
  "repository": {
    "type": "git",
    "url": "git+https://github.com/stein2nd/global-npm-setup.git"
  },
  "homepage": "https://github.com/stein2nd/global-npm-setup#readme",
  "bugs": {
    "url": "https://github.com/stein2nd/global-npm-setup/issues"
  },
  "keywords": [
    "npm",
    "global",
    "packages",
    "setup",
    "ncu",
    "npm-check-updates",
    "clui"
  ],
  "engines": {
    "node": ">=22.22.2"
  }
}
```

`private` フィールドは削除します。
`files` の確定は実装時に `npm run pack:dry-run` で確認します。GPL 対応として `src/` を同梱するかは [license.md](./license.md) を参照してください。
同梱の正本は `files` です。`.npmignore` は `.gitignore` への fallback を避けるために置き、追加の除外はしません。

## publish 手順 `{@npm-publish:s-publish}`

Vite 再構成後は、pack / publish の前にビルドを挟みます。

```sh
# 0. ビルド (今後)
npm run build

# 1. バージョン更新 (CHANGELOG 反映後)
npm version patch   # 例

# 2. 公開内容の確認 (tarball は ./artifacts/ に出力)
npm run pack:dry-run

# 3. tarball 生成 (任意: publish 前のローカル確認用)
npm run pack

# 4. 公開
npm publish --access public
```

`@s2j` はスコープ付きのため `--access public` が必要です (初回 publish 時)。

CI では tag トリガーの前に同じ `build` を走らせ、未ビルドの `dist/` を公開しないようにします。

### 自己参照 `@s2j/global-npm` の更新 `{@npm-publish:s-s2j-global-npm}`

`dependencies` の自己参照は、**npm publish 済みの最新バージョン** を `^x.y.z` で明示する運用とします ([layout.md](./layout.md))。

```sh
# publish 後: registry 上の latest を確認
npm view @s2j/global-npm version

# package.json の dependencies を更新
# "@s2j/global-npm": "^x.y.z"
```

開発中に `version` だけ先に bump している間は、自己参照は前回 publish 版のままにします。未 publish の版を書かないようにしてください。

### v2.4.0 (準備済み、未 publish) `{@npm-publish:s-v2-4-0}`

| 項目 | 内容 |
| --- | --- |
| `package.json` version | `2.4.0` (PUB-02仕様準拠テスト) |
| tarball | 現行どおり `bin/` + `lib/` (Vite 前) |
| 同梱機能 | `--format json` (`check` / `list`)、`upgrade`、`remove` |
| 正本 | [CHANGELOG](../CHANGELOG.md)、[docsMod/mod-s-clui/status.md](../docsMod/mod-s-clui/status.md) (ゲート外 G1) |

registry の `latest` がまだ **2.3.0** の間、グローバル install 版は v2.4契約に未対応です。検証は `node bin/global-npm.cjs` または `npm link` を使用します。

## CI、自動 publish `{@npm-publish:s-ci-publish}`

`@s2j/docs-linter` と同様、GitHub Actions + npm OIDC (Trusted Publishing) による自動 publish を利用します。

| 項目 | 内容 |
| --- | --- |
| workflow | `.github/workflows/npm-publish.yml` |
| 認証 | npm Trusted Publishing (OIDC): `stein2nd/global-npm-setup`、`npm-publish.yml` |
| トリガー | tag push (`v*`) または手動 dispatch (dry-run デフォルト) |
| 前提 | npm 側で Trusted Publisher 登録済み、`package.json` version と tag が一致 |
| 今後 | publish job に Vite `build` を追加する |

```sh
# tag push で publish + GitHub Release
git tag v2.x.x
git push origin v2.x.x
```

手動 dry-run とは、GitHub Actions → **Publish to npm** → Run workflow → `dry_run: true` という操作のことです。

## ユーザー向けインストール `{@npm-publish:s-h008}`

```sh
npm install -g @s2j/global-npm
global-npm install
```

## 更新 `{@npm-publish:s-h009}`

```sh
npm update -g @s2j/global-npm
global-npm install
```

または:

```sh
global-npm check    # @s2j/global-npm 自身の更新も表示される
global-npm update   # package.json 更新 (publish 済み版が前提)
global-npm install
```

## GitHub リポジトリ `{@npm-publish:s-github}`

| 項目 | 値 |
| --- | --- |
| リポジトリ名 | `global-npm-setup` |
| 想定 URL | `https://github.com/stein2nd/global-npm-setup` |
| README | インストール手順 + OS 別セットアップ |
| シリーズ | Global Package Setup (姉妹: `global-composer-setup`) |

## トレードオフを受け入れる理由 `{@npm-publish:s-h011}`

v1廃止に伴い publish 運用が必須になるが、管理ツールとしての利便性と `@s2j/docs-linter` 更新管理の目的に合致するため、受け入れます。

| トレードオフ | 受け入れ理由 |
| --- | --- |
| **npm publish 依存:** dependencies 一覧の変更は publish (または開発時の link) が必要 | 一覧の正本を1箇所に固定し、自宅 macOS と勤務先 Windows 11が同一 tarball を参照できる。`@s2j/docs-linter` と同じ ncu → publish → `npm update -g` フローで更新管理できる。 |
| **カスタム一覧:** 勤務先だけ別 pkg 集合にするには fork か overlay が必要 | overlay manifest を実装済み。`user-deps.json`、`global-npm add` で追加分を管理し、upstream は `npm update -g @s2j/global-npm` で同期する。 |
| **ビルド成果の公開:** Vite 後はソースそのものではなく `dist/` が bin になる | CLUI の起動を単純にする。ソースは GitHub で公開し、GPL-3.0-or-later を維持する。 |

## 関連ドキュメント `{@npm-publish:s-h012}`

* [naming.md](./naming.md): パッケージ名と bin
* [layout.md](./layout.md): 同梱パス
* [license.md](./license.md): GPL とソース公開

## ステータス `{@npm-publish:s-h013}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/npm-publish.md](./archive/v2-specs/npm-publish.md)。
