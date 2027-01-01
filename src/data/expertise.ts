interface Expertise {
  title: string;
  stack: string;
  /** "|" marks where the line may break. Project titles become links; see ProjectPhrases.astro. */
  description: string;
}

export const expertise: readonly Expertise[] = [
  {
    title: 'Webフロントエンド',
    stack: 'React / Next.js / TypeScript',
    description: 'Sauna Simulatorと|Sauna Ittaの画面まわり。',
  },
  {
    title: 'オンデバイスAI',
    stack: 'Kotlin / Android / RAG',
    description: 'Mini Brain。推論はスマホの中だけで|完結します。',
  },
  {
    title: '開発ツール',
    stack: 'VS Code API / GitHub Actions',
    description:
      'Memo ExplorerとLocal FM Chat。VS Code拡張として配布しています。',
  },
  {
    title: 'バックエンド・インフラ',
    stack: 'Rails / PostgreSQL / Terraform',
    description:
      'Sauna IttaのAPI。本業に活かせるかと思い、後から追加しました。',
  },
];
