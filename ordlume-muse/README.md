# OrdLume（Muse 版）サイト初版 — 2026-12-27 構築

置き場所：`~/workspace/goals/ordlume/site-muse/`（このフォルダがそのまま静的サイトのルート）

## 構成

| パス | 内容 | 状態 |
|---|---|---|
| `index.html` | トップ。5つの種類への入口＋サイトの約束（緊急・避難情報に広告・課金を置かない等） | 完成 |
| `style.css` | 共通 CSS。readiness-v2 系トークン（緑基調・civic）、スマホ優先 | 完成 |
| `favicon.svg` | 既存サイトの utility-favicon を流用 | 完成 |
| `stockpile/index.html` | 備蓄・消費期限管理ツール（制作済み `files/stockpile/index.html` を取り込み） | 完成 |
| `procedures/index.html` | 生活手続きチェックリストの受けページ（範囲と約束のみ、準備中を明記） | 受けページ |
| `gear/index.html` | 装備・備蓄品の比較の受けページ（比べ方の約束のみ、準備中を明記） | 受けページ |
| `risk/index.html` | 地域リスク判定メモの受けページ（線引きのみ、準備中を明記） | 受けページ |
| `log/index.html` | 点検ログの受けページ（記録の形のみ、準備中を明記） | 受けページ |

## ツール取り込み時の修正（site-muse 側コピーのみ、元ファイルは無変更）

- 京都版サイト前提のリンク切れを修正：`../plan.html` リンクを除去、`../sources.html` を農林水産省の食品ストックページへの外部リンクに差し替え、トップへのリンク文言を「OrdLume トップ」に変更、favicon を `../favicon.svg` に変更。
- 注意：ツール内の canonical / OG URL は既存本番（ordlume.vercel.app/stockpile/）のまま。Muse 版の公開 URL が決まったら差し替えること。
- 全ページ `noindex,follow` で作成（公開先と URL が確定するまで検索に出さない）。公開時に外す。

## 公開経路の調査結果（2026-12-27 実測）

既存の権限で Muse が完結できる Ordlume 専用経路は、現時点では存在しない。

- **Vercel**：Muse の Vercel コネクタは未接続（status = not_connected）。接続すれば、既存プロジェクトには触らず新規プロジェクトとしてデプロイできる見込み。
- **GitHub**：Muse の GitHub 接続は stratumpraxis アカウントのみ。専用 repo `ordlumecontact-ux/ordlume.`（末尾ドット）への書き込み権限はなく、stratumpraxis 側に repo を作るとレーン混在になる。gh CLI は未ログイン。
- **Cloudflare Pages**：Muse の接続は N-type と StructureFlow のアカウント専用で、Ordlume のアカウントではない（使うとレーン混在）。
- **Netlify**：CLI・トークンとも無し。

## 公開に必要な最後の一手（Praxis の操作は1回だけ）

1. Praxis が Vercel コネクタの接続リンク（https://agent.meta.ai/connectors/connect/vercel）を開き、**既存 ordlume プロジェクトを持つ Vercel アカウント**で接続を承認する。
2. 以後は Muse が完結できる：新規プロジェクト（例：ordlume-muse）をこのフォルダから作成・デプロイ → 公開 URL を実画面で読み戻し → ツールの canonical / OG を新 URL に差し替え → 全ページの noindex を外す → 再デプロイ。

代替案（接続先のアカウントが合わない場合）：ordlumecontact-ux の GitHub アカウントで Muse の GitHub App に専用 repo へのアクセスを許可する経路。手順はその時点で案内する。

## 既存サイトについて

既存本番（ordlume.vercel.app、京都版）には一切触っていない。保全のみ。
