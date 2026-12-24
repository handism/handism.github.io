import type { ImageMetadata } from 'astro';
import type { ArtType } from './art';
import { formatIndex } from '../utils/format';
import saunaSimulatorShot from '../assets/projects/sauna-simulator.png';
import saunaIttaShot from '../assets/projects/sauna-itta.png';
import ouchiSaunaShot from '../assets/projects/ouchi-sauna.png';

interface ProjectData {
  id: string;
  /** GitHub repository name; may differ from `id` if the repo is renamed. */
  repo: string;
  action: {
    label: string;
    href: string;
  } | null;
  title: string;
  ja: string;
  category: string;
  filter: 'Web' | 'AI' | 'Tools';
  /** Card accent, chosen per project rather than by position in the list. */
  tone: 'hot' | 'water' | 'pink' | 'yellow' | 'mint';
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
    repo: 'sauna-simulator',
    action: {
      label: 'ブラウザで試す',
      href: 'https://handism.github.io/sauna-simulator/',
    },
    title: 'Sauna Simulator',
    ja: '家でサウナに行った気分を味わうWebアプリ',
    category: 'Webアプリ',
    filter: 'Web',
    tone: 'hot',
    art: 'sauna',
    screenshot: saunaSimulatorShot,
    description:
      '近所にサウナがないので、家でも手軽に「行った感」を味わいたくて作りました。サウナから水風呂、外気浴までの流れを、環境音とアニメーションで再現します。',
    detail:
      'ステージごとの環境音はWeb Audio APIでクロスフェードさせ、呼吸ガイドも付けています。Blenderで作った3Dモデルを組み込んだところ、読み込みが遅くMacBook Airも悲鳴をあげるようになりました。いまは軽い2Dを標準にして、3Dは設定から切り替えられる試験版として調整を続けています。',
    stack: ['React', 'TypeScript', 'Vite', 'Web Audio API', 'Three.js'],
  },
  {
    id: 'sauna-itta',
    repo: 'sauna-itta',
    action: {
      label: 'デモを試す',
      href: 'https://handism.github.io/sauna-itta/',
    },
    title: 'Sauna Itta',
    ja: '行ったサウナを日本地図で振り返る記録アプリ',
    category: 'Webアプリ',
    filter: 'Web',
    tone: 'water',
    art: 'map',
    screenshot: saunaIttaShot,
    description:
      '行ったサウナの記録は前からつけていたのですが、日本地図の上に並べて眺めたくなって作りました。行きたい場所も登録できます。',
    detail:
      '最初はブラウザのローカルストレージに保存するだけのつもりでしたが、本業に活かせるかと思い、RailsとPostgreSQLのバックエンドを後から追加しました。GitHub Pagesのデモはオフラインで動き、APIを使うクラウド版と同じフロントエンドから生成しています。',
    stack: ['Next.js', 'TypeScript', 'Rails', 'PostgreSQL', 'Leaflet'],
  },
  {
    id: 'mini-brain',
    repo: 'mini-brain',
    action: {
      label: '最新版を入手（APK）',
      href: 'https://github.com/handism/mini-brain/releases/latest',
    },
    title: 'Mini Brain',
    ja: 'Obsidianのメモに自然言語で質問できるAndroidアプリ',
    category: 'Androidアプリ',
    filter: 'AI',
    tone: 'pink',
    art: 'brain',
    description:
      '普段のメモはObsidianに書いています。その中身を自然言語で探したかったのと、APIにお金をかけたくなかったので、端末内のローカルLLMで動くスマホアプリにしました。',
    detail:
      'キーワード検索とベクトル検索を組み合わせ、足りないときはエージェントが追加で探す設計です。ただ、RAGで回答の精度を出すのが想像以上に難しく、まだ思うような精度には届いていません。',
    stack: ['Kotlin', 'Android', 'RAG', 'On-device AI'],
  },
  {
    id: 'memo-explorer',
    repo: 'memo-explorer',
    action: {
      label: '最新版を入手（VSIX）',
      href: 'https://github.com/handism/memo-explorer/releases/latest',
    },
    title: 'Memo Explorer',
    ja: 'VS CodeでMarkdownのメモを取るための拡張機能',
    category: 'VS Code拡張',
    filter: 'Tools',
    tone: 'yellow',
    art: 'memo',
    description:
      'エディタを離れずにMarkdownでメモを取りたくて、拡張機能を自作しました。VS CodeとCursorで使え、ObsidianのVaultも保存先にできます。',
    detail:
      '全文検索、デイリーノート、ブックマーク、ドラッグ＆ドロップでの整理に対応しています。macOSでは、端末内のApple Foundation Modelsで本文からタグと要約を付けられます。GitHub Actionsで複数のOSでの動作を確認しています。',
    stack: ['TypeScript', 'VS Code API', 'GitHub Actions'],
  },
  {
    id: 'apple-fm-chatui',
    repo: 'apple-fm-chatui',
    action: {
      label: '最新版を入手（VSIX）',
      href: 'https://github.com/handism/apple-fm-chatui/releases/latest',
    },
    title: 'Local FM Chat',
    ja: 'Mac内蔵のローカルLLMとVS Codeで会話する拡張機能',
    category: 'VS Code拡張',
    filter: 'AI',
    tone: 'mint',
    art: 'chat',
    description:
      'macOSにApple公式のオンデバイスモデル（Foundation Models）が入ったので、チャット形式で使いたくて作りました。APIキーも外部への通信も要りません。',
    detail:
      '選択した文章の要約・言い換え・英訳は、差分を確認してから適用できます。差分からのコミットメッセージ生成や、手元のOllamaの回答と並べて比べる比較モードもあります。モデルの呼び出しはSwiftのヘルパーで行い、会話はメモリ内にだけ保持します。',
    stack: ['TypeScript', 'Swift', 'VS Code API', 'Foundation Models'],
  },
  {
    id: 'ouchi-sauna',
    repo: 'ouchi-sauna',
    action: {
      label: 'ブラウザで試す',
      href: 'https://handism.github.io/ouchi-sauna/',
    },
    title: 'Ouchi Sauna',
    ja: '写真のような3DCGのサウナを、自宅で楽しめるWebアプリ',
    category: 'Webアプリ',
    filter: 'Web',
    tone: 'hot',
    art: 'sauna',
    screenshot: ouchiSaunaShot,
    description:
      '「サウナに行きたい、でも寒くて外に出たくない」から生まれた「おうちサウナ」。サウナ室・水風呂・外気浴を360度見渡しながら、ロウリュや薪の音を楽しめます。景色は夕暮れの海と冬の森の2種類です。',
    detail:
      '寒い日に、家から出ずにサウナに入った気分を味わいたくて作りました。最初はイラスト版でしたが、「本当に中にいる感じ」を求めて、写実的な3DCGで作り直しました。きれいさと軽さを両立するため、時間のかかる光の計算はBlenderで先に済ませ、席ごとに360度の画像として書き出しています。ブラウザでは、その画像に湯気・炎・波・雪などの動きをWebGL2で重ねます。外部ライブラリは使わず、音もすべてWeb Audio APIでその場で作っています。一番難しかったのは、静止画の植物を自然に揺らすことです。最初は画像をゆがめて動かしたため、蜃気楼のように見えてしまいました。そこで、鉢植えは葉を1枚ずつ動かした96コマの画像に、冬の森は木ごとに根元から傾く動きに作り直しました。GitHub Pagesで公開中です。開発に使ったMacのChromeでは、毎秒60コマで動作しています。制作はClaude Codeと対話しながら進めました。今後は、サウナ→水風呂→外気浴を案内するセット機能の追加を検討しています。',
    stack: [
      'JavaScript',
      'WebGL2 (GLSL)',
      'Web Audio API',
      'Blender',
      'Python',
      'GitHub Pages',
    ],
  },
] as const satisfies readonly ProjectData[];

export type ProjectId = (typeof projectData)[number]['id'];
export type Project = ProjectData & {
  id: ProjectId;
  /** Display number ("01"), taken from the order in the list. */
  number: string;
};
export const projects: readonly Project[] = projectData.map((project, i) => ({
  ...project,
  number: formatIndex(i + 1),
}));
export const projectCount = projects.length;
export const projectCountLabel = formatIndex(projectCount);
export type ProjectFilter = 'All' | ProjectData['filter'];
export const projectFilters: readonly ProjectFilter[] = [
  'All',
  ...new Set(projects.map((project) => project.filter)),
];
/** Japanese labels for the filter buttons; the keys stay as data-filter values. */
export const filterLabels: Record<ProjectFilter, string> = {
  All: 'すべて',
  Web: 'Web',
  AI: 'AI',
  Tools: '開発ツール',
};
export const filterCountLabel = (filter: ProjectFilter) =>
  formatIndex(
    filter === 'All'
      ? projectCount
      : projects.filter((project) => project.filter === filter).length,
  );
