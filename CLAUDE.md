# CLAUDE.md

handism の Astro 製ポートフォリオ（https://handism.github.io/）。外向けの説明は README.md、開発上の約束事はこのファイルにまとめる。

## ページ構成

- `/` のみの1ページ構成（`src/pages/index.astro`）と、サウナポップの見た目の 404 ページ（`src/pages/404.astro`、`noindex`）。旧デザイン案（The Edit・Midnight Lab・Elsewhere）と比較ページは削除済み
- デザインテーマは「サウナポップ」（2026-12-10 に全面刷新）。クリーム地にこげ茶の太い輪郭線とずらした影、ピル型ボタン・ステッカー風の部品を使う。配色はサウナ室の木・ストーブの熱（オレンジ）・水風呂（ブルー）・外気浴（ミント）で、ヒーロー（サウナ室）→ 作品 → 自己紹介（水風呂）→ フッター（外気浴）の流れに対応させている
- 色・線・影は `base.css` の `:root` の変数（`--hot` `--water` `--line` `--shadow` など）で管理する。作品カードの色は `projects.ts` の `tone` で作品ごとに指定する
- 画像の上に載る丸いボタン（カードの＋・ダイアログの×・モーション停止）は `--shadow-sticker` で白い縁を付ける。こげ茶の線と影だけだと暗いスクリーンショットに溶けて見えない
- フォーカス枠は、クリームと白の上では青（`--water-deep`）、木目とミントの上ではこげ茶、画像の上ではこげ茶を白で挟んだ二重の枠にする。青は木目の上で 2.0:1、ミントの上で 2.6:1 しかない
- canonical と OGP（`public/og.png`）、人物の構造化データ（JSON-LD の `Person`。`index.astro` から `Base.astro` の `head` スロットに入れる）を設定
- sitemap は `@astrojs/sitemap` で生成し、noindex の 404 は除外する。`public/robots.txt` が `sitemap-index.xml` を指す
- フッターは `<main>` の外に置く（`<main>` の中だとスクリーンリーダーがフッターのランドマークとして扱わない）
- アイコンは `public/favicon.svg`（オレンジのステッカーに湯気の立つ小文字の「h」。輪郭線とずらした影はサイトの部品と同じ）と、iOS のホーム画面用の `public/apple-touch-icon.png`（180×180。iOS が角を丸めるので、外枠なしで背景を端まで塗る）
- フッターの著作権表示の年はビルド時の年が入る

## コードの配置

- `src/data/projects.ts`：作品情報、作品数、カテゴリー一覧
- `src/data/expertise.ts`：About欄の技術と対応するプロジェクト
- `src/data/art.ts`：コンセプトイラストの種類（`Art.astro` の `type` の型）
- `src/data/links.ts`：GitHubのURL
- `src/utils/format.ts`：ビルド時表示と絞り込みスクリプトで共有する件数表示
- `src/components/ProjectCard.astro` / `ProjectDialog.astro`：作品一覧と詳細。画像部分は `ProjectVisual.astro`（スクリーンショットがあれば画像、なければイラスト）
  - 詳細ダイアログは開くとURLに `#<作品id>` が付く。ページ内から開くと履歴を1つ追加するので、ブラウザ・スマホの「戻る」で閉じられる。閉じるボタンや Esc で閉じたときは `history.back()` でその履歴を戻す。共有リンク（`/#<作品id>`）から開いた場合は履歴を追加しないので、「戻る」でサイトを離れる（`src/scripts/site.ts`）
- `src/components/MotionToggle.astro`：右下に固定表示するモーション停止ボタン
- `src/components/Icon.astro`：線のピクトグラム（温泉マーク・外部リンク・矢印・＋・×）。絵文字や記号の文字は見た目が端末で変わるので使わず、アイコンはここに SVG を追加して使う（作品イラスト内の画面のまねの記号は除く）
- `src/styles/global.css`：CSSの読み込み口。共通 → イラスト → テーマ（sauna-pop）→ 操作部品 → アニメーション → レスポンシブ の順序を維持する
  - ページのレイアウトとそのメディアクエリは `sauna-pop.css` に置く
  - モーション低減の指定は `animations.css`、共通のレスポンシブ指定は `responsive.css`

## コンテンツの方針

- 作品情報は公開リポジトリのREADMEをもとに `src/data/projects.ts` で手動管理（GitHubの自動同期・活動履歴の取得は未実装）。最終確認は 2026-12-12
- 詳細ダイアログのリンク：Ouchi Sauna・Sauna Itta・Sauna Simulator は公開デモ、Memo Explorer・Local FM Chat（VSIX）・Mini Brain（APK）は GitHub の最新リリースページ（`/releases/latest`）。バージョン更新時にこちらの修正は不要
- 技術紹介で習熟度や業務経験は推定しない
- 英単語と日本語の間に半角スペースを入れない（例：「SREをしています」「VS Code拡張」）。スペースがあるとスマホで「す。」だけが次の行に送られるなど、不自然な改行になるため。英単語どうしの間（`VS Code` など）と、数字の前は対象外。整形で JSX のテキストが英単語の後ろで折り返されると、改行がスペースになるので注意
- キャッチコピー・自己紹介・作品説明は本人へのインタビュー（2026-12-10）をもとにした文章。です・ます調で、抽象的なスローガンや「〜を、〜に。」型の体言止めは使わず、作った理由・苦労・現状を具体的に書く
- 本人の情報：企業所属の SRE。名乗りは handism、顔写真は載せない。自分が使うものだけを必要になったら作り、サーバー費用や攻撃対策を避けてローカルで動くものを好む。サウナ好き
- ヒーローのイラストはサウナストーブ（`Art.astro` の `stove`）。12分計の針・蒸気・ステッカーが動く
- 作品ビジュアルは、公開デモがある作品（Ouchi Sauna・Sauna Itta・Sauna Simulator）は実際の画面のスクリーンショット（`src/assets/projects/<id>.png`、`projects.ts` の `screenshot`）、それ以外はCSSのコンセプトイラスト。画像生成・他者の画像は使わない。イラストの作品名は Work 見出し横の注記に自動で列挙される
- フォントは LINE Seed JP。Astro のフォント機能（`astro.config.mjs` の `fonts`）でビルド時に Google Fonts から取得し、このサイトから配信する（閲覧時に外部へ通信しない）。CSS では `var(--font-line-seed)` で使い、`Base.astro` の `<Font>` が `@font-face` を出力する。フォントは `src` 内の `.astro`・`.ts`・`.css` に出てくる文字と ASCII だけに絞っている（`astro.config.mjs` の `usedGlyphs`。3ファイル・計約363KB。2026-12-24 までは全文字を363ファイルに分割して配信し、トップページで約880KB読み込んでいた）。文字はビルド時に自動で集めるので、文章を変えても手作業は不要
  - `src` の外や実行時に外部から取得した文字を表示すると、その文字だけ別のフォントになる。表示する文章は `src` に書く
  - `npm run dev` の起動中に新しい文字を書き足したときは、再起動するとフォントに入る
  - ビルドはフォント取得のために一時的にローカルの HTTP サーバーを開く。ポートの待ち受けを禁じたサンドボックスでは失敗する

## 開発コマンド

```sh
npm ci
npm run dev -- --port 4321
npm run check
npm run build
npm run preview -- --port 4322
npm run format          # 対象: src, tests, scripts, 設定ファイル
npm run format:check
```

## テスト・検証

- `npm run test:browser`：Playwright が 4322 ポートで本番ビルドのプレビューを起動してテストする。ビルドはしないので、変更後は先に `npm run build` を実行する。Chrome 系（`chromium`）と Safari 系（`webkit`）の両方で実行する。Chrome 系は、ローカルではインストール済み Google Chrome、CI（`CI` 環境変数あり）では同梱 Chromium を使う
  - WebKit はローカルでは初回と Playwright の更新後に `npx playwright install webkit` が必要。片方だけ実行するときは `npm run test:browser -- --project=chromium`
- 公開サイトに対して実行：`PLAYWRIGHT_BASE_URL=https://handism.github.io npm run test:browser`
- テスト範囲：トップページのフィルター・ダイアログ（URLハッシュでの開閉と「戻る」「進む」での開閉を含む）・キーボード・モーション設定（停止/再開とモーション低減設定への追従）・スマホ幅（320〜430px）での横はみ出し、フッターの「ページ上部へ」でヘッダーまで戻ること、削除した旧デザイン案のURLが404になること、トップページ（ダイアログ内を含む）と404ページの全文字がサイトのフォントで表示されること（作品イラスト内は対象外。Chrome 系のみ）、フォントを含め外部へのリクエストがないこととフッターのランドマーク。実機スマートフォンと Safari アプリそのものは対象外（WebKit は Safari と同じ系統のエンジンだが、同一ではない）
- `npm run capture`：4321 ポートの dev/preview サーバー（`BASE_URL` で変更可）からトップページのPC・スマホの画像を撮影し、OSの一時ディレクトリの `handism-portfolio-previews/` に保存（`CAPTURE_DIR` で変更可）
- `npm run project-shots`：公開デモ（handism.github.io 上の各リポジトリ）を 1440×1000 で撮影して `src/assets/projects/` を更新。デモの見た目が変わったら実行する。ビルド時に WebP へ変換される
- `npm run og-image`：トップページを 1200×630 で撮影して `public/og.png` を更新
- `npm run touch-icon`：`public/apple-touch-icon.png` を生成する。図柄は `scripts/touch-icon.mjs` に favicon.svg から写しているので、favicon を変えたら両方を直して実行する
- 撮影スクリプトのブラウザ起動（ローカルは Chrome、CI は同梱 Chromium）と保存先パスの解決は `scripts/browser.mjs` に共通化している

## デプロイ

`.github/workflows/deploy.yml`：`main` への push で Node.js 24 を使い、依存インストール → 整形チェック → 型チェック → ビルド → Playwright テストを実行し（ビルド時に Google から取得するフォントは1件の取得失敗でビルドが落ちるので、ビルドを最大3回再試行する。取得したフォントは `node_modules/.astro/fonts` を actions/cache に保存し、`src` と設定が同じなら再利用する）、成功した成果物を GitHub Pages へデプロイ。PRでは検証のみ。Actions画面から手動再デプロイ可。Settings → Pages → Source は GitHub Actions。

## 依存の更新

`.github/dependabot.yml`：npm と GitHub Actions の更新 PR を毎週まとめて作成する。PR では deploy.yml の検証が走る。TypeScript のメジャー更新は `ignore` で止めている（`@astrojs/check` 0.9.x が peer で TypeScript 5・6 しか受け付けず `npm ci` が失敗するため。2026-12-10）。`@astrojs/check` が 7 に対応したら外す

## 既知の課題

- `npm audit`（2026-12-26、Astro 7.5.1 / Vite 8.4.3）でパッケージ単位で5件（moderate 3件・high 2件）。修正版なし。high（vite・undici・zod など）は Dependabot のセキュリティ更新（PR #3）で解消済み。`semver` の ReDoS（2026-12-22 に `npm update semver` で 7.8.6 へ更新済み）も解消済み
  - 内容は `css-what` の3件（セレクターの区切り文字をそのまま通す／深い入れ子でスタックあふれ）と `domutils` の6件（high 2件：`removeSubsets()` の計算量爆発と `getFeed()` の増殖、moderate 4件：深い入れ子でスタックあふれ／計算量の爆発）。どちらも `astro` → `svgo` → `css-select` の経路で、依存元の4パッケージが件数に数えられている
  - `svgo` は Astro が SVG ファイルを import したときの最適化で使う。このサイトは SVG を `Icon.astro` に直接書いていて import していない。また、扱うのは自分で書いた CSS だけで外部からの入力はないため、実害はない
  - 公開サイトは静的ファイルのみで、これらの依存は閲覧者に届かない
  - vite の dev サーバーには外部から接続されると問題になる脆弱性が続いて見つかっているので、`dev` / `preview` の `--host 127.0.0.1` は外さない（LAN 公開しない）
  - Astro の更新時（Dependabot の PR）に修正版を再確認する。自動修正がダウングレードを提案しても適用しない
