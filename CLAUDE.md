# CLAUDE.md

handism の Astro 製ポートフォリオ（https://handism.github.io/）。外向けの説明は README.md、開発上の約束事はこのファイルにまとめる。

## ページ構成

- `/` のみの1ページ構成（`src/pages/index.astro`）と、中が空の小屋を描いた 404 ページ（`src/pages/404.astro`、`noindex`）。旧デザイン案（The Edit・Midnight Lab・Elsewhere）と比較ページは削除済み
- デザインテーマは「Cutaway」（断面図。2026-12-29 に「サウナポップ」から全面刷新）。元の規則は別リポジトリ design-patterns の `designs/cutaway/DESIGN.md`。特に守ること：
  - 紅（`--cut`）は断面図の切り口だけに塗る。文字・ボタン・飾り・警告には使わない
  - 墨（`--ink`）で塗る部品は1つの図に1種類だけ（ヒーローはストーブ、Mini Brain はメモ、Local FM Chat はモデル）。ほかの部品は灰色（`.part`）。引き出し線は、紅と墨の上を通る所だけ白（`.lead.on`）
  - 外は灰色（`--ground`）、中は白（`--inside`）。影・グラデーション・半透明・アイコン・絵文字は使わない。角丸は 4px まで
  - 断面図は1ページ3つまで（ヒーローの小屋・Mini Brain・Local FM Chat で上限）。作品を足すときは実際の画面のスクリーンショットにする
  - 壁の穴には意味がある。Local FM Chat の外壁に穴がないのは外部への通信が要らないため、Mini Brain の外壁の穴はモデルのダウンロードだけに使うため。仕様が変わったら図も直す
  - 動きは最初の「切る」と「蒸気が流れる」の1回だけで、約3秒で終わる。動き続けるものがないので停止ボタンは置いていない。繰り返す動きを足すなら停止ボタンも要る
- 色は `cutaway.css` の `:root` の変数で管理する。Windows などのハイコントラスト表示（`forced-colors`）では塗りが消えるので、ボタンの枠線と選択中のフィルターの色を別に指定している
- 部品の名前は、幅 1168px 以上では図の中に直接書き、それより狭いと番号と一覧に切り替わる（901px 以上では5つの名前を1行に並べる）。700px 以下では、作品一覧までのスクロールを減らすため、名前・番号・引き出し線と温度の注記を隠し、小屋とつまみだけにする（2027-01-01）。900px 以下では文章を図の上に移し、図の左側を画面の外へ出して大きく見せる
- 901px 以上では、ヒーローの文章とボタンを小屋の左に置き、地面の 40px 上にそろえる。文字の大きさ（22px）は、文章とボタンの高さが小屋の軒先から地面までとほぼ同じになるように決めた（2027-01-01）。図の `viewBox` や地面の高さを変えたら `.say` の `margin-top` も直す
- つまみは、901px 以上では小屋の真上に置き、つまみの中心と切れ目の横位置をそろえて、屋根まで細い線（`#guide`）を下ろす。900px 以下では文章が図の上に来るので、図の下に置いて線は隠す。700px 以下では図の左側が画面の外なので、動かせる範囲も見えている部分（`phoneCutMin` から）に狭める。図の `viewBox` や `cut` の範囲を変えたら `.move` の位置も確かめる（2027-01-01）
- 作品一覧の一言説明（`.project-ja`）は、すぐ上の作品名と競わないように太さ500にする。詳細ダイアログでは文章の見出しになるので700のまま（2027-01-01）
- 作品一覧の件数（`.result-count`）は、絞り込みボタンの数字と同じなので画面には出さず、スクリーンリーダー用にだけ残す。スマホでは、絞り込みボタンと、作品ごとの「最新版を入手」＋「詳細を見る」が、幅 360px 以上で1行に収まるように余白を詰めている（2027-01-01）。文言を長くすると折り返すので注意
- canonical と OGP（`public/og.png`）、人物の構造化データ（JSON-LD の `Person`。`index.astro` から `Base.astro` の `head` スロットに入れる）を設定
- sitemap は `@astrojs/sitemap` で生成し、noindex の 404 は除外する。`public/robots.txt` が `sitemap-index.xml` を指す
- フッターは `<main>` の外に置く（`<main>` の中だとスクリーンリーダーがフッターのランドマークとして扱わない）
- アイコンは `public/favicon.svg`（紅のかたまりを「h」の形に掘った部屋の断面。縦棒が煙突、足元の墨がストーブ。16px でにじまないよう、座標は4の倍数にそろえる）と、iOS のホーム画面用の `public/apple-touch-icon.png`（180×180。iOS が角を丸めるので背景を端まで塗る）
- フッターの著作権表示の年はビルド時の年が入る

## コードの配置

- `src/data/projects.ts`：作品情報、作品数、カテゴリー一覧
- `src/data/expertise.ts`：自己紹介欄の技術と、それを使った作品の説明。説明文の中の作品名は `ProjectPhrases.astro` が自動で詳細ダイアログへのボタンにするので、`projects.ts` の `title` と同じ表記で書く
- `src/data/links.ts`：GitHubのURL
- `src/data/sauna.ts`：ヒーローの小屋の間取り（切る位置の範囲と初期値、つまみから屋根への線、場所の境目、部品の名前・番号・引き出し線と、外壁に隠れる位置）。図・名前の一覧・つまみで共有する。壁や家具の形は `SaunaSection.astro` に直接書いているので、動かしたら両方を直す
- `src/utils/format.ts`：ビルド時表示と絞り込みスクリプトで共有する件数表示
- `src/components/ProjectCard.astro` / `ProjectDialog.astro`：作品一覧と詳細。画像部分は `ProjectVisual.astro`（スクリーンショットがあれば画像、なければ図とその説明文。どちらもない作品はビルドエラーになる）、デモ・最新版へのボタンは `ProjectAction.astro`
  - 一覧の画像と作品名はマウス用の近道で、キーボードでは「詳細を見る」ボタンから開く。閉じるとフォーカスはこのボタンに戻る
  - 詳細ダイアログは、スクロールしても作品名が分かるように、上に固定した帯に作品名を出す。スクリーンショットは切らずに全体を見せ、画面の高さの56%までに収めて下の文章も見えるようにする
  - 詳細ダイアログは開くとURLに `#<作品id>` が付く。ページ内から開くと履歴を1つ追加するので、ブラウザ・スマホの「戻る」で閉じられる。閉じるボタンや Esc で閉じたときは `history.back()` でその履歴を戻す。共有リンク（`/#<作品id>`）から開いた場合は履歴を追加しないので、「戻る」でサイトを離れる（`src/scripts/dialog.ts`）
- `src/components/cutaway/`：図の SVG。`SaunaSection.astro`（ヒーローの小屋。1m＝100単位。`empty` を付けると 404 用の空の小屋）、`MiniBrainSection.astro`、`LocalModelSection.astro`、`MemoSidebar.astro`（断面ではなく画面の略図）
- `src/components/Phrases.astro` / `Prose.astro`：文章の改行。折ってはいけないまとまりの決め方は `src/utils/lines.ts`
- `src/scripts/cut.ts`：ヒーローのつまみで小屋を切る位置を動かす。部品の名前は、外壁に隠れる位置（`data-edge`）まで来たら消す。外壁の範囲（`#cutter`）と切り口の範囲（`#opening`）を一緒に動かす。切り口を外壁の下に残すと、境目から紅が細く透けるため。スクリーンリーダーには座標ではなく「サウナ室、18%」のように場所の名前で伝える（`aria-valuetext`）。場所の境目は `src/data/sauna.ts` の `places`
- `src/scripts/filter.ts`：作品一覧の絞り込み。スクリプトはどれも `index.astro` から読み込み、404 ページには入れない
- `src/styles/cutaway.css`：サイト全体の CSS

## コンテンツの方針

- 作品情報は公開リポジトリのREADMEをもとに `src/data/projects.ts` で手動管理（GitHubの自動同期・活動履歴の取得は未実装）。最終確認は 2026-12-12
- 詳細ダイアログのリンク：Ouchi Sauna・Sauna Itta・Sauna Simulator は公開デモ、Memo Explorer・Local FM Chat（VSIX）・Mini Brain（APK）は GitHub の最新リリースページ（`/releases/latest`）。バージョン更新時にこちらの修正は不要
- 技術紹介で習熟度や業務経験は推定しない
- 英単語と日本語の間に半角スペースを入れない（例：「SREをしています」「VS Code拡張」）。スペースがあるとスマホで「す。」だけが次の行に送られるなど、不自然な改行になるため。英単語どうしの間（`VS Code` など）と、数字の前は対象外。整形で JSX のテキストが英単語の後ろで折り返されると、改行がスペースになるので注意
- 改行は文章の種類で分ける。CSS の `word-break: auto-phrase` は Safari で効かず、本文では行の長さが大きくばらつくので使わない
  - 見出し・一言説明（`ja`）・図の説明文・ヒーローの文など短い文は `Phrases.astro`。「、」「。」の後と、文章に書いた `|` の位置だけで折る。1つのまとまりは幅 320px の1行に収める（本文の大きさで17文字まで）
  - 作品の説明などの本文は `Prose.astro`。行の長さがそろうように普通に折り、名前（`VS Code` など）・5文字までのカタカナ語・それぞれの文の最後の数文字だけは途中で折らない。割れると困る言葉は `lines.ts` の `names` に足す
  - 詳細ダイアログの文章（`detail`）は段落ごとの配列。話題が変わる所で分け、苦労した話は1つの段落にする
- キャッチコピー・自己紹介・作品説明は本人へのインタビュー（2026-12-10）をもとにした文章。です・ます調で、抽象的なスローガンや「〜を、〜に。」型の体言止めは使わず、作った理由・苦労・現状を具体的に書く。見出しは、このサイトでしか言えない事実か、ただの名前（「自己紹介」など）にする。「必要になったら、自分で作る。」のように「、」で一拍おいて言い切る、誰にでも当てはまる見出しは、AIっぽく見えるため本人の希望でやめた（2026-12-29）。作品の紹介文は一覧で続けて読まれるので、「〜したくて作りました」のような同じ型をくり返さない
- 本人の情報：企業所属の SRE。名乗りは handism、顔写真は載せない。自分が使うものだけを必要になったら作り、サーバー費用や攻撃対策を避けてローカルで動くものを好む。サウナ好き
- ヒーローの断面図はサウナ小屋。小屋は架空のものだと図の近くに書く
- ヒーローに見出しは置かず、作品一覧の見出しは「作ったもの」だけにする。「近所にサウナがないので、ブラウザに作りました。」「作った6個のうち、3個がサウナ関連です」は、本人の希望と、スマホで作品一覧までのスクロールが長いことからやめた（2027-01-01）。ページの `h1` はヘッダーのサイト名
- 作品ビジュアルは、公開デモがある作品（Ouchi Sauna・Sauna Itta・Sauna Simulator）は実際の画面のスクリーンショット（`src/assets/projects/<id>.png`、`projects.ts` の `screenshot`）、それ以外は図。図は公開リポジトリの README で確かめた事実だけを描き、図であることを下の説明文に書く。画像生成・他者の画像は使わない
- フォントは Murecho（400・500・700）。Astro のフォント機能（`astro.config.mjs` の `fonts`）でビルド時に Google Fonts から取得し、このサイトから配信する（閲覧時に外部へ通信しない）。CSS では `var(--font-murecho)` で使い、`Base.astro` の `<Font>` が `@font-face` と先読み（`preload`）を出力する。フォントは `src` 内の `.astro`・`.ts`・`.css` に出てくる文字と ASCII だけに絞っている（`astro.config.mjs` の `usedGlyphs`。全ウェイト入りの可変フォント1ファイル・約102KB）。文字はビルド時に自動で集めるので、文章を変えても手作業は不要
  - `src` の外や実行時に外部から取得した文字を表示すると、その文字だけ別のフォントになる。表示する文章は `src` に書く
  - Murecho に入っていない漢字もある（例：「蜃」）。テスト「every character is drawn with the site font」が落ちたら、かな書きや別の言葉にする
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
- テスト範囲：トップページのフィルター・ダイアログ（URLハッシュでの開閉と「戻る」「進む」での開閉を含む）・キーボード・自己紹介欄の作品名から詳細が開くこと・ダイアログの作品名がスクロール後も見えること・タブレット幅で部品の名前が1行に並ぶこと・小屋を切る位置のつまみ（切れ目の真上にあること、スマホで動く範囲を含む）・文章の選択でダイアログが閉じないこと・ハイコントラスト表示（Chrome 系のみ）・モーション低減設定への追従・スマホ幅（320〜430px）での横はみ出し、短い文や名前が途中で折れないこと、絞り込みと作品のボタンが1行に収まること（360px 以上）、本文の折ってはいけない部分（名前・短いカタカナ語・文の最後）に印が付くこと（`splitProse`）、フッターの「ページ上部へ」でヘッダーまで戻ること、削除した旧デザイン案と試作のURLが404になること、トップページ（ダイアログ内を含む）と404ページの全文字がサイトのフォントで表示されること（図の中を含む。Chrome 系のみ）、フォントを含め外部へのリクエストがないこととフッターのランドマーク。実機スマートフォンと Safari アプリそのものは対象外（WebKit は Safari と同じ系統のエンジンだが、同一ではない）
- `npm run capture`：4321 ポートの dev/preview サーバー（`BASE_URL` で変更可）からトップページのPC・スマホの画像を撮影し、OSの一時ディレクトリの `handism-portfolio-previews/` に保存（`CAPTURE_DIR` で変更可）
- `npm run project-shots`：公開デモ（handism.github.io 上の各リポジトリ）を 1440×1000 で撮影して `src/assets/projects/` を更新。デモの見た目が変わったら実行する。ビルド時に WebP へ変換される
- `npm run og-image`：トップページのヒーローを 1200×630 で撮影して `public/og.png` を更新（ヘッダー・ボタン・つまみと線・注記は隠す）
- `npm run touch-icon`：`public/apple-touch-icon.png` を生成する。図柄は `scripts/touch-icon.mjs` に favicon.svg から写しているので、favicon を変えたら両方を直して実行する
- 撮影スクリプトのブラウザ起動（ローカルは Chrome、CI は同梱 Chromium）と保存先パスの解決は `scripts/browser.mjs` に共通化している

## デプロイ

`.github/workflows/deploy.yml`：`main` への push で Node.js 24 を使い、依存インストール → 整形チェック → 型チェック → ビルド → Playwright テストを実行し（ビルド時に Google から取得するフォントは1件の取得失敗でビルドが落ちるので、ビルドを最大3回再試行する。取得したフォントは `node_modules/.astro/fonts` を actions/cache に保存し、`src` と設定が同じなら再利用する）、成功した成果物を GitHub Pages へデプロイ。PRでは検証のみ。テストが失敗すると、画面と操作の記録（Playwright の trace）が Actions の成果物 `playwright-report` に残る。Actions画面から手動再デプロイ可。Settings → Pages → Source は GitHub Actions。

## 依存の更新

`.github/dependabot.yml`：npm と GitHub Actions の更新 PR を毎週まとめて作成する。PR では deploy.yml の検証が走る。TypeScript のメジャー更新は `ignore` で止めている（`@astrojs/check` 0.9.x が peer で TypeScript 5・6 しか受け付けず `npm ci` が失敗するため。2026-12-10）。`@astrojs/check` が 7 に対応したら外す

## 既知の課題

- `npm audit`（2026-12-29、Astro 7.5.3 / Vite 8.4.3）でパッケージ単位で5件（moderate 3件・high 2件）。修正版なし。high（vite・undici・zod など）は Dependabot のセキュリティ更新（PR #3）で解消済み。`semver` の ReDoS（2026-12-22 に `npm update semver` で 7.8.6 へ更新済み）も解消済み
  - 内容は `css-what` の3件（セレクターの区切り文字をそのまま通す／深い入れ子でスタックあふれ）と `domutils` の6件（high 2件：`removeSubsets()` の計算量爆発と `getFeed()` の増殖、moderate 4件：深い入れ子でスタックあふれ／計算量の爆発）。どちらも `astro` → `svgo` → `css-select` の経路で、依存元の4パッケージが件数に数えられている
  - `svgo` は Astro が SVG ファイルを import したときの最適化で使う。このサイトは SVG を `.astro` ファイルに直接書いていて import していない。また、扱うのは自分で書いた CSS だけで外部からの入力はないため、実害はない
  - 公開サイトは静的ファイルのみで、これらの依存は閲覧者に届かない
  - vite の dev サーバーには外部から接続されると問題になる脆弱性が続いて見つかっているので、`dev` / `preview` の `--host 127.0.0.1` は外さない（LAN 公開しない）
  - Astro の更新時（Dependabot の PR）に修正版を再確認する。自動修正がダウングレードを提案しても適用しない
