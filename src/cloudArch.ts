// AWS / Azure / GCP で自前構築する場合の、トレンドの構成パターンと選択 UI

import { kindOf, type Answers } from './appTypes'
import type { Rating, Status } from './data'

export type Cloud = 'AWS' | 'Azure' | 'GCP'
export type ArchRole = 'baas' | 'serverless' | 'container' | 'ai' | 'enterprise'
export type ArchLevel = '◎ おすすめ' | '○ 候補' | '△ 条件付き'

export interface ArchLayer {
  layer: string
  icon: string
  service: string
}

export interface ArchPattern {
  id: string
  cloud: Cloud
  role: ArchRole
  name: string
  tagline: string
  trend: Extract<Status, '主流' | '成長中'> | '安定'
  difficulty: Rating
  cost: string
  layers: ArchLayer[]
  pros: string[]
  cons: string[]
  iac: string
}

export const cloudStyle: Record<Cloud, { text: string; bg: string; label: string }> = {
  AWS: { text: 'text-orange-300', bg: 'bg-orange-400', label: 'Amazon Web Services' },
  Azure: { text: 'text-cyan-300', bg: 'bg-cyan-400', label: 'Microsoft Azure' },
  GCP: { text: 'text-amber-300', bg: 'bg-amber-400', label: 'Google Cloud' },
}

const trendStyle: Record<ArchPattern['trend'], string> = {
  主流: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  成長中: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  安定: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
}

export const archPatterns: ArchPattern[] = [
  // ---------------- AWS ----------------
  {
    id: 'aws-amplify', cloud: 'AWS', role: 'baas', name: 'Amplify Gen 2 フルマネージド',
    tagline: 'TypeScript でバックエンドを定義し、認証・API・DB を一括で用意',
    trend: '安定', difficulty: 2, cost: '低（従量課金・無料枠あり）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Amazon Cognito' },
      { layer: 'API', icon: '🔌', service: 'AWS AppSync（GraphQL・リアルタイム）' },
      { layer: 'DB', icon: '🗄️', service: 'Amazon DynamoDB' },
      { layer: 'ファイル', icon: '📦', service: 'Amazon S3' },
      { layer: '処理', icon: '⚙️', service: 'AWS Lambda' },
      { layer: '通知', icon: '🔔', service: 'Amazon SNS（APNs / FCM 経由）' },
    ],
    pros: ['モバイル向け SDK（Swift / Kotlin / Flutter / RN）がそろう', '定義を書くだけで環境が作られる', '後から AWS の全サービスに拡張できる'],
    cons: ['Amplify の作法に慣れが必要', '複雑な要件は CDK で直接書く方が早いことも'],
    iac: 'Amplify Gen 2（内部は AWS CDK）',
  },
  {
    id: 'aws-serverless', cloud: 'AWS', role: 'serverless', name: 'サーバーレス API',
    tagline: 'API Gateway + Lambda + DynamoDB の王道構成',
    trend: '主流', difficulty: 3, cost: '低〜中（リクエスト数に比例）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Amazon Cognito' },
      { layer: 'API', icon: '🔌', service: 'Amazon API Gateway（HTTP API）' },
      { layer: '処理', icon: '⚙️', service: 'AWS Lambda（TypeScript / Python）' },
      { layer: 'DB', icon: '🗄️', service: 'Amazon DynamoDB' },
      { layer: 'ファイル', icon: '📦', service: 'Amazon S3 + CloudFront' },
      { layer: '通知', icon: '🔔', service: 'Amazon SNS' },
      { layer: '監視', icon: '📈', service: 'Amazon CloudWatch' },
    ],
    pros: ['使った分だけの課金で、アクセスが少ないうちはほぼ無料', 'サーバー管理が不要で自動でスケール', '情報・事例が最も多い'],
    cons: ['DynamoDB はアクセスパターンを先に設計する必要がある', 'コールドスタートの遅延がある'],
    iac: 'AWS CDK（TypeScript）/ AWS SAM',
  },
  {
    id: 'aws-container', cloud: 'AWS', role: 'container', name: 'コンテナ + リレーショナル DB',
    tagline: 'ECS Fargate で API サーバーを動かし、Aurora（PostgreSQL）を使う',
    trend: '主流', difficulty: 4, cost: '中〜高（常時起動の費用）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Amazon Cognito' },
      { layer: '入口', icon: '🌐', service: 'Application Load Balancer' },
      { layer: 'API', icon: '🔌', service: 'Amazon ECS on Fargate（任意の言語の API）' },
      { layer: 'DB', icon: '🗄️', service: 'Amazon Aurora Serverless v2（PostgreSQL）' },
      { layer: 'キャッシュ', icon: '⚡', service: 'Amazon ElastiCache' },
      { layer: 'ファイル', icon: '📦', service: 'Amazon S3' },
      { layer: '監視', icon: '📈', service: 'Amazon CloudWatch' },
    ],
    pros: ['SQL・トランザクションが必要な業務データに強い', '既存の Web フレームワーク（Spring / Rails / NestJS など）をそのまま使える', '大規模・長時間処理に向く'],
    cons: ['ネットワーク（VPC）などインフラ設計の知識が必要', '常時費用がかかり個人開発には重い'],
    iac: 'AWS CDK / Terraform',
  },
  {
    id: 'aws-ai', cloud: 'AWS', role: 'ai', name: '生成 AI（Bedrock）構成',
    tagline: 'Bedrock で Claude などの生成 AI を使い、社内データ・履歴を検索（RAG）',
    trend: '成長中', difficulty: 3, cost: '中（AI の利用量に比例）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Amazon Cognito' },
      { layer: 'API', icon: '🔌', service: 'API Gateway + AWS Lambda' },
      { layer: 'AI', icon: '🧠', service: 'Amazon Bedrock（Claude ほか）' },
      { layer: '検索（RAG）', icon: '🔎', service: 'Bedrock Knowledge Bases（OpenSearch Serverless / Aurora pgvector）' },
      { layer: 'DB', icon: '🗄️', service: 'Amazon DynamoDB（会話履歴・予定）' },
      { layer: 'ファイル', icon: '📦', service: 'Amazon S3（資料・音声）' },
    ],
    pros: ['API キーをアプリに置かずに AI を使える', '複数社のモデルを切り替えられる', 'データが AWS 内に閉じる（企業向けに安心）'],
    cons: ['AI の利用料が読みにくい（上限設定が必須）', '検索基盤（ベクトル DB）の費用が別途かかる'],
    iac: 'AWS CDK',
  },

  // ---------------- Azure ----------------
  {
    id: 'az-serverless', cloud: 'Azure', role: 'serverless', name: 'サーバーレス API',
    tagline: 'Azure Functions + Cosmos DB の王道構成',
    trend: '主流', difficulty: 3, cost: '低〜中（従量課金）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Microsoft Entra External ID' },
      { layer: 'API / 処理', icon: '⚙️', service: 'Azure Functions（Flex Consumption）' },
      { layer: 'DB', icon: '🗄️', service: 'Azure Cosmos DB（サーバーレス）' },
      { layer: 'ファイル', icon: '📦', service: 'Azure Blob Storage' },
      { layer: '通知', icon: '🔔', service: 'Azure Notification Hubs' },
      { layer: '監視', icon: '📈', service: 'Application Insights' },
    ],
    pros: ['C# / TypeScript / Python で書ける', 'Cosmos DB は世界規模の分散と低遅延', 'Microsoft 365 など社内システムと連携しやすい'],
    cons: ['モバイル向けの情報は AWS・Firebase より少なめ'],
    iac: 'Bicep / Azure Developer CLI（azd）/ Terraform',
  },
  {
    id: 'az-container', cloud: 'Azure', role: 'container', name: 'Container Apps + PostgreSQL',
    tagline: 'コンテナをサーバーレス感覚で動かす最近の主力構成',
    trend: '成長中', difficulty: 3, cost: '低〜中（ゼロまでスケール可能）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Microsoft Entra External ID' },
      { layer: 'API', icon: '🔌', service: 'Azure Container Apps' },
      { layer: 'DB', icon: '🗄️', service: 'Azure Database for PostgreSQL（Flexible Server）' },
      { layer: 'キャッシュ', icon: '⚡', service: 'Azure Cache for Redis' },
      { layer: 'ファイル', icon: '📦', service: 'Azure Blob Storage' },
      { layer: '監視', icon: '📈', service: 'Azure Monitor' },
    ],
    pros: ['好きな言語の API をコンテナで動かせる', 'アクセスがない時はゼロまで縮小でき費用を抑えやすい', 'Kubernetes の知識なしで運用できる'],
    cons: ['DB は常時起動の費用がかかる'],
    iac: 'Bicep / azd / Terraform',
  },
  {
    id: 'az-ai', cloud: 'Azure', role: 'ai', name: '生成 AI（Azure OpenAI）構成',
    tagline: 'Azure AI Foundry の OpenAI モデルと AI Search で RAG を組む',
    trend: '成長中', difficulty: 3, cost: '中（AI の利用量に比例）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Microsoft Entra External ID' },
      { layer: 'API', icon: '🔌', service: 'Azure Functions / Container Apps' },
      { layer: 'AI', icon: '🧠', service: 'Azure OpenAI（Azure AI Foundry）' },
      { layer: '検索（RAG）', icon: '🔎', service: 'Azure AI Search' },
      { layer: 'DB', icon: '🗄️', service: 'Azure Cosmos DB（会話履歴・ベクトル検索）' },
      { layer: 'ファイル', icon: '📦', service: 'Azure Blob Storage' },
    ],
    pros: ['GPT 系モデルを企業向けの契約・データ保護で使える', 'Microsoft 365・Teams・Outlook のデータと組み合わせやすい（秘書アプリ向き）'],
    cons: ['AI Search の固定費が個人には高め'],
    iac: 'Bicep / azd',
  },
  {
    id: 'az-appservice', cloud: 'Azure', role: 'enterprise', name: 'App Service + Azure SQL',
    tagline: '.NET の Web API と SQL Server 互換 DB の企業向け定番',
    trend: '安定', difficulty: 3, cost: '中（常時起動）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Microsoft Entra ID / External ID' },
      { layer: 'API', icon: '🔌', service: 'Azure App Service（ASP.NET Core）' },
      { layer: 'DB', icon: '🗄️', service: 'Azure SQL Database' },
      { layer: 'ファイル', icon: '📦', service: 'Azure Blob Storage' },
      { layer: '監視', icon: '📈', service: 'Application Insights' },
    ],
    pros: ['C# / .NET チームがそのまま開発できる', '社内システム・既存の SQL Server と統合しやすい'],
    cons: ['スタートアップや個人開発で選ばれることは少ない'],
    iac: 'Bicep / Terraform',
  },

  // ---------------- GCP ----------------
  {
    id: 'gcp-firebase', cloud: 'GCP', role: 'baas', name: 'Firebase 中心構成',
    tagline: 'Firestore + Cloud Functions。モバイルで最も選ばれている構成',
    trend: '主流', difficulty: 2, cost: '低（無料枠が大きい）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Firebase Authentication' },
      { layer: 'DB', icon: '🗄️', service: 'Cloud Firestore（オフライン同期つき）' },
      { layer: '処理', icon: '⚙️', service: 'Cloud Functions for Firebase' },
      { layer: 'ファイル', icon: '📦', service: 'Cloud Storage for Firebase' },
      { layer: '通知', icon: '🔔', service: 'Firebase Cloud Messaging' },
      { layer: '監視', icon: '📈', service: 'Crashlytics / Analytics' },
    ],
    pros: ['サーバーを書かずにアプリを公開できる', '全モバイル技術に公式 SDK', 'App Check で不正アクセス対策'],
    cons: ['複雑な集計・結合は苦手（NoSQL）', '読み取り回数課金に注意'],
    iac: 'Firebase CLI / Terraform',
  },
  {
    id: 'gcp-dataconnect', cloud: 'GCP', role: 'baas', name: 'Firebase + Data Connect（SQL）',
    tagline: 'Firebase の手軽さで PostgreSQL を使う新しい構成',
    trend: '成長中', difficulty: 2, cost: '低〜中（Cloud SQL の費用）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Firebase Authentication' },
      { layer: 'API', icon: '🔌', service: 'Firebase Data Connect（GraphQL・型付き SDK 自動生成）' },
      { layer: 'DB', icon: '🗄️', service: 'Cloud SQL for PostgreSQL' },
      { layer: '処理', icon: '⚙️', service: 'Cloud Functions for Firebase' },
      { layer: '通知', icon: '🔔', service: 'Firebase Cloud Messaging' },
    ],
    pros: ['リレーショナルなデータ（予約・在庫・会員）に強い', 'クエリから Swift / Kotlin / Flutter の SDK を自動生成'],
    cons: ['比較的新しく事例が少ない', 'Cloud SQL は常時費用がかかる'],
    iac: 'Firebase CLI',
  },
  {
    id: 'gcp-run', cloud: 'GCP', role: 'container', name: 'Cloud Run + Cloud SQL',
    tagline: 'コンテナの API をリクエスト課金で動かす、GCP の主力構成',
    trend: '主流', difficulty: 3, cost: '低〜中（ゼロまでスケール可能）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Identity Platform / Firebase Authentication' },
      { layer: 'API', icon: '🔌', service: 'Cloud Run（任意の言語の API）' },
      { layer: 'DB', icon: '🗄️', service: 'Cloud SQL for PostgreSQL' },
      { layer: 'ファイル', icon: '📦', service: 'Cloud Storage' },
      { layer: '通知', icon: '🔔', service: 'Firebase Cloud Messaging' },
      { layer: '監視', icon: '📈', service: 'Cloud Logging / Monitoring' },
    ],
    pros: ['コンテナなのに使った分だけの課金', '好きな言語・フレームワークで API を書ける', 'Firebase と同じプロジェクトで連携できる'],
    cons: ['DB は常時費用がかかる', 'API サーバーの設計・実装が必要'],
    iac: 'Terraform / gcloud CLI',
  },
  {
    id: 'gcp-ai', cloud: 'GCP', role: 'ai', name: '生成 AI（Gemini）構成',
    tagline: 'Vertex AI / Firebase AI Logic の Gemini と Firestore のベクトル検索',
    trend: '成長中', difficulty: 3, cost: '低〜中（AI の利用量に比例）',
    layers: [
      { layer: '認証', icon: '🔐', service: 'Firebase Authentication + App Check' },
      { layer: 'AI', icon: '🧠', service: 'Firebase AI Logic / Vertex AI（Gemini）' },
      { layer: '処理', icon: '⚙️', service: 'Cloud Run / Cloud Functions（Genkit）' },
      { layer: '検索（RAG）', icon: '🔎', service: 'Firestore ベクトル検索 / Cloud SQL pgvector' },
      { layer: 'DB', icon: '🗄️', service: 'Cloud Firestore（会話履歴・予定）' },
      { layer: '通知', icon: '🔔', service: 'Firebase Cloud Messaging（リマインド）' },
    ],
    pros: ['アプリから直接 AI を安全に呼べる（キー不要）', 'Firebase の構成にそのまま AI を足せる', '個人規模なら費用を抑えやすい'],
    cons: ['Gemini 以外のモデルは Vertex AI 経由で設定が増える'],
    iac: 'Firebase CLI / Terraform',
  },
]

/** 診断の回答から各パターンの向き不向きを判定する */
export function archLevel(p: ArchPattern, a: Answers | null): { level: ArchLevel; reason: string } | null {
  if (!a) return null
  const personal = a.purpose === 'personal'

  if (a.appType === 'creative') {
    if (p.role === 'ai') return { level: '◎ おすすめ', reason: '画像・文章の生成 AI とストレージがそろった構成。4コマのような多段処理もここで組めます。' }
    if (p.role === 'baas' || p.role === 'serverless') return { level: '○ 候補', reason: '作品の保存・共有に。生成 AI は後から足せます。' }
  }
  if (a.appType === 'social') {
    if (p.role === 'baas' || p.role === 'serverless') return { level: '◎ おすすめ', reason: 'リアルタイム同期・認証・通知をマネージドに任せられます。' }
    if (p.role === 'container') return { level: '○ 候補', reason: '独自の WebSocket サーバーや大規模なタイムライン処理が必要な場合。' }
  }
  if (a.appType === 'commerce' || a.appType === 'business') {
    if (p.id === 'gcp-dataconnect' || p.role === 'baas') return { level: '◎ おすすめ', reason: '認証・データ共有をすぐ用意でき、管理画面も作りやすい構成です。' }
    if (p.role === 'container') return { level: '○ 候補', reason: '在庫・予約・注文を SQL のトランザクションで厳密に扱えます。' }
    if (p.role === 'serverless') return { level: '○ 候補', reason: '決済の Webhook 受け口や小さな API に。' }
  }
  if (a.appType === 'media') {
    if (p.role === 'serverless' || p.role === 'baas') return { level: '◎ おすすめ', reason: '記事の定期収集と通知配信を安く動かせます。' }
    if (p.role === 'ai') return { level: '○ 候補', reason: 'ニュースの AI 要約・おすすめ表示を付ける場合。' }
  }
  if (kindOf(a) === 'assistant') {
    if (p.role === 'ai') return { level: '◎ おすすめ', reason: '秘書・AI アプリの中心になる AI と履歴検索がそろった構成です。' }
    if (p.role === 'baas' || p.role === 'serverless') return { level: '○ 候補', reason: '予定・タスクの保存と通知に。AI 部分は後から足せます。' }
  }
  if (kindOf(a) === 'game') {
    if (p.role === 'baas' || p.role === 'serverless') return { level: '◎ おすすめ', reason: 'ランキング・クラウドセーブ程度ならこの規模で十分です。' }
    if (p.role === 'container') return { level: '○ 候補', reason: 'リアルタイム対戦など常時接続のサーバーが必要な場合。' }
  }
  if (kindOf(a) === 'rpa') {
    if (p.role === 'serverless' || p.role === 'baas') return { level: '◎ おすすめ', reason: '実行ログや設定の同期程度なら、小さく安いこの構成で十分です。' }
  }
  if (kindOf(a) === 'tool') {
    if (p.role === 'baas') return { level: '◎ おすすめ', reason: 'ツール系アプリのデータ同期・認証を最小の手間で用意できます。' }
    if (p.role === 'serverless') return { level: '◎ おすすめ', reason: 'アクセスが少ないうちはほぼ無料で、増えても自動でスケールします。' }
    if (p.role === 'container' && !personal) return { level: '○ 候補', reason: 'SQL が必要な業務データや、既存のサーバー開発経験がある場合。' }
  }
  if (p.role === 'enterprise') {
    return a.skill === 'csharp'
      ? { level: '○ 候補', reason: 'C# / .NET の経験を活かせ、社内システムとも統合しやすい構成です。' }
      : { level: '△ 条件付き', reason: '社内に .NET・SQL Server の資産がある企業向け。' }
  }
  if (personal && (p.role === 'container' || p.role === 'ai')) {
    return { level: '△ 条件付き', reason: '常時かかる費用や設定量が、個人用にはオーバースペックになりがちです。' }
  }
  return { level: '△ 条件付き', reason: 'この用途では必須ではありません。要件が大きくなった場合に検討します。' }
}

const levelOrder: Record<ArchLevel, number> = { '◎ おすすめ': 0, '○ 候補': 1, '△ 条件付き': 2 }

export interface ArchState {
  cloud: Cloud
  patternId: string
}

/** 指定クラウドで最もおすすめのパターン */
export function bestPattern(cloud: Cloud, a: Answers | null): ArchPattern {
  const list = archPatterns.filter((p) => p.cloud === cloud)
  if (!a) return list[0]
  return [...list].sort((x, y) => levelOrder[archLevel(x, a)!.level] - levelOrder[archLevel(y, a)!.level])[0]
}

function dots(n: Rating): string {
  return `${'<span class="text-sky-400">●</span>'.repeat(n)}${'<span class="text-white/15">●</span>'.repeat(5 - n)}`
}

/**
 * クラウド選択タブ・パターン一覧・構成図の HTML。
 * クリックは data-arch-cloud / data-arch-id を持つボタンで受け取る（呼び出し側で処理）。
 */
export function archHtml(state: ArchState, a: Answers | null): string {
  const list = archPatterns
    .filter((p) => p.cloud === state.cloud)
    .map((p) => ({ p, fit: archLevel(p, a) }))
    .sort((x, y) => (x.fit && y.fit ? levelOrder[x.fit.level] - levelOrder[y.fit.level] : 0))
  const selected = archPatterns.find((p) => p.id === state.patternId) ?? list[0].p

  const tabs = (Object.keys(cloudStyle) as Cloud[])
    .map(
      (c) => `<button type="button" data-arch-cloud="${c}" class="rounded-full px-4 py-1.5 text-sm transition ${
        c === state.cloud ? `${cloudStyle[c].bg} font-semibold text-slate-900` : 'border border-white/15 hover:bg-white/10'
      }">${c}</button>`,
    )
    .join('')

  const cards = list
    .map(({ p, fit }) => {
      const on = p.id === selected.id
      const levelColor = fit ? (fit.level.startsWith('◎') ? 'text-emerald-300' : fit.level.startsWith('○') ? 'text-sky-300' : 'text-amber-300') : ''
      return `
      <button type="button" data-arch-id="${p.id}" class="block w-full rounded-xl p-4 text-left ring-1 transition ${
        on ? 'bg-white/10 ring-white/60' : 'bg-white/5 ring-white/10 hover:bg-white/10'
      }">
        <div class="flex items-start justify-between gap-2">
          <p class="font-semibold text-white"><span class="mr-2 inline-block h-3 w-3 rounded-full border ${on ? `${cloudStyle[p.cloud].bg} border-transparent` : 'border-white/40'}"></span>${p.name}</p>
          <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[p.trend]}">${p.trend}</span>
        </div>
        <p class="mt-1 text-xs text-slate-400">${p.tagline}</p>
        <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
          <span>難易度 <span class="tracking-widest">${dots(p.difficulty)}</span></span>
          <span>💰 ${p.cost}</span>
        </div>
        ${fit ? `<p class="mt-2 text-xs"><span class="${levelColor} font-semibold">${fit.level}</span> <span class="text-slate-400">${fit.reason}</span></p>` : ''}
      </button>`
    })
    .join('')

  const diagram = `
    <div class="rounded-2xl border border-white/10 bg-black/20 p-5">
      <p class="text-xs ${cloudStyle[selected.cloud].text}">${cloudStyle[selected.cloud].label}</p>
      <p class="text-lg font-bold text-white">${selected.name}</p>
      <div class="mt-4 flex flex-col items-stretch gap-2 md:flex-row md:items-center">
        <div class="shrink-0 rounded-xl bg-white/10 px-4 py-3 text-center text-sm font-semibold text-white">📱 モバイルアプリ</div>
        <div class="text-center text-slate-500 md:px-1"><span class="hidden md:inline">→</span><span class="md:hidden">↓</span></div>
        <div class="grid flex-1 gap-2 sm:grid-cols-2">
          ${selected.layers
            .map(
              (l) => `
            <div class="flex items-start gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              <span>${l.icon}</span>
              <div><p class="text-[11px] text-slate-500">${l.layer}</p><p class="text-sm text-slate-100">${l.service}</p></div>
            </div>`,
            )
            .join('')}
        </div>
      </div>
      <div class="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <ul class="space-y-1">${selected.pros.map((t) => `<li class="flex gap-2"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
        <ul class="space-y-1">${selected.cons.map((t) => `<li class="flex gap-2"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
      </div>
      <p class="mt-4 text-xs text-slate-400">🛠️ インフラのコード化（IaC）：${selected.iac}</p>
    </div>`

  return `
    <div class="flex flex-wrap gap-2">${tabs}</div>
    <div class="mt-5 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div class="space-y-3">${cards}</div>
      ${diagram}
    </div>`
}

/**
 * 資料用：3 大クラウドの構成パターンをすべて説明だけで並べる（選ぶ場所はない）。
 * marks に ⑱ で選んだ構成（開発・本番）を渡すと「選択中」の印を付け、そのクラウドを開く
 */
export function archReferenceHtml(marks: { label: string; patternId: string }[]): string {
  const tag = (id: string) =>
    marks
      .filter((m) => m.patternId === id)
      .map((m) => `<span class="ml-2 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-semibold text-slate-900">選択中（${m.label}）</span>`)
      .join('')
  const chosenClouds = new Set(marks.map((m) => archPatterns.find((p) => p.id === m.patternId)?.cloud))
  const clouds = (Object.keys(cloudStyle) as Cloud[]).sort((a, b) => Number(chosenClouds.has(b)) - Number(chosenClouds.has(a)))
  const card = (p: ArchPattern) => {
    const t = tag(p.id)
    return `<div class="rounded-xl p-4 ring-1 ${t ? 'bg-emerald-400/10 ring-2 ring-emerald-400' : 'bg-white/5 ring-white/10'}">
      <div class="flex items-start justify-between gap-2">
        <p class="font-semibold text-white">${p.name}${t}</p>
        <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[p.trend]}">${p.trend}</span>
      </div>
      <p class="mt-1 text-xs text-slate-400">${p.tagline}</p>
      <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
        <span>難易度 <span class="tracking-widest">${dots(p.difficulty)}</span></span>
        <span>💰 ${p.cost}</span>
      </div>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">${p.layers
        .map((l) => `<div class="flex items-start gap-2 rounded-lg border border-white/10 bg-black/10 px-3 py-1.5"><span>${l.icon}</span><div><p class="text-[11px] text-slate-500">${l.layer}</p><p class="text-xs text-slate-100">${l.service}</p></div></div>`)
        .join('')}</div>
      <div class="mt-3 grid gap-3 text-xs sm:grid-cols-2">
        <ul class="space-y-1">${p.pros.map((x) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${x}</li>`).join('')}</ul>
        <ul class="space-y-1">${p.cons.map((x) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${x}</li>`).join('')}</ul>
      </div>
      <p class="mt-2 text-xs text-slate-400">🛠️ IaC：${p.iac}</p>
    </div>`
  }
  const groups = clouds
    .map((c, k) => {
      const list = archPatterns.filter((p) => p.cloud === c)
      const picked = marks.filter((m) => list.some((p) => p.id === m.patternId))
      return `<details class="rounded-2xl border ${picked.length ? 'border-emerald-400/60' : 'border-white/10'} p-4" ${picked.length || (!marks.length && k === 0) ? 'open' : ''}>
        <summary class="cursor-pointer text-base font-bold text-white"><span class="${cloudStyle[c].text}">${c}</span><span class="ml-2 text-xs font-normal text-slate-400">${cloudStyle[c].label}・${list.length} パターン</span>${picked
          .map((m) => `<span class="ml-2 rounded-full bg-emerald-400 px-2 py-0.5 text-xs font-semibold text-slate-900">選択中（${m.label}）：${archPatterns.find((p) => p.id === m.patternId)!.name}</span>`)
          .join('')}</summary>
        <div class="mt-3 grid gap-3 lg:grid-cols-2">${list.map(card).join('')}</div>
      </details>`
    })
    .join('')
  return `<div class="space-y-4">
    <p class="text-sm text-slate-400">${
      marks.length
        ? `上の ⑱ で選んだ構成（${marks.map((m) => `${m.label}：${archPatterns.find((p) => p.id === m.patternId)?.cloud} ${archPatterns.find((p) => p.id === m.patternId)?.name}`).join(' ／ ')}）に印を付けています。ここでは選べません。変えるときは ⑱ から。`
        : 'ここは説明だけの一覧です。選ぶときは上の「ステップで決める」の ⑱ で、AWS / Azure / GCP のクラウドを選んでから。'
    }</p>
    ${groups}
  </div>`
}
