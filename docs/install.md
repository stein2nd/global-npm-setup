# Global npm Package Setup - install 方式

`global-npm install` の方式です。

## 背景 `{@install:s-h001}`

`global-npm install` の実装方式について、v1の jq 列挙 (A 型)、setup ディレクトリでの `npm install -g` (B 型)、列挙して明示 install (C 型) を比較検討しました。
**ncu との整合** および **依存 CLI を PATH に載せる** ことを最優先し、**C 型を採用** します。

v2.1以降、install の入力は **実効 `package.json`**、`$SETUP_DIR/package.json` です ([layout.md](./layout.md))。

FOP 再構成後も C 型の意味論は変えません。
変わるのは、列挙と spec 組み立てを **ドメインの純関数** に置き、`npm view` / `npm install -g` を **アダプタ** に閉じることです。

## 方式の比較 (要約) `{@install:s-h002}`

| 方式 | 概要 | CLI on PATH | ncu 整合 | OS 非依存 |
| --- | --- | --- | --- | --- |
| A. jq 列挙 | `npm install -g $(jq …)` | ◎ | ◎ | △ (jq + シェル) |
| B. setup で `npm install -g` | メタ pkg のみ global install | △ | △ | ◎ |
| **C. 列挙して明示 install** | 実効 `package.json` を読み、明示 global install | ◎ | ◎ | ◎ |

### B 型を採用しない理由 `{@install:s-b}`

`npm install -g` (引数なし) は **カレント package を1つ global install** する npm の意味論であり、`dependencies` に列挙した CLI ツール (`textlint`、`ncu`、`s2j-docs-linter` 等) の `bin` を `{prefix}/bin` にリンクしません。

## 決定事項: C 型 (列挙 → 明示 `npm install -g`) `{@install:s-c-npm-install-g}`

### 挙動 `{@install:s-h005}`

1. `syncManifest()` で実効 `package.json` を最新化する。
2. 実効 package.json の `dependencies` を読む。
3. 各 `dependencies` の range を `npm view` で registry 上の具体バージョンに解決し、`npm install -g <name>@<version>…` を実行する (ncu が `check` で案内する形式と同等)。

v1の jq 処理と **npm 上の意味論は同一** です。シェルと jq を、CLUI 内の関数合成に移しただけです。

### `devDependencies`: B 案 (維持) `{@install:s-devdependencies-b}`

| 操作 | `dependencies` | `devDependencies` |
| --- | --- | --- |
| `check`、`update` (ncu) | 対象 | 対象。実効 package.json にマージ済みの分 |
| `install` | 対象 | **対象外** |

`user-deps.json` の `devDependencies` は ncu 管理用に実効 package.json にマージするが、global install はしません。

## ncu との整合 `{@install:s-ncu}`

| サブコマンド | 操作対象 | ncu、npm の入力 |
| --- | --- | --- |
| `global-npm check` | 更新確認のみ | 実効 `package.json` |
| `global-npm update` | バージョン範囲の書き換え | 実効 `package.json` |
| `global-npm install` | グローバルインストール | 実効 package.json の **dependencies** のみ |
| `global-npm upgrade` | **1件** グローバルインストール | 当該パッケージの concrete version (`npm install -g name@ver`) |

`upgrade` は全件 `update`+`install` の代替ではなく、実効 manifest の **1エントリ** と global 実体をそろえる操作です ([cli.md](./cli.md))。

### 整合のポイント `{@install:s-h008}`

* **install** が入れるパッケージ集合 = 実効 `package.json` の `dependencies`。
* **check、update** は実効 `package.json` の `dependencies` + `devDependencies` を読む。
* スコープ付き名称も `name@version` 形式で `npm install -g` に渡す (例: `@s2j/docs-linter@1.0.17`)。version は range から `npm view` で解決する。
* `update` で書き換えた semver 範囲が、直後の `install` で registry 上の最新バージョンとして反映される。

### 定番フロー `{@install:s-h009}`

```sh
global-npm check    # sync → 更新候補の確認
global-npm update   # 実効 package.json の semver 範囲を更新
global-npm install  # 更新後の範囲で各 pkg を global install
```

`global-npm install` 単体では ncu は実行しません。

## 実装概要 (FOP) `{@install:s-fop}`

application の `handleInstall` は、次の合成です。

```ts
prepare(); // application: syncManifest (domain merge + adapters I/O)

const dependencies = readDependencies(materializedPkgPath); // adapter

const specs = Object.entries(dependencies).map(([name, range]) =>
  toGlobalInstallSpec(name, range, { pinVersion: true }),
); // domain の文字列組み立て + 必要なら npm view アダプタ

if (specs.length === 0) {
  console.error('No dependencies to install.');
  process.exit(1);
}

runNpm(['install', '-g', ...specs]); // adapter (win32 では shell: true)
```

Clean Coding として、`toGlobalInstallSpec` は「名前と range から npm に渡す1引数を作る」以外を知りません。
空集合のエラーは application が扱い、npm の失敗はアダプタが exit code をそのまま返します。

### エッジケース `{@install:s-h011}`

| ケース | 対応 |
| --- | --- |
| `dependencies` が空 | エラー終了 (`exit code: 1`) |
| 自己参照 `@s2j/global-npm` | 他 pkg と同様に列挙 (自身も再インストール) |
| Windows | `shell: true` で `npm.cmd` を解決 |
| インストール失敗 | npm の exit code をそのまま返す |

## 移行 `{@install:s-h012}`

| 版 | setup、install 入力 |
| --- | --- |
| v1 | jq 列挙 |
| v2.0.x | package root の `package.json` |
| v2.1以降 | 実効 `package.json` (`$SETUP_DIR/package.json`) |
| 今後 (実装再構成) | 入力契約は v2.1のまま。内部を FOP + Vite に移す |

## 関連ドキュメント `{@install:s-h013}`

* [cli.md](./cli.md): サブコマンド全体
* [layout.md](./layout.md): overlay manifest、`$SETUP_DIR`
* [specs.md](./specs.md): レイヤ方針

## ステータス `{@install:s-h014}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/install.md](./archive/v2-specs/install.md)。
