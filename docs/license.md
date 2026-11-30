# Global npm Package Setup - ライセンス GPL-3

Global Package Setup シリーズ (本プロジェクト) のライセンス方針です。

## 背景 `{@license:s-h001}`

v1.0.0は MIT ライセンスでした。
v2では npm 公開し `@s2j/docs-linter` (GPL-2.0-or-later) と同一エコシステムとして運用します。
併せて、ライセンスを **GPL-3.0-or-later** に変更しました。

Vite / FOP への再構成があっても、ライセンスは変更しません。

## 決定事項 `{@license:s-h002}`

| 項目 | v1.0.0 | v2以降 |
| --- | --- | --- |
| ライセンス | MIT | GPL-3.0-or-later |
| LICENSE ファイル | なし | GNU GPL v3全文を追加 |
| package.json `"license"` | `"MIT"` | `"GPL-3.0-or-later"` |

### GPL-3.0-or-later を選ぶ理由 `{@license:s-gpl-3-or-later}`

* `@s2j/docs-linter` が GPL-2.0-or-later。同一 maintainer のツール群として copyleft の方向性をそろえる。
* Global Package Setup シリーズ (姉妹 `global-composer-setup` を含む) でも、同じ copyleft 方針をデフォルトとする。
* `-or-later` により将来の GPL 改訂版への適用を許容できる。
* npm registry 上でも SPDX として広く認識されている。

## 変更対象ファイル (v2で実施済み) `{@license:s-v2}`

| ファイル | 変更内容 |
| --- | --- |
| `LICENSE` | 新規作成 (GPL v3全文 + Copyright 表記) |
| `package.json` | `"license": "GPL-3.0-or-later"` |
| `README.md` | ライセンス節を追加 |
| `CHANGELOG.md` | v2.0.0にライセンス変更を明記 |

## Copyright 表記 `{@license:s-copyright}`

```
Copyright (C) 2024-2026 Koutarou ISHIKAWA

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.
...
```

## 依存パッケージとの関係 `{@license:s-h006}`

本プロジェクトは **グローバル npm パッケージの一覧と CLUI** を提供します。

* `dependencies` に列挙するパッケージ (textlint、docs-linter 等) を **ソース同梱して再配布するわけではない**。
* CLUI 自身のソースコードが GPL-3.0-or-later で公開される。
* Vite が `dist/` にビルド成果を出しても、対応するソースは Git リポジトリで公開する。
* 各 dependency のライセンスは個別に遵守する (`npm ls`、各 package の LICENSE を参照)。

tarball に `src/` を含めるかは、実装時に GPL 対応と配布サイズを見て決めます。
`repository` フィールドによるソース公開は維持します。

## バージョニング `{@license:s-h007}`

MIT → GPL-3.0-or-later は **後方互換のないライセンス変更** のため、**v2.0.0 (メジャー bump)** としました。
以降の FOP / Vite 再構成が公開 API (コマンド、マニフェスト契約) を壊さなければ、メジャー bump は不要です。

## 関連ドキュメント `{@license:s-h008}`

* [naming.md](./naming.md): パッケージ名
* [npm-publish.md](./npm-publish.md): 公開物と `files`

## ステータス `{@license:s-h009}`

**確定:** 2026-08-15。以前の版は [archive/v2-specs/license.md](./archive/v2-specs/license.md)。
