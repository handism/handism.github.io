# handism.github.io

handism のポートフォリオサイトです。公開中のリポジトリを紹介しています。

**https://handism.github.io/**

![handism portfolio](public/og.png)

- 作品のカテゴリー絞り込みと詳細表示（公開デモ・最新リリースへのリンク付き）
- ヒーローはサウナ小屋の断面図で、つまみで切る位置を動かせます
- 動きは最初の1回だけで、端末のモーション低減設定にも従います
- キーボード操作・スマートフォン幅に対応

作品ビジュアルは、公開デモがある作品（Ouchi Sauna・Sauna Itta・Sauna Simulator）は実際の画面のスクリーンショット、それ以外はSVGで描いた図です（実際のアプリ画面ではありません）。

## 開発

Astro / TypeScript / Playwright。Node.js 22.12 以上が必要です（`package.json` の `engines`。CI は Node.js 24）。

```sh
npm ci
npm run dev            # http://127.0.0.1:4321/
npm run check          # 型チェック
npx playwright install webkit   # 初回のみ。Safari 系のテスト用
npm run test:browser   # ブラウザテスト（Chrome と WebKit）
```

`main` への push で GitHub Actions がチェックとテストを実行し、GitHub Pages へデプロイします。
