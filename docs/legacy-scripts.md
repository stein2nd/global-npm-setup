# Global npm Package Setup - レガシースクリプト廃止

v1のシェル入口を廃止し、CLUI に一本化した理由です。

今後の FOP / Vite 再構成は、この一本化を前提に **中身の設計** を整えるものであり、シェルラッパーを復活させません。

## 背景 `{@legacy-scripts:s-h001}`

v1では `./install-global.zsh` と `~/bin/global-npm` (Zsh ラッパー) が install、更新フローの入口でした。
v2では `@s2j/global-npm` CLUI に統一し、両者を **廃止** しました。

Global Package Setup シリーズでは、パッケージマネージャーごとの入口を **そのエコシステムの標準配布** に載せます。
npm 実装では `npm install -g` が `{prefix}/bin` に `global-npm` を置く経路です。

## v1の構成 (2層) `{@legacy-scripts:s-v1}`

| 層 | ファイル | 役割 |
| --- | --- | --- |
| install 専用 | `./install-global.zsh` | setup ディレクトリで `npm install -g` (B 型) |
| オーケストレータ | `~/bin/global-npm` | `check`、`update`、`install` を `npm run ncu:*` に委譲 |

`install` サブコマンドと `install-global.zsh` は **別経路** でした。

```
global-npm install  →  npm run ncu:install  →  jq 列挙 + npm install -g … (A 型)
./install-global.zsh  →  npm install -g (引数なし、B 型)
```

## `./install-global.zsh` について `{@legacy-scripts:s-install-global-zsh}`

### 利点 `{@legacy-scripts:s-h004}`

| 利点 | 説明 |
| --- | --- |
| 極めて単純 | 12行。依存は zsh + npm のみ。 |
| リポジトリ同梱 | Git で追跡。npm publish 不要。 |
| 自己の位置解決 | `cd "$(dirname "$0")"` で setup ディレクトリを確定。 |
| PATH 不要 | `./install-global.zsh` で直接実行できる。 |
| install 専用 | 更新確認・書き換えと責務が分離。 |
| オフライン寄り | すでに clone 済みならネットワーク最小限。 |

### 欠点 `{@legacy-scripts:s-h005}`

| 欠点 | 説明 |
| --- | --- |
| B 型 install | 依存 CLI の `bin` が PATH に載らない ([install.md](./install.md) 参照)。 |
| Zsh 専用 | Windows、bash では動かない。 |
| 二重入口 | 本番は `ncu:install` 経由のことが多く、役割があいまい。 |
| ncu 非連携 | 単体では check、update フローに組み込めない。 |

## `~/bin/global-npm` ラッパーについて `{@legacy-scripts:s-bin-global-npm}`

### 利点 `{@legacy-scripts:s-h007}`

| 利点 | 説明 |
| --- | --- |
| 短いコマンド名 | どの cwd からも `global-npm check`。 |
| 3操作の統一入口 | check、update、install を1コマンド体系に。 |
| dotfiles 文化との親和性 | `~/bin` + `.zshrc` の PATH は UNIX ユーザーに馴染み深い。 |
| npm scripts への薄い委譲 | ロジックは `package.json` の `scripts` に置ける。 |
| カスタム容易 | シェルスクリプト1ファイルを編集するだけ。 |

### 欠点・脆弱性 `{@legacy-scripts:s-h008}`

| 欠点 | 説明 |
| --- | --- |
| Zsh 専用 | `${0:A:h}` 等は Windows 非対応。 |
| SETUP_DIR のあいまいさ | README では `~/bin/global-npm` に置く想定だが、`SETUP_DIR="${0:A:h}"` だと `~/bin` を指す。正しく動かすには setup 内に置いて symlink する等の追加手順が必要。 |
| 二重管理 | ラッパー + `package.json` scripts + `install-global.zsh`。 |
| PATH 設定が前提 | `~/.zshrc` 変更が必須。新マシンごとに再設定。 |
| install 経路の不一致 | ラッパー `install` → A 型、`install-global.zsh` → B 型。 |
| Mac 限定の再現 | 勤務先 Windows 11にはそのまま持ち込めない。 |

## 廃止し `@s2j/global-npm` CLUI に統一する `{@legacy-scripts:s-s2j-global-npm-clui}`

### 廃止の利点 `{@legacy-scripts:s-h010}`

| 利点 | 説明 |
| --- | --- |
| OS 非依存 | Node + npm のみ。macOS、Windows 11で同一。 |
| 入口の一本化 | check、update、install、sync、add、list が1つの CLUI。 |
| C 型 install | 列挙して明示 global install。ncu 整合を保ちつつ jq ランタイム不要。 |
| setup ディレクトリの明確化 | パッケージ root と `$SETUP_DIR` を分離 (overlay)。 |
| 標準的な PATH 管理 | `npm install -g` が `{prefix}/bin` に `global-npm` を置く。`~/bin` 不要。 |
| 新マシンセットアップ簡素化 | Node + `npm install -g @s2j/global-npm` で開始。 |
| 自己更新が可能 | `@s2j/global-npm` を `dependencies` に含め、C 型 install で自身も更新。 |
| npm エコシステム整合 | `@s2j/docs-linter` と同じ publish、update フロー。 |
| シリーズ整合 | 姉妹 `global-composer-setup` も「エコシステムの標準 bin」に載せる。 |
| 重複の解消 | zsh ラッパー、B 型 zsh、jq シェル展開が消える。 |
| ncu フローの明確化 | `install` から ncu を外し、check → update → install が明示的。 |

FOP + Vite は、この CLUI を **保守しやすい内部構造** にするための方針です。
配布形態 (npm の `bin`) とユーザーから見たコマンドは維持します。

### 廃止のトレードオフ `{@legacy-scripts:s-h011}`

| トレードオフ | 説明 | 受け入れ |
| --- | --- | --- |
| 初回 bootstrap | 先に `npm install -g @s2j/global-npm` が必要 | ◎ |
| npm publish 依存 | dependencies 一覧の変更は publish (または開発時の link) が必要 | ◎: [npm-publish.md](./npm-publish.md) 参照 |
| ネットワーク | 初回および更新時に registry 到達が前提 | ◎ |
| 純 dotfiles からの距離 | 「clone するだけ」より npm パッケージとしての運用に寄る | ◎ |
| カスタム一覧 | 勤務先だけ別 pkg 集合にするには fork か overlay が必要 | ◎: overlay manifest (`user-deps.json`) で対応済み |

## 横断比較 `{@legacy-scripts:s-h012}`

| 観点 | `install-global.zsh` | `~/bin/global-npm` | 廃止 → `@s2j/global-npm` |
| --- | --- | --- | --- |
| 対応 OS | macOS (Zsh) | macOS (Zsh) | macOS、Windows |
| 入口数 | install のみ (別系統) | 3操作 | 6操作 (CLUI で統一) |
| install 方式 | B 型 (不適) | A 型 (jq、ラッパー経由) | C 型 (列挙) |
| ncu 整合 | ✗ | △ (install だけ ncu 合体) | ◎ |
| setup ディレクトリ解決 | ◎ (`$0` 基準) | △ (README 通りだと誤り) | ◎ (`$SETUP_DIR`) |
| 新マシンセットアップ | clone + 実行 | clone + ~/bin + zshrc | Node + npm install -g |
| 保守箇所 | zsh (1) | zsh + scripts + jq | CLUI (1)。内部は FOP で分割 |
| npm 公開 | 不要 | 不要 | 必要 |

## 決定事項 `{@legacy-scripts:s-h013}`

| 項目 | 判断 |
| --- | --- |
| `install-global.zsh` | **廃止** (B 型かつ冗長) |
| `~/bin/global-npm` | **廃止** (npm global `bin` が代替) |
| コマンド名 `global-npm` | **維持** (`@s2j/global-npm` の `bin` フィールド) |
| 今後の内部実装 | FOP + Vite。シェル入口は復活させない |

### 移行時の注意 `{@legacy-scripts:s-h014}`

* Mac 既存環境では `~/bin/global-npm` を削除する (他ツール用に `~/bin` 自体は残してよい)。
* 同名ファイルが PATH 上で `@s2j/global-npm` の `global-npm` より優先されないよう確認する。

## 関連ドキュメント `{@legacy-scripts:s-h015}`

* [cli.md](./cli.md): CLUI 仕様
* [install.md](./install.md): C 型 install
* [npm-publish.md](./npm-publish.md): publish 依存の受け入れ理由
* [specs.md](./specs.md): シリーズと設計方針

## ステータス `{@legacy-scripts:s-h016}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/legacy-scripts.md](./archive/v2-specs/legacy-scripts.md)。
