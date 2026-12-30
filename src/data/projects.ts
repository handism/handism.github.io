import type { ImageMetadata } from 'astro';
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
  /** One-line summary. "|" marks where the line may break; see Phrases.astro. */
  ja: string;
  category: string;
  /** Every filter button that shows this project. */
  filters: readonly ('Web' | 'AI' | 'Tools')[];
  /** Screenshot of the public demo. Without one, ProjectVisual.astro needs a drawing. */
  screenshot?: ImageMetadata;
  description: string;
  /** Paragraphs of the text in the dialog. */
  detail: readonly string[];
  stack: readonly string[];
}

const projectData = [
  {
    id: 'ouchi-sauna',
    repo: 'ouchi-sauna',
    action: {
      label: 'ブラウザで試す',
      href: 'https://handism.github.io/ouchi-sauna/',
    },
    title: 'Ouchi Sauna',
    ja: '写真のような|3DCGのサウナを、自宅で楽しめるWebアプリ',
    category: 'Webアプリ',
    filters: ['Web'],
    screenshot: ouchiSaunaShot,
    description:
      'サウナには行きたいけど、寒くて外に出たくない日のためのサウナです。サウナ室・水風呂・外気浴を360度見渡しながら、ロウリュや薪の音を楽しめます。景色は夕暮れの海と冬の森の2種類です。',
    detail: [
      '寒い日に、家から出ずにサウナに入った気分を味わいたくて作りました。最初はイラスト版でしたが、「本当に中にいる感じ」がほしくて、写実的な3DCGで作り直しました。時間のかかる光の計算はBlenderで先に済ませ、席ごとに360度の画像として書き出しています。ブラウザでは、その画像に湯気・炎・波・雪などの動きをWebGL2で重ねます。',
      '一番難しかったのは、静止画の植物を自然に揺らすことです。最初は画像をゆがめて動かしたのですが、しんきろうのように見えてしまいました。結局、鉢植えは葉を1枚ずつ動かした96コマの画像に、冬の森は木ごとに根元から傾く動きに作り直しました。',
      '外部ライブラリは使わず、音もすべてWeb Audio APIでその場で作っています。開発に使ったMacのChromeでは、毎秒60コマで動きます。制作はClaude Codeと対話しながら進めました。次は、サウナ→水風呂→外気浴の順に案内する機能を足そうか考えています。',
    ],
    stack: [
      'JavaScript',
      'WebGL2 (GLSL)',
      'Web Audio API',
      'Blender',
      'Python',
      'GitHub Pages',
    ],
  },
  {
    id: 'sauna-itta',
    repo: 'sauna-itta',
    action: {
      label: 'デモを試す',
      href: 'https://handism.github.io/sauna-itta/',
    },
    title: 'Sauna Itta',
    ja: '行ったサウナを日本地図で|振り返る記録アプリ',
    category: 'Webアプリ',
    filters: ['Web'],
    screenshot: saunaIttaShot,
    description:
      '行ったサウナの記録は前からつけていたのですが、日本地図の上に並べて眺めたくなって作りました。行きたい場所も登録できます。',
    detail: [
      '最初はブラウザのローカルストレージに保存するだけのつもりでしたが、本業に活かせるかと思い、RailsとPostgreSQLのバックエンドを後から追加しました。GitHub Pagesのデモはオフラインで動き、APIを使うクラウド版と同じフロントエンドから生成しています。',
      'クラウド版は、Google CloudのCloud RunとCloud SQLで動かす構成をTerraformで書きました。Cloud Runは、アクセスがない間は0台まで減る設定です。GitHub Actionsからのデプロイでは、長期間使える鍵を置かず、データベースの変更が成功したときだけ新しい版に切り替えます。停止やエラーをメールで知らせる監視も、Terraformに含めています。',
    ],
    stack: [
      'Next.js',
      'TypeScript',
      'Rails',
      'PostgreSQL',
      'Leaflet',
      'Google Cloud',
      'Terraform',
    ],
  },
  {
    id: 'mini-brain',
    repo: 'mini-brain',
    action: {
      label: '最新版を入手（APK）',
      href: 'https://github.com/handism/mini-brain/releases/latest',
    },
    title: 'Mini Brain',
    ja: 'Obsidianのメモに自然言語で|質問できるAndroidアプリ',
    category: 'Androidアプリ',
    filters: ['AI'],
    description:
      '普段のメモはObsidianに書いています。その中身を自然言語で探したかったのと、APIにお金をかけたくなかったので、端末内のローカルLLMで動くスマホアプリにしました。',
    detail: [
      'キーワード検索とベクトル検索を組み合わせ、足りないときはエージェントが追加で探す設計です。ただ、RAGで回答の精度を出すのが想像以上に難しく、まだ思うような精度には届いていません。',
    ],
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
    ja: 'VS CodeでMarkdownの|メモを取るための拡張機能',
    category: 'VS Code拡張',
    filters: ['Tools'],
    description:
      'メモのたびに別のアプリへ切り替えるのが面倒で、拡張機能にしました。VS CodeとCursorで使え、ObsidianのVaultも保存先にできます。',
    detail: [
      '全文検索、デイリーノート、ブックマーク、ドラッグ＆ドロップでの整理に対応しています。macOSでは、端末内のApple Foundation Modelsで本文からタグと要約を付けられます。GitHub Actionsで複数のOSでの動作を確認しています。',
    ],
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
    ja: 'Mac内蔵のローカルLLMと|VS Codeで会話する拡張機能',
    category: 'VS Code拡張',
    filters: ['AI', 'Tools'],
    description:
      'macOSにApple公式のオンデバイスモデル（Foundation Models）が入ったので、チャットで話せるようにしました。APIキーも外部への通信も要りません。',
    detail: [
      '選択した文章の要約・言い換え・英訳は、差分を確認してから適用できます。差分からのコミットメッセージ生成や、手元のOllamaの回答と並べて比べる比較モードもあります。モデルの呼び出しはSwiftのヘルパーで行い、会話はメモリ内にだけ保持します。',
    ],
    stack: ['TypeScript', 'Swift', 'VS Code API', 'Foundation Models'],
  },
  {
    id: 'sauna-simulator',
    repo: 'sauna-simulator',
    action: {
      label: 'ブラウザで試す',
      href: 'https://handism.github.io/sauna-simulator/',
    },
    title: 'Sauna Simulator',
    ja: '家でサウナに行った気分を|味わうWebアプリ',
    category: 'Webアプリ',
    filters: ['Web'],
    screenshot: saunaSimulatorShot,
    description:
      'サウナから水風呂、外気浴までを、環境音とアニメーションで順番に回ります。家でも「行った感」が出ます。',
    detail: [
      'ステージごとの環境音はWeb Audio APIでクロスフェードさせ、呼吸ガイドも付けています。Blenderで作った3Dモデルを組み込んだところ、読み込みが遅くMacBook Airも悲鳴をあげるようになりました。いまは軽い2Dを標準にして、3Dは設定から切り替えられる試験版として調整を続けています。',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Web Audio API', 'Three.js'],
  },
] as const satisfies readonly ProjectData[];

export type ProjectId = (typeof projectData)[number]['id'];
export type Project = ProjectData & { id: ProjectId };
export const projects: readonly Project[] = projectData;
export const projectCount = projects.length;
export const saunaCount = projects.filter((project) =>
  project.title.includes('Sauna'),
).length;
export type ProjectFilter = 'All' | ProjectData['filters'][number];
export const projectFilters: readonly ProjectFilter[] = [
  'All',
  ...new Set(projects.flatMap((project) => project.filters)),
];
/** Japanese labels for the filter buttons; the keys stay as data-filter values. */
export const filterLabels: Record<ProjectFilter, string> = {
  All: 'すべて',
  Web: 'Web',
  AI: 'AI',
  Tools: '開発ツール',
};
export const filterCount = (filter: ProjectFilter) =>
  filter === 'All'
    ? projectCount
    : projects.filter((project) => project.filters.includes(filter)).length;
