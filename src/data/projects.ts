import type { ImageMetadata } from 'astro';
import type { ArtType } from './art';
import saunaSimulatorShot from '../assets/projects/sauna-simulator.png';
import saunaIttaShot from '../assets/projects/sauna-itta.png';

interface ProjectData {
  id: string;
  action: {
    kind: 'demo' | 'download';
    label: string;
    href: string;
  } | null;
  number: string;
  title: string;
  ja: string;
  category: string;
  filter: 'Web' | 'AI' | 'Tools';
  art: ArtType;
  /** Screenshot of the public demo. Without one, the concept illustration is shown. */
  screenshot?: ImageMetadata;
  description: string;
  detail: string;
  stack: readonly string[];
}

const projectData = [
  {
    id: 'sauna-simulator',
    action: {
      kind: 'demo',
      label: 'ブラウザで試す',
      href: 'https://handism.github.io/sauna-simulator/',
    },
    number: '01',
    title: 'Sauna Simulator',
    ja: '家でサウナに行った気分を味わう Web アプリ',
    category: 'Web アプリ',
    filter: 'Web',
    art: 'sauna',
    screenshot: saunaSimulatorShot,
    description:
      '近所にサウナがないので、家でも手軽に「行った感」を味わいたくて作りました。サウナから水風呂、外気浴までの流れを、環境音とアニメーションで再現します。',
    detail:
      'ステージごとの環境音は Web Audio API でクロスフェードさせ、呼吸ガイドも付けています。Blender で作った 3D モデルを組み込んだところ、読み込みが遅く MacBook Air も悲鳴をあげるようになったので、いまは軽くする方法を調整中です。',
    stack: ['React', 'TypeScript', 'Vite', 'Web Audio API'],
  },
  {
    id: 'sauna-itta',
    action: {
      kind: 'demo',
      label: 'デモを試す',
      href: 'https://handism.github.io/sauna-itta/',
    },
    number: '02',
    title: 'Sauna Itta',
    ja: '行ったサウナを日本地図で振り返る記録アプリ',
    category: 'Web アプリ',
    filter: 'Web',
    art: 'map',
    screenshot: saunaIttaShot,
    description:
      '行ったサウナの記録は前からつけていたのですが、日本地図の上に並べて眺めたくなって作りました。行きたい場所も登録できます。',
    detail:
      '最初はブラウザのローカルストレージに保存するだけのつもりでしたが、本業に活かせるかと思い、Rails と PostgreSQL のバックエンドを後から追加しました。GitHub Pages のデモはオフラインで動き、API を使うクラウド版と同じフロントエンドから生成しています。',
    stack: ['Next.js', 'TypeScript', 'Rails', 'PostgreSQL', 'Leaflet'],
  },
  {
    id: 'mini-brain',
    action: {
      kind: 'download',
      label: '最新版を入手（APK）',
      href: 'https://github.com/handism/mini-brain/releases/latest',
    },
    number: '03',
    title: 'Mini Brain',
    ja: 'Obsidian のメモに自然言語で質問できる Android アプリ',
    category: 'Android アプリ',
    filter: 'AI',
    art: 'brain',
    description:
      '普段のメモは Obsidian に書いています。その中身を自然言語で探したかったのと、API にお金をかけたくなかったので、端末内のローカル LLM で動くスマホアプリにしました。',
    detail:
      'キーワード検索とベクトル検索を組み合わせ、足りないときはエージェントが追加で探す設計です。ただ、RAG で回答の精度を出すのが想像以上に難しく、まだ思うような精度には届いていません。',
    stack: ['Kotlin', 'Android', 'RAG', 'On-device AI'],
  },
  {
    id: 'memo-explorer',
    action: {
      kind: 'download',
      label: '最新版を入手（VSIX）',
      href: 'https://github.com/handism/memo-explorer/releases/latest',
    },
    number: '04',
    title: 'Memo Explorer',
    ja: 'VS Code で Markdown のメモを取るための拡張機能',
    category: 'VS Code 拡張',
    filter: 'Tools',
    art: 'memo',
    description:
      'エディタを離れずに Markdown でメモを取りたくて、拡張機能を自作しました。VS Code と Cursor で使えます。',
    detail:
      '全文検索、デイリーノート、ブックマーク、ドラッグ＆ドロップでの整理に対応しています。GitHub Actions で複数の OS での動作を確認しています。',
    stack: ['TypeScript', 'VS Code API', 'GitHub Actions'],
  },
  {
    id: 'apple-fm-chatui',
    action: {
      kind: 'download',
      label: '最新版を入手（VSIX）',
      href: 'https://github.com/handism/apple-fm-chatui/releases/latest',
    },
    number: '05',
    title: 'Local FM Chat',
    ja: 'Mac 内蔵のローカル LLM と VS Code で会話する拡張機能',
    category: 'VS Code 拡張',
    filter: 'AI',
    art: 'chat',
    description:
      'macOS に Apple 公式のオンデバイスモデル（Foundation Models）が入ったので、チャット形式で使いたくて作りました。API キーも外部への通信も要りません。',
    detail:
      '選択した文章の要約・言い換え・英訳は、差分を確認してから適用できます。モデルの呼び出しは Swift のヘルパーで行い、会話はメモリ内にだけ保持します。',
    stack: ['TypeScript', 'Swift', 'VS Code API', 'Foundation Models'],
  },
] as const satisfies readonly ProjectData[];

export type ProjectId = (typeof projectData)[number]['id'];
export type Project = ProjectData & { id: ProjectId };
export const projects: readonly Project[] = projectData;
export const projectCount = projects.length;
export const projectCountLabel = String(projectCount).padStart(2, '0');
export const projectFilters = [
  'All',
  ...new Set(projects.map((project) => project.filter)),
];
/** Japanese labels for the filter buttons; the keys stay as data-filter values. */
export const filterLabels: Record<(typeof projectFilters)[number], string> = {
  All: 'すべて',
  Web: 'Web',
  AI: 'AI',
  Tools: '開発ツール',
};
export const filterCountLabel = (filter: (typeof projectFilters)[number]) =>
  String(
    filter === 'All'
      ? projectCount
      : projects.filter((project) => project.filter === filter).length,
  ).padStart(2, '0');
