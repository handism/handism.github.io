import type { ProjectId } from './projects';

interface Expertise {
  title: string;
  stack: string;
  description: string;
  projectId: ProjectId;
}

export const expertise: readonly Expertise[] = [
  {
    title: 'Web フロントエンド',
    stack: 'React / Next.js / TypeScript',
    description: 'Sauna Simulator と Sauna Itta の画面まわり。',
    projectId: 'sauna-simulator',
  },
  {
    title: 'オンデバイス AI',
    stack: 'Kotlin / Android / RAG',
    description: 'Mini Brain。推論はスマホの中だけで完結します。',
    projectId: 'mini-brain',
  },
  {
    title: '開発ツール',
    stack: 'VS Code API / GitHub Actions',
    description:
      'Memo Explorer と Local FM Chat。VS Code 拡張として配布しています。',
    projectId: 'memo-explorer',
  },
  {
    title: 'バックエンド・インフラ',
    stack: 'Rails / PostgreSQL / Terraform',
    description:
      'Sauna Itta の API。本業に活かせるかと思い、後から追加しました。',
    projectId: 'sauna-itta',
  },
];
