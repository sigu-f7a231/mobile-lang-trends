// 独自 API（サーバー）を作る場合の言語・フレームワーク候補と、API 方式・AI 機能による切り替え

import { kindOf, usesAi, type Answers } from './appTypes'

export type ApiStyle = 'rest' | 'graphql' | 'grpc' | 'realtime'
export type ApiLang = 'python' | 'typescript' | 'go' | 'ruby' | 'php' | 'kotlin' | 'csharp' | 'swift' | 'dart' | 'rust'
export type Trend = '主流' | '上昇中' | '定番' | '安定' | 'ニッチ'
/** 0: 追加ライブラリで対応 / 1: 対応 / 2: 得意 */
type Fit = 0 | 1 | 2

export interface StyleInfo {
  id: ApiStyle
  label: string
  short: string
  goodFor: string
  mobile: string
}

export const apiStyles: StyleInfo[] = [
  {
    id: 'rest',
    label: 'REST（CRUD）',
    short: 'URL ごとにデータを作成・取得・更新・削除する最も一般的な方式',
    goodFor: '一般的なアプリ全般。迷ったらこれ。OpenAPI 仕様からアプリ側のコードを自動生成できる',
    mobile: 'iOS: URLSession / Alamofire、Android: Retrofit / Ktor Client、Flutter: dio、RN: fetch / TanStack Query',
  },
  {
    id: 'graphql',
    label: 'GraphQL',
    short: '画面が必要な項目だけを 1 回の通信でまとめて取得する方式',
    goodFor: '画面が複雑でデータの組み合わせが多い / iOS・Android・Web など複数クライアントがある',
    mobile: 'iOS: Apollo iOS、Android: Apollo Kotlin、Flutter: ferry / graphql_flutter、RN: Apollo Client / urql',
  },
  {
    id: 'grpc',
    label: 'gRPC / Connect',
    short: 'Protocol Buffers で型を定義し、高速なバイナリ通信をする方式',
    goodFor: '通信量・速度が重要 / マイクロサービス間通信 / 型を厳密に共有したい。Connect なら HTTP/1.1 でも動きモバイルで扱いやすい',
    mobile: 'iOS: connect-swift / grpc-swift、Android: connect-kotlin / grpc-kotlin、Flutter: grpc-dart',
  },
  {
    id: 'realtime',
    label: 'リアルタイム（WebSocket / SSE）',
    short: 'サーバーからアプリへ即時にデータを送り続ける方式',
    goodFor: 'チャット・共同編集・位置共有・対戦ゲーム・AI の回答を逐次表示（ストリーミング）',
    mobile: 'iOS: URLSessionWebSocketTask、Android: OkHttp / Ktor WebSocket、Flutter: web_socket_channel、RN: WebSocket / Socket.IO',
  },
]

export interface LangInfo {
  id: ApiLang
  name: string
  trend: Trend
  summary: string
}

export const apiLangs: LangInfo[] = [
  { id: 'python', name: 'Python', trend: '主流', summary: 'AI・データ処理のエコシステムが圧倒的。AI 機能を持つ API ならまず候補。' },
  { id: 'typescript', name: 'TypeScript', trend: '主流', summary: 'Web・React Native と同じ言語で型を共有できる。サーバーレス・エッジでも動く。' },
  { id: 'go', name: 'Go', trend: '上昇中', summary: '高速・省メモリで 1 ファイルにビルドできる。コンテナ・gRPC と相性抜群。' },
  { id: 'ruby', name: 'Ruby', trend: '定番', summary: 'Rails で CRUD と管理画面を最速で作れる。日本では今も採用が多い。' },
  { id: 'php', name: 'PHP', trend: '定番', summary: 'Laravel で認証・管理画面・ジョブまで一式。レンタルサーバーでも動く手軽さ。' },
  { id: 'kotlin', name: 'Kotlin', trend: '上昇中', summary: 'Android・KMP とデータモデルを共有できる。Spring Boot は企業システムの定番。' },
  { id: 'csharp', name: 'C#', trend: '定番', summary: 'ASP.NET Core は高性能。Unity・.NET MAUI・Azure と同じ言語で統一できる。' },
  { id: 'swift', name: 'Swift', trend: 'ニッチ', summary: 'iOS と同じ言語でサーバーも書ける。事例・人材はまだ少ない。' },
  { id: 'dart', name: 'Dart', trend: 'ニッチ', summary: 'Flutter と同じ言語でサーバーを書け、モデルを共有できる。事例は少ない。' },
  { id: 'rust', name: 'Rust', trend: '上昇中', summary: '最高クラスの性能と安全性。学習コストは高く、小規模アプリには過剰なことも。' },
]

export interface ApiFramework {
  id: string
  lang: ApiLang
  name: string
  kind: 'web' | 'ai'
  trend: Trend
  desc: string
  styles: Partial<Record<ApiStyle, Fit>>
  /** 方式ごとの追加ライブラリ */
  addons?: Partial<Record<ApiStyle, string>>
  pros: string[]
  cons: string[]
  hosting: string
}

const baseFrameworks: ApiFramework[] = [
  // ---------- Python ----------
  {
    id: 'fastapi', lang: 'python', name: 'FastAPI', kind: 'web', trend: '主流',
    desc: '型ヒントから API とドキュメント（OpenAPI）を自動生成する高速フレームワーク',
    styles: { rest: 2, graphql: 1, realtime: 1, grpc: 0 },
    addons: { graphql: 'Strawberry', grpc: 'grpcio', realtime: 'WebSocket / SSE 標準対応' },
    pros: ['書きやすく速い。Python の API で今いちばん選ばれている', 'AI ライブラリと同じプロセスで動かせる', 'AI の回答をストリーミング（SSE）で返しやすい'],
    cons: ['管理画面や認証は自分で組む必要'],
    hosting: 'Cloud Run / ECS Fargate / Azure Container Apps / Lambda（Mangum）',
  },
  {
    id: 'django', lang: 'python', name: 'Django（+ DRF / Django Ninja）', kind: 'web', trend: '定番',
    desc: '管理画面・認証・ORM が最初からそろうフルスタックフレームワーク',
    styles: { rest: 2, graphql: 1, realtime: 1, grpc: 0 },
    addons: { graphql: 'Strawberry Django / Graphene', realtime: 'Django Channels', grpc: 'grpcio' },
    pros: ['管理画面が自動で作れる', '大規模・長期運用の実績'],
    cons: ['小さな API には重め'],
    hosting: 'Cloud Run / ECS Fargate / Azure Container Apps',
  },
  {
    id: 'langgraph', lang: 'python', name: 'LangChain / LangGraph', kind: 'ai', trend: '主流',
    desc: 'LLM の呼び出し・RAG・エージェント（複数ステップの処理）を組み立てるライブラリ',
    styles: {},
    pros: ['AI エージェント構築の事実上の標準', 'モデル（Claude / GPT / Gemini）を切り替えやすい', '状態管理つきのワークフローを LangGraph で書ける'],
    cons: ['抽象化が厚く、単純な用途なら各社 SDK を直接使う方が簡単'],
    hosting: 'FastAPI に組み込んで公開するのが定番',
  },
  {
    id: 'llamaindex', lang: 'python', name: 'LlamaIndex / Pydantic AI', kind: 'ai', trend: '上昇中',
    desc: 'LlamaIndex は社内文書の検索（RAG）、Pydantic AI は型安全なエージェント構築',
    styles: {},
    pros: ['RAG（ドキュメント検索）に強い', 'FastAPI と同じ Pydantic の型で書ける'],
    cons: ['用途が重なるので LangChain とどちらかに絞る'],
    hosting: 'FastAPI に組み込む',
  },

  // ---------- TypeScript ----------
  {
    id: 'hono', lang: 'typescript', name: 'Hono', kind: 'web', trend: '上昇中',
    desc: 'Cloudflare Workers・Lambda・Node・Bun など、どこでも動く軽量フレームワーク',
    styles: { rest: 2, realtime: 1, graphql: 1, grpc: 0 },
    addons: { graphql: 'GraphQL Yoga', realtime: 'WebSocket / SSE ヘルパー', grpc: 'Connect（connectrpc）' },
    pros: ['非常に軽く速い。サーバーレス・エッジで人気急上昇', 'RPC 機能でクライアントに型を共有できる'],
    cons: ['大規模向けの構造は自分で決める必要'],
    hosting: 'Cloudflare Workers / Lambda / Cloud Run / Vercel',
  },
  {
    id: 'nestjs', lang: 'typescript', name: 'NestJS', kind: 'web', trend: '定番',
    desc: 'Angular 風の構造を持つ、大規模向けの Node.js フレームワーク',
    styles: { rest: 2, graphql: 2, realtime: 2, grpc: 1 },
    addons: { graphql: '@nestjs/graphql（Apollo）', realtime: 'WebSocket Gateway', grpc: '@nestjs/microservices' },
    pros: ['REST・GraphQL・WebSocket・gRPC を公式で全部サポート', 'チーム開発で構造が揃う'],
    cons: ['記述量が多く、小さな API には大げさ'],
    hosting: 'Cloud Run / ECS Fargate / Azure Container Apps',
  },
  {
    id: 'trpc', lang: 'typescript', name: 'tRPC', kind: 'web', trend: '安定',
    desc: 'サーバーとクライアント（TypeScript）の型を自動で共有する RPC',
    styles: { rest: 1, realtime: 1 },
    addons: { realtime: 'Socket.IO' },
    pros: ['React Native（TypeScript）と型を完全共有できる', 'API 仕様書なしで補完が効く'],
    cons: ['tRPC は TypeScript 以外のクライアント（Swift / Kotlin）からは使いにくい'],
    hosting: 'Cloud Run / Lambda / Vercel',
  },
  {
    id: 'ts-ai', lang: 'typescript', name: 'Vercel AI SDK / Mastra / LangChain.js', kind: 'ai', trend: '上昇中',
    desc: 'TypeScript で LLM 呼び出し・ストリーミング・エージェントを組む',
    styles: {},
    pros: ['ストリーミング表示が簡単', 'Web とアプリで同じコードを使える'],
    cons: ['データ処理・機械学習系のライブラリは Python に劣る'],
    hosting: 'Hono / NestJS に組み込む',
  },

  // ---------- Go ----------
  {
    id: 'go-std', lang: 'go', name: '標準 net/http + chi', kind: 'web', trend: '上昇中',
    desc: 'Go 1.22 でルーティングが強化され、標準ライブラリ中心の構成がトレンドに',
    styles: { rest: 2, grpc: 2, realtime: 1, graphql: 1 },
    addons: { grpc: 'connect-go / grpc-go', graphql: 'gqlgen', realtime: 'coder/websocket' },
    pros: ['依存が少なく長く保守しやすい', 'gRPC / Connect は Go が本場'],
    cons: ['便利機能は自分で組み合わせる'],
    hosting: 'Cloud Run / ECS Fargate / Lambda / Azure Container Apps',
  },
  {
    id: 'gin', lang: 'go', name: 'Gin', kind: 'web', trend: '主流',
    desc: 'Go で最も使われている Web フレームワーク',
    styles: { rest: 2, realtime: 1, graphql: 1, grpc: 1 },
    addons: { graphql: 'gqlgen', grpc: 'grpc-go（別ポート）', realtime: 'gorilla/websocket' },
    pros: ['情報・サンプルが多い', 'ミドルウェアが豊富'],
    cons: ['最近は標準ライブラリで十分という意見も多い'],
    hosting: 'Cloud Run / ECS Fargate / Lambda',
  },
  {
    id: 'go-ai', lang: 'go', name: 'Genkit（Go）/ LangChainGo', kind: 'ai', trend: '上昇中',
    desc: 'Go から LLM・RAG を扱うライブラリ',
    styles: {},
    pros: ['高速な AI API を 1 バイナリで配布できる'],
    cons: ['Python ほど事例・ライブラリは多くない'],
    hosting: 'Go の API に組み込む',
  },

  // ---------- Ruby ----------
  {
    id: 'rails', lang: 'ruby', name: 'Ruby on Rails（API モード）', kind: 'web', trend: '定番',
    desc: 'CRUD を最速で作れるフルスタック。Rails 8 でジョブ・キャッシュも標準化',
    styles: { rest: 2, graphql: 1, realtime: 1, grpc: 0 },
    addons: { graphql: 'graphql-ruby', realtime: 'Action Cable', grpc: 'grpc gem' },
    pros: ['CRUD・管理画面・認証が圧倒的に速く作れる', '日本の Web 企業で採用・求人が多い'],
    cons: ['性能が必要な処理は他言語に分けることも', 'AI ライブラリは Python より少ない'],
    hosting: 'Cloud Run / ECS Fargate / Kamal でVPSへ / Heroku / Render',
  },
  {
    id: 'ruby-ai', lang: 'ruby', name: 'RubyLLM / langchainrb', kind: 'ai', trend: '上昇中',
    desc: 'Rails から LLM を扱うためのライブラリ',
    styles: {},
    pros: ['Rails の流儀で AI 機能を追加できる'],
    cons: ['高度な RAG・エージェントは Python の方が豊富'],
    hosting: 'Rails に組み込む',
  },

  // ---------- PHP ----------
  {
    id: 'laravel', lang: 'php', name: 'Laravel', kind: 'web', trend: '定番',
    desc: '認証・ORM・ジョブ・管理画面まで一式そろう PHP の定番',
    styles: { rest: 2, graphql: 1, realtime: 1, grpc: 0 },
    addons: { graphql: 'Lighthouse', realtime: 'Laravel Reverb', grpc: '非推奨（他言語推奨）' },
    pros: ['日本でも求人・情報が非常に多い', 'Sanctum でモバイル向けトークン認証が簡単'],
    cons: ['gRPC や長時間接続は不得意'],
    hosting: 'Laravel Cloud / ECS Fargate / Cloud Run / レンタルサーバー',
  },
  {
    id: 'php-ai', lang: 'php', name: 'Prism', kind: 'ai', trend: '上昇中',
    desc: 'Laravel から複数の LLM を統一的に呼ぶライブラリ',
    styles: {},
    pros: ['Laravel の書き方で AI 機能を追加'],
    cons: ['RAG・エージェントは発展途上'],
    hosting: 'Laravel に組み込む',
  },

  // ---------- Kotlin ----------
  {
    id: 'ktor', lang: 'kotlin', name: 'Ktor', kind: 'web', trend: '上昇中',
    desc: 'JetBrains 製の軽量フレームワーク。KMP とコードを共有しやすい',
    styles: { rest: 2, realtime: 2, graphql: 1, grpc: 1 },
    addons: { graphql: 'graphql-kotlin', grpc: 'grpc-kotlin', realtime: 'WebSocket 標準対応' },
    pros: ['KMP アプリとデータモデル・検証ロジックを共有', 'Coroutines で非同期が書きやすい'],
    cons: ['Spring ほどエコシステムは大きくない'],
    hosting: 'Cloud Run / ECS Fargate / Azure Container Apps',
  },
  {
    id: 'spring', lang: 'kotlin', name: 'Spring Boot', kind: 'web', trend: '主流',
    desc: '企業システムの定番。Kotlin でも Java でも書ける',
    styles: { rest: 2, graphql: 2, grpc: 1, realtime: 1 },
    addons: { graphql: 'Spring for GraphQL', grpc: 'Spring gRPC', realtime: 'Spring WebSocket' },
    pros: ['大企業・金融での実績が圧倒的', '何でもそろうエコシステム'],
    cons: ['起動が重く、学習範囲が広い'],
    hosting: 'ECS Fargate / Cloud Run / Azure Container Apps / App Service',
  },
  {
    id: 'kotlin-ai', lang: 'kotlin', name: 'Spring AI / LangChain4j', kind: 'ai', trend: '上昇中',
    desc: 'JVM（Kotlin / Java）で LLM・RAG を扱うライブラリ',
    styles: {},
    pros: ['既存の Spring システムに AI 機能を追加しやすい'],
    cons: ['最新の AI 手法は Python が先行'],
    hosting: 'Spring Boot / Ktor に組み込む',
  },

  // ---------- C# ----------
  {
    id: 'aspnet', lang: 'csharp', name: 'ASP.NET Core（Minimal API）', kind: 'web', trend: '主流',
    desc: 'Microsoft 公式。最小限のコードで高性能な API を作れる',
    styles: { rest: 2, grpc: 2, realtime: 2, graphql: 1 },
    addons: { graphql: 'Hot Chocolate', grpc: 'gRPC for .NET（公式）', realtime: 'SignalR' },
    pros: ['性能が非常に高い', 'gRPC・リアルタイム（SignalR）が公式サポート', 'Unity・MAUI と同じ C#'],
    cons: ['スタートアップでの採用は TS / Python / Go より少なめ'],
    hosting: 'Azure App Service / Azure Container Apps / ECS Fargate / Cloud Run',
  },
  {
    id: 'cs-ai', lang: 'csharp', name: 'Semantic Kernel / Microsoft.Extensions.AI', kind: 'ai', trend: '上昇中',
    desc: 'Microsoft 公式の .NET 向け AI ライブラリ',
    styles: {},
    pros: ['Azure OpenAI と統合しやすい'],
    cons: ['Azure 寄りの情報が多い'],
    hosting: 'ASP.NET Core に組み込む',
  },

  // ---------- Swift ----------
  {
    id: 'vapor', lang: 'swift', name: 'Vapor', kind: 'web', trend: 'ニッチ',
    desc: 'Swift サーバーで最も使われているフレームワーク',
    styles: { rest: 2, realtime: 1, graphql: 0, grpc: 1 },
    addons: { graphql: 'Graphiti', grpc: 'grpc-swift', realtime: 'WebSocket 対応' },
    pros: ['iOS アプリとモデル（Codable）を共有できる', 'iOS エンジニアだけでサーバーも書ける'],
    cons: ['事例・ライブラリ・人材が少ない', 'クラウドのサーバーレスでは使いにくい'],
    hosting: 'Cloud Run / ECS Fargate（コンテナ）',
  },

  // ---------- Dart ----------
  {
    id: 'serverpod', lang: 'dart', name: 'Serverpod', kind: 'web', trend: 'ニッチ',
    desc: 'Flutter 向けに作られた Dart のサーバー。アプリ側の通信コードも自動生成',
    styles: { rest: 1, realtime: 2 },
    addons: { realtime: 'Serverpod のストリーミング' },
    pros: ['Flutter とモデル・型を完全に共有', 'Flutter エンジニアだけでバックエンドまで作れる'],
    cons: ['事例・人材が少ない', 'GraphQL / gRPC のエコシステムは弱い'],
    hosting: 'Serverpod Cloud / Cloud Run / ECS Fargate',
  },

  // ---------- Rust ----------
  {
    id: 'axum', lang: 'rust', name: 'Axum', kind: 'web', trend: '上昇中',
    desc: 'Tokio チーム製の Rust Web フレームワーク',
    styles: { rest: 2, grpc: 2, realtime: 1, graphql: 1 },
    addons: { grpc: 'tonic', graphql: 'async-graphql', realtime: 'WebSocket 対応' },
    pros: ['最高クラスの性能と省メモリ', 'クラウド費用を最小化できる'],
    cons: ['学習コストが高く、開発速度は遅め'],
    hosting: 'Cloud Run / ECS Fargate / Lambda',
  },
  // ---------- 追加の Web フレームワーク ----------
  {
    id: 'flask', lang: 'python', name: 'Flask', kind: 'web', trend: '安定',
    desc: '最小構成から始められる Python の老舗マイクロフレームワーク',
    styles: { rest: 2, graphql: 0, realtime: 0, grpc: 0 },
    addons: { graphql: 'Strawberry（Flask 連携）', realtime: 'Flask-SocketIO', grpc: 'grpcio' },
    pros: ['仕組みが単純で学習しやすい', '情報量が非常に多い'],
    cons: ['新規なら型・非同期に強い FastAPI が選ばれることが多い'],
    hosting: 'Cloud Run / ECS Fargate / Azure App Service',
  },
  {
    id: 'express', lang: 'typescript', name: 'Express', kind: 'web', trend: '定番',
    desc: 'Node.js で最も長く使われている Web フレームワーク（Express 5）',
    styles: { rest: 2, realtime: 1, graphql: 1, grpc: 0 },
    addons: { realtime: 'Socket.IO', graphql: 'Apollo Server', grpc: 'Connect（connectrpc）' },
    pros: ['情報量・ミドルウェアが最大', '学習コストが低い'],
    cons: ['型安全性や構造は自分で整える必要'],
    hosting: 'Cloud Run / Lambda / Azure App Service',
  },
  {
    id: 'echo', lang: 'go', name: 'Echo', kind: 'web', trend: '主流',
    desc: 'Gin と並ぶ Go の定番フレームワーク。API がシンプル',
    styles: { rest: 2, realtime: 1, graphql: 1, grpc: 1 },
    addons: { graphql: 'gqlgen', grpc: 'grpc-go', realtime: 'gorilla/websocket' },
    pros: ['エラー処理が素直で書きやすい', 'ミドルウェアが充実'],
    cons: ['Gin と役割が重なるのでどちらかに統一'],
    hosting: 'Cloud Run / ECS Fargate / Lambda',
  },
  {
    id: 'fiber', lang: 'go', name: 'Fiber', kind: 'web', trend: '上昇中',
    desc: 'Express そっくりの書き方ができる高速な Go フレームワーク',
    styles: { rest: 2, realtime: 1, graphql: 0, grpc: 0 },
    addons: { realtime: 'Fiber WebSocket ミドルウェア', graphql: 'gqlgen（アダプター経由）', grpc: '別サーバーで grpc-go' },
    pros: ['Node.js（Express）経験者がすぐ書ける', '非常に高速'],
    cons: ['fasthttp ベースのため標準 net/http のライブラリと互換性がない'],
    hosting: 'Cloud Run / ECS Fargate',
  },
  {
    id: 'goravel', lang: 'go', name: 'Goravel', kind: 'web', trend: 'ニッチ',
    desc: 'Laravel をお手本に作られた Go のフルスタックフレームワーク（Laravel の Go 版）',
    styles: { rest: 2, grpc: 1, realtime: 0, graphql: 0 },
    addons: { grpc: 'gRPC モジュール', realtime: 'gorilla/websocket', graphql: 'gqlgen' },
    pros: ['ルーティング・ORM・マイグレーション・キュー・認証が Laravel と同じ感覚で使える', 'Laravel 経験者が Go に移りやすい'],
    cons: ['Laravel 本家や Gin に比べ利用者・情報が少ない'],
    hosting: 'Cloud Run / ECS Fargate',
  },
  {
    id: 'hanami', lang: 'ruby', name: 'Hanami', kind: 'web', trend: '安定',
    desc: 'Rails より小さく分割しやすい設計の Ruby フレームワーク',
    styles: { rest: 2, graphql: 0, realtime: 0, grpc: 0 },
    addons: { graphql: 'graphql-ruby', realtime: '別途 WebSocket サーバー', grpc: 'grpc gem' },
    pros: ['責務が分かれていて大きくなっても整理しやすい', '軽量'],
    cons: ['Rails に比べ情報・Gem の対応が少ない'],
    hosting: 'Cloud Run / ECS Fargate / Render',
  },
  {
    id: 'sinatra', lang: 'ruby', name: 'Sinatra', kind: 'web', trend: '安定',
    desc: '数行で API を作れる Ruby の軽量フレームワーク',
    styles: { rest: 2, graphql: 0, realtime: 0, grpc: 0 },
    addons: { graphql: 'graphql-ruby', realtime: 'faye-websocket', grpc: 'grpc gem' },
    pros: ['小さな API・Webhook 受け口をすぐ作れる'],
    cons: ['機能が増えると Rails の方が楽'],
    hosting: 'Cloud Run / Lambda / Render',
  },
  {
    id: 'symfony', lang: 'php', name: 'Symfony（+ API Platform）', kind: 'web', trend: '定番',
    desc: '堅牢な PHP フレームワーク。API Platform で REST / GraphQL API を自動生成',
    styles: { rest: 2, graphql: 2, realtime: 1, grpc: 0 },
    addons: { graphql: 'API Platform（標準対応）', realtime: 'Mercure', grpc: '非推奨（他言語推奨）' },
    pros: ['エンティティ定義から REST と GraphQL を同時に公開できる', '大規模・長期運用向けの設計'],
    cons: ['Laravel より学習コストが高い', '日本では Laravel ほど求人が多くない'],
    hosting: 'ECS Fargate / Cloud Run / Platform.sh',
  },
  {
    id: 'fastendpoints', lang: 'csharp', name: 'FastEndpoints', kind: 'web', trend: '上昇中',
    desc: 'ASP.NET Core の上で「1 エンドポイント = 1 クラス」で整理して書くライブラリ',
    styles: { rest: 2, grpc: 1, realtime: 1, graphql: 0 },
    addons: { grpc: 'gRPC for .NET を併用', realtime: 'SignalR を併用', graphql: 'Hot Chocolate' },
    pros: ['Minimal API の速さのまま構造を保てる', '入力検証・ドキュメント生成が組み込み'],
    cons: ['コミュニティは ASP.NET Core 本体より小さい'],
    hosting: 'Azure Container Apps / App Service / ECS Fargate / Cloud Run',
  },
  {
    id: 'hummingbird', lang: 'swift', name: 'Hummingbird', kind: 'web', trend: 'ニッチ',
    desc: 'Swift Concurrency 前提で作られた軽量な Swift サーバーフレームワーク',
    styles: { rest: 2, realtime: 1, grpc: 1, graphql: 0 },
    addons: { realtime: 'WebSocket モジュール', grpc: 'grpc-swift', graphql: 'Graphiti' },
    pros: ['軽量で async/await に最適化', '必要な機能だけ追加できる'],
    cons: ['Vapor よりさらに情報が少ない'],
    hosting: 'Cloud Run / ECS Fargate（コンテナ）',
  },
  {
    id: 'dartfrog', lang: 'dart', name: 'Dart Frog', kind: 'web', trend: 'ニッチ',
    desc: 'ファイルを置くだけでルートが決まる、シンプルな Dart のサーバーフレームワーク',
    styles: { rest: 2, realtime: 1, graphql: 0, grpc: 0 },
    addons: { realtime: 'dart_frog_web_socket', graphql: '—', grpc: 'grpc-dart（別サーバー）' },
    pros: ['小さな API をすぐ作れる', 'Flutter のモデルクラスをそのまま使える'],
    cons: ['大規模向けの機能は少ない'],
    hosting: 'Cloud Run / ECS Fargate',
  },
  {
    id: 'actix', lang: 'rust', name: 'Actix Web', kind: 'web', trend: '主流',
    desc: '長く使われてきた高速な Rust の Web フレームワーク',
    styles: { rest: 2, realtime: 1, graphql: 1, grpc: 0 },
    addons: { realtime: 'actix-ws', graphql: 'async-graphql', grpc: 'tonic（別サーバー）' },
    pros: ['ベンチマークで常に上位の性能', '事例・情報が Rust の中では多い'],
    cons: ['新規では Axum が選ばれることが増えている'],
    hosting: 'Cloud Run / ECS Fargate',
  },
  {
    id: 'loco', lang: 'rust', name: 'Loco', kind: 'web', trend: '上昇中',
    desc: 'Rails をお手本に作られた Rust のフルスタックフレームワーク（Axum ベース）',
    styles: { rest: 2, realtime: 0, graphql: 0, grpc: 0 },
    addons: { realtime: 'Axum の WebSocket', graphql: 'async-graphql', grpc: 'tonic' },
    pros: ['コード生成・ORM（SeaORM）・マイグレーション・ジョブ・認証が最初からそろう', 'Rust でも CRUD を Rails / Laravel 感覚で速く作れる'],
    cons: ['まだ新しく、破壊的変更が入ることがある'],
    hosting: 'Cloud Run / ECS Fargate',
  },

  // ---------- 追加の AI ライブラリ ----------
  {
    id: 'langchain-dart', lang: 'dart', name: 'LangChain.dart', kind: 'ai', trend: 'ニッチ',
    desc: 'LangChain を Dart に移植したコミュニティ版ライブラリ',
    styles: {},
    pros: ['Flutter と同じ Dart で RAG・チェーンを組める'],
    cons: ['本家 Python 版より機能・情報が少ない'],
    hosting: 'Serverpod / Dart Frog に組み込む',
  },
  {
    id: 'rig', lang: 'rust', name: 'Rig', kind: 'ai', trend: '上昇中',
    desc: 'Rust で LLM アプリ・RAG・エージェントを組むためのライブラリ',
    styles: {},
    pros: ['複数の LLM・ベクトル DB を共通の書き方で扱える', '高速・省メモリ'],
    cons: ['新しく、事例はまだ少ない'],
    hosting: 'Axum / Loco に組み込む',
  },
  {
    id: 'swift-split', lang: 'swift', name: 'AI 部分だけ Python（FastAPI）に分離', kind: 'ai', trend: '定番',
    desc: 'Swift の API からは Python で作った AI サービスを呼び出す構成',
    styles: {},
    pros: ['AI は最も充実した Python のエコシステムを使える', 'メインの API は Swift のまま'],
    cons: ['サービスが 2 つになり運用が増える'],
    hosting: 'AI サービスは Cloud Run / Lambda に別でデプロイ',
  },
]

/** 各言語から LLM の公式 SDK・HTTP で直接呼ぶ場合 */
const directSdk: Record<ApiLang, string> = {
  python: 'anthropic / openai / google-genai の公式 SDK',
  typescript: '@anthropic-ai/sdk / openai / @google/genai の公式 SDK',
  go: 'Anthropic・OpenAI・Google の公式 Go SDK',
  ruby: 'Anthropic・OpenAI の公式 Ruby SDK',
  php: 'openai-php/client などのクライアント、または Guzzle で HTTP 直接',
  kotlin: 'Anthropic・OpenAI の公式 Java SDK（Kotlin から利用）',
  csharp: 'OpenAI .NET SDK / Azure OpenAI SDK など',
  swift: 'AsyncHTTPClient で各社の REST API を直接',
  dart: 'http / dio で各社の REST API を直接',
  rust: 'async-openai などのクレート、または reqwest で HTTP 直接',
}

export const apiFrameworks: ApiFramework[] = [
  ...baseFrameworks,
  ...apiLangs.map(
    (l): ApiFramework => ({
      id: `${l.id}-sdk`,
      lang: l.id,
      name: 'LLM の SDK を直接呼ぶ',
      kind: 'ai',
      trend: '定番',
      desc: directSdk[l.id],
      styles: {},
      pros: ['依存が少なくシンプル', '各社の新機能（ツール呼び出し・ストリーミング）をすぐ使える'],
      cons: ['RAG・エージェントの仕組みは自分で組む必要'],
      hosting: 'Web フレームワークの API に組み込む',
    }),
  ),
]

export type ApiLevel = '◎ おすすめ' | '○ 候補' | '△ 条件付き'

/** 言語ごとのおすすめ度を、方式・AI 機能・診断の回答から点数化して判定する */
export function langLevels(style: ApiStyle, ai: boolean, a: Answers | null): Map<ApiLang, { level: ApiLevel; reasons: string[] }> {
  const base: Record<ApiLang, number> = { python: 3, typescript: 3, go: 2.5, kotlin: 2, csharp: 2, ruby: 2, php: 2, rust: 2, swift: 1, dart: 1 }
  const reasons = new Map<ApiLang, string[]>(apiLangs.map((l) => [l.id, []]))
  const score = { ...base }
  const add = (lang: ApiLang, n: number, why: string) => {
    score[lang] += n
    if (n > 0) reasons.get(lang)!.push(why)
  }

  if (ai) {
    add('python', 3, 'AI・RAG・エージェントのライブラリが最も充実')
    add('typescript', 1.5, 'AI SDK でストリーミング表示が簡単')
    add('kotlin', 0.5, 'Spring AI / LangChain4j が使える')
    add('csharp', 0.5, 'Azure OpenAI と統合しやすい')
  }
  if (style === 'graphql') {
    add('typescript', 1.5, 'GraphQL のエコシステム（Apollo など）が最も豊富')
    add('kotlin', 0.5, 'Spring for GraphQL が公式')
    add('csharp', 0.5, 'Hot Chocolate が高機能')
  }
  if (style === 'grpc') {
    add('go', 2, 'gRPC / Connect は Go が本場')
    add('kotlin', 1, 'grpc-kotlin でアプリと型を共有')
    add('csharp', 1, 'gRPC が公式サポート')
    add('rust', 1, 'tonic で高性能な gRPC')
    add('ruby', -1, '')
    add('php', -1.5, '')
  }
  if (style === 'realtime') {
    add('typescript', 1, 'Socket.IO / WebSocket の情報が多い')
    add('go', 1, '大量の同時接続を軽く処理できる')
    add('csharp', 1, 'SignalR が公式')
    add('kotlin', 0.5, 'Ktor の WebSocket が使いやすい')
    add('rust', 1, 'Tokio で大量の同時接続を省メモリで捌ける')
  }
  if (style === 'rest' && !ai) {
    add('ruby', 1, 'Rails なら CRUD と管理画面を最速で作れる')
    add('php', 1, 'Laravel で認証・管理画面まで一式そろう')
  }

  if (a) {
    switch (a.skill) {
      case 'web':
        add('typescript', 3, 'Web / React の経験をそのまま活かせる')
        break
      case 'kotlin':
        add('kotlin', 3, 'Kotlin の経験をそのまま活かせる')
        break
      case 'dart':
        add('dart', 2, 'アプリと同じ Dart で書ける（Serverpod・Dart Frog）')
        break
      case 'swift':
        add('swift', 2, 'iOS と同じ Swift で書ける')
        break
      case 'csharp':
        add('csharp', 3, 'C# の経験をそのまま活かせる')
        break
      case 'python':
        add('python', 3, 'Python の経験をそのまま活かせる')
        break
      case 'go':
        add('go', 3, 'Go の経験をそのまま活かせる')
        break
      case 'rust':
        add('rust', 3, 'Rust の経験をそのまま活かせ、性能・安全性も最高クラス')
        break
      case 'none':
        add('python', 1, '初心者向けの情報が最も多い')
        add('typescript', 0.5, 'Web にも応用が効く')
        break
    }
    if (kindOf(a) === 'assistant' && !ai) add('python', 1, '秘書アプリは後から AI 機能を足しやすい言語が有利')
    if (kindOf(a) === 'game') add('csharp', 1, 'Unity と同じ C# でサーバーも書ける')
    if (a.purpose === 'personal') {
      add('python', 0.5, '個人規模なら書きやすさ優先')
    }
  }

  const top = Math.max(...Object.values(score))
  const result = new Map<ApiLang, { level: ApiLevel; reasons: string[] }>()
  for (const l of apiLangs) {
    const s = score[l.id]
    const level: ApiLevel = s >= top - 0.5 ? '◎ おすすめ' : s >= top - 2.5 ? '○ 候補' : '△ 条件付き'
    result.set(l.id, { level, reasons: reasons.get(l.id)! })
  }
  return result
}

/** アプリ側の技術に合わせた言語の補足（型・モデル共有） */
export function sharingNote(lang: ApiLang, stackPick: string | null): string | null {
  if (!stackPick) return null
  if (lang === 'kotlin' && /Kotlin/.test(stackPick)) return 'アプリと同じ Kotlin なので、データモデルや入力チェックを KMP で共有できます。'
  if (lang === 'typescript' && /TypeScript/.test(stackPick)) return 'アプリと同じ TypeScript なので、API の型をそのまま共有できます（Hono RPC / tRPC）。'
  if (lang === 'swift' && /Swift/.test(stackPick)) return 'アプリと同じ Swift なので、Codable のモデルを共有できます。'
  if (lang === 'dart' && /Flutter/.test(stackPick)) return 'アプリと同じ Dart なので、Serverpod でモデルと通信コードを自動共有できます。'
  if (lang === 'rust' && /Rust/.test(stackPick)) return 'アプリの中核ロジックと同じ Rust なので、データ構造や処理をサーバーと共有できます。'
  if (lang === 'csharp' && /Unity|C#/.test(stackPick)) return 'Unity と同じ C# なので、データ構造を共有できます。'
  return null
}

export interface ApiState {
  style: ApiStyle
  ai: boolean
  lang: ApiLang
  frameworkId: string
  aiLibId: string | null
}

const levelOrder: Record<ApiLevel, number> = { '◎ おすすめ': 0, '○ 候補': 1, '△ 条件付き': 2 }

export function bestLang(style: ApiStyle, ai: boolean, a: Answers | null): ApiLang {
  const levels = langLevels(style, ai, a)
  return [...apiLangs].sort((x, y) => levelOrder[levels.get(x.id)!.level] - levelOrder[levels.get(y.id)!.level])[0].id
}

/** 指定言語・方式で最も向いているフレームワーク */
export function bestFramework(lang: ApiLang, style: ApiStyle): ApiFramework {
  const list = apiFrameworks.filter((f) => f.lang === lang && f.kind === 'web')
  return [...list].sort((x, y) => (y.styles[style] ?? -1) - (x.styles[style] ?? -1))[0]
}

export function aiLibFor(lang: ApiLang): ApiFramework | undefined {
  return apiFrameworks.find((f) => f.lang === lang && f.kind === 'ai')
}

/** 状態を整合させる（言語を変えたらフレームワークも合わせる など） */
export function normalizeApi(s: ApiState): ApiState {
  const fw = apiFrameworks.find((f) => f.id === s.frameworkId)
  const frameworkId = fw && fw.lang === s.lang ? fw.id : bestFramework(s.lang, s.style).id
  const lib = s.ai ? aiLibFor(s.lang) : undefined
  const aiLibId = s.ai ? (s.aiLibId && apiFrameworks.find((f) => f.id === s.aiLibId)?.lang === s.lang ? s.aiLibId : lib?.id ?? null) : null
  return { ...s, frameworkId, aiLibId }
}

export function initialApi(a: Answers | null): ApiState {
  const ai = a ? usesAi(a) : false
  const style: ApiStyle = a?.appType === 'social' ? 'realtime' : 'rest'
  const lang = bestLang(style, ai, a)
  return normalizeApi({ style, ai, lang, frameworkId: '', aiLibId: null })
}

/** 「あなたの構成」用の短い説明 */
export function apiSummary(s: ApiState): string {
  const lang = apiLangs.find((l) => l.id === s.lang)!.name
  const fw = apiFrameworks.find((f) => f.id === s.frameworkId)!.name
  const style = apiStyles.find((x) => x.id === s.style)!.label
  const lib = s.aiLibId ? ` + ${apiFrameworks.find((f) => f.id === s.aiLibId)!.name}` : ''
  return `${lang} / ${fw}${lib}（${style}）`
}

// ---------------- 表示 ----------------

const trendStyle: Record<Trend, string> = {
  主流: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  上昇中: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  定番: 'bg-violet-500/15 text-violet-300 ring-violet-500/30',
  安定: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
  ニッチ: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
}

const fitLabel = (f: Fit | undefined): string =>
  f === 2 ? '<span class="text-emerald-300">◎ 得意</span>' : f === 1 ? '<span class="text-sky-300">○ 対応</span>' : f === 0 ? '<span class="text-amber-300">△ 追加ライブラリ</span>' : '<span class="text-slate-500">× 不向き</span>'

const levelColor = (l: ApiLevel) => (l.startsWith('◎') ? 'text-emerald-300' : l.startsWith('○') ? 'text-sky-300' : 'text-amber-300')

function chip(attr: string, value: string, label: string, on: boolean): string {
  return `<button type="button" ${attr}="${value}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
    on ? 'bg-emerald-400 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
  }">${label}</button>`
}

function fwCard(f: ApiFramework, s: ApiState, selectedId: string | null, attr: string): string {
  const on = f.id === selectedId
  const fit = f.kind === 'web' ? f.styles[s.style] : undefined
  return `
    <button type="button" ${attr}="${f.id}" class="block w-full rounded-xl p-4 text-left ring-1 transition ${
      on ? 'bg-emerald-400/10 ring-emerald-400' : 'bg-white/5 ring-white/10 hover:bg-white/10'
    }">
      <div class="flex items-start justify-between gap-2">
        <p class="font-semibold text-white"><span class="mr-2 inline-block h-3 w-3 rounded-full border ${on ? 'border-emerald-400 bg-emerald-400' : 'border-white/40'}"></span>${f.name}</p>
        <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[f.trend]}">${f.trend}</span>
      </div>
      <p class="mt-1 text-xs text-slate-400">${f.desc}</p>
      ${f.kind === 'web' ? `<p class="mt-2 text-xs">${apiStyles.find((x) => x.id === s.style)!.label}：${fitLabel(fit)}${f.addons?.[s.style] ? `<span class="text-slate-400">（${f.addons[s.style]}）</span>` : ''}</p>` : ''}
      ${
        on
          ? `<div class="mt-3 grid gap-3 rounded-lg bg-black/20 p-3 text-xs sm:grid-cols-2">
        <ul class="space-y-1">${f.pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
        <ul class="space-y-1">${f.cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
        <p class="text-slate-400 sm:col-span-2">☁️ 動かす場所：${f.hosting}</p>
      </div>`
          : ''
      }
    </button>`
}

/**
 * API 方式・AI 機能・言語・フレームワークを選ぶ UI。
 * クリックは data-api-style / data-api-ai / data-api-lang / data-api-fw / data-api-ailib で受け取る。
 */
export function apiHtml(s: ApiState, a: Answers | null, stackPick: string | null): string {
  const levels = langLevels(s.style, s.ai, a)
  const style = apiStyles.find((x) => x.id === s.style)!
  const langs = [...apiLangs].sort((x, y) => levelOrder[levels.get(x.id)!.level] - levelOrder[levels.get(y.id)!.level])
  const lang = apiLangs.find((l) => l.id === s.lang)!
  const lv = levels.get(s.lang)!
  const frameworks = apiFrameworks
    .filter((f) => f.lang === s.lang && f.kind === 'web')
    .sort((x, y) => (y.styles[s.style] ?? -1) - (x.styles[s.style] ?? -1))
  const aiLibs = apiFrameworks.filter((f) => f.lang === s.lang && f.kind === 'ai')
  const share = sharingNote(s.lang, stackPick)

  return `
    <div class="space-y-5">
      <div>
        <p class="text-sm font-semibold text-slate-300">API の方式</p>
        <div class="mt-2 flex flex-wrap gap-2">${apiStyles.map((x) => chip('data-api-style', x.id, x.label, x.id === s.style)).join('')}</div>
        <div class="mt-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
          <p class="text-slate-200">${style.short}</p>
          <p class="mt-2 text-xs text-slate-400"><span class="text-slate-300">向いている：</span>${style.goodFor}</p>
          <p class="mt-1 text-xs text-slate-400"><span class="text-slate-300">アプリ側：</span>${style.mobile}</p>
        </div>
      </div>

      <div>
        <p class="text-sm font-semibold text-slate-300">AI（LLM）機能</p>
        <div class="mt-2 flex flex-wrap gap-2">
          ${chip('data-api-ai', 'off', 'なし', !s.ai)}
          ${chip('data-api-ai', 'on', '🧠 あり（チャット・要約・RAG・エージェント）', s.ai)}
        </div>
      </div>

      <div>
        <p class="text-sm font-semibold text-slate-300">API の言語 <span class="font-normal text-slate-500">（印は上の条件${a ? 'と診断の回答' : ''}から判定）</span></p>
        <div class="mt-2 flex flex-wrap gap-2">
          ${langs
            .map((l) => {
              const m = levels.get(l.id)!.level
              return `<button type="button" data-api-lang="${l.id}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
                l.id === s.lang ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
              }"><span class="${l.id === s.lang ? '' : levelColor(m)}">${m.slice(0, 1)}</span> ${l.name}</button>`
            })
            .join('')}
        </div>
        <div class="mt-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-bold text-white">${lang.name}</p>
            <span class="rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[lang.trend]}">${lang.trend}</span>
            <span class="text-xs font-semibold ${levelColor(lv.level)}">${lv.level}</span>
          </div>
          <p class="mt-1 text-slate-300">${lang.summary}</p>
          ${lv.reasons.length ? `<ul class="mt-2 space-y-0.5 text-xs text-emerald-200/90">${lv.reasons.map((r) => `<li>✓ ${r}</li>`).join('')}</ul>` : ''}
          ${share ? `<p class="mt-2 text-xs text-sky-200">🔗 ${share}</p>` : ''}
        </div>
      </div>

      <div class="grid gap-5 ${s.ai && aiLibs.length ? 'lg:grid-cols-2' : ''}">
        <div>
          <p class="text-sm font-semibold text-slate-300">Web フレームワーク</p>
          <div class="mt-2 space-y-3">${frameworks.map((f) => fwCard(f, s, s.frameworkId, 'data-api-fw')).join('')}</div>
        </div>
        ${
          s.ai
            ? `<div>
          <p class="text-sm font-semibold text-slate-300">AI ライブラリ</p>
          <div class="mt-2 space-y-3">${
            aiLibs.length
              ? aiLibs.map((f) => fwCard(f, s, s.aiLibId, 'data-api-ailib')).join('')
              : '<p class="rounded-xl bg-white/5 p-4 text-sm text-slate-400">この言語向けの定番 AI ライブラリは少なめです。Anthropic / OpenAI / Gemini の公式 API を HTTP で直接呼ぶか、AI 部分だけ Python で別サービスにする構成が一般的です。</p>'
          }</div>
        </div>`
            : ''
        }
      </div>
    </div>`
}

/** クリックを state に反映。処理したら新しい state、無関係なら null */
export function handleApiClick(target: HTMLElement, s: ApiState): ApiState | null {
  const get = (attr: string) => target.closest<HTMLElement>(`[${attr}]`)?.getAttribute(attr) ?? null
  const style = get('data-api-style')
  if (style) return normalizeApi({ ...s, style: style as ApiStyle, frameworkId: bestFramework(s.lang, style as ApiStyle).id })
  const ai = get('data-api-ai')
  if (ai) return normalizeApi({ ...s, ai: ai === 'on' })
  const lang = get('data-api-lang')
  if (lang) return normalizeApi({ ...s, lang: lang as ApiLang, frameworkId: '', aiLibId: null })
  const fw = get('data-api-fw')
  if (fw) return { ...s, frameworkId: fw }
  const lib = get('data-api-ailib')
  if (lib) return { ...s, aiLibId: lib }
  return null
}

// ---------------- 説明だけの表示（選び直さない） ----------------

const pros = (f: ApiFramework) => `<div class="mt-3 grid gap-3 rounded-lg bg-black/20 p-3 text-xs sm:grid-cols-2">
        <ul class="space-y-1">${f.pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
        <ul class="space-y-1">${f.cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
        <p class="text-slate-400 sm:col-span-2">☁️ 動かす場所：${f.hosting}</p>
      </div>`
const badge = (t: string) => `<span class="ml-2 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-semibold text-slate-900">${t}</span>`

/** 結果用：選んだ API 構成の説明 */
export function apiChosenHtml(s: ApiState, a: Answers | null, stackPick: string | null): string {
  const style = apiStyles.find((x) => x.id === s.style)!
  const lang = apiLangs.find((l) => l.id === s.lang)!
  const lv = langLevels(s.style, s.ai, a).get(s.lang)!
  const fw = apiFrameworks.find((f) => f.id === s.frameworkId)!
  const lib = s.aiLibId ? apiFrameworks.find((f) => f.id === s.aiLibId) : undefined
  const share = sharingNote(s.lang, stackPick)
  return `
    <div class="space-y-3 text-sm">
      <p><span class="text-slate-400">方式：</span><b class="text-white">${style.label}</b><span class="ml-2 text-xs text-slate-400">${style.short}</span></p>
      <p><span class="text-slate-400">言語：</span><b class="text-white">${lang.name}</b> <span class="text-xs font-semibold ${levelColor(lv.level)}">${lv.level}</span><span class="ml-2 text-xs text-slate-400">${lang.summary}</span></p>
      ${share ? `<p class="text-xs text-sky-200">🔗 ${share}</p>` : ''}
      <div class="rounded-xl bg-emerald-400/10 p-3 ring-1 ring-emerald-400/50">
        <p class="font-semibold text-white">${fw.name}<span class="ml-2 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[fw.trend]}">${fw.trend}</span></p>
        <p class="mt-1 text-xs text-slate-400">${fw.desc}</p>
        ${pros(fw)}
      </div>
      ${lib ? `<div class="rounded-xl bg-emerald-400/10 p-3 ring-1 ring-emerald-400/50"><p class="font-semibold text-white">🧠 ${lib.name}</p><p class="mt-1 text-xs text-slate-400">${lib.desc}</p></div>` : ''}
    </div>`
}

/**
 * 資料用：API の方式・言語・フレームワークをすべて説明だけで並べる（選ぶ場所はない）。
 * marks に ⑲ で選んだもの（開発・本番）を渡すと「選択中」の印を付ける
 */
export function apiReferenceHtml(marks: { label: string; s: ApiState }[]): string {
  const tag = (pred: (s: ApiState) => boolean) =>
    marks
      .filter((m) => pred(m.s))
      .map((m) => badge(`選択中（${m.label}）`))
      .join('')
  const styles = apiStyles
    .map((x) => {
      const t = tag((s) => s.style === x.id)
      return `<div class="rounded-xl p-3 ring-1 ${t ? 'bg-emerald-400/10 ring-emerald-400/60' : 'bg-white/5 ring-white/10'}">
        <p class="text-sm font-semibold text-white">${x.label}${t}</p>
        <p class="mt-1 text-xs text-slate-300">${x.short}</p>
        <p class="mt-1 text-xs text-slate-400"><span class="text-slate-300">向いている：</span>${x.goodFor}</p>
        <p class="mt-1 text-xs text-slate-400"><span class="text-slate-300">アプリ側：</span>${x.mobile}</p>
      </div>`
    })
    .join('')
  const chosenLangs = new Set(marks.map((m) => m.s.lang))
  const langs = [...apiLangs].sort((x, y) => Number(chosenLangs.has(y.id)) - Number(chosenLangs.has(x.id)))
  const fwCardRO = (f: ApiFramework) => {
    const t = tag((s) => s.frameworkId === f.id || s.aiLibId === f.id)
    const fits = f.kind === 'web' ? apiStyles.map((x) => `${x.label}：${fitLabel(f.styles[x.id])}`).join('　') : ''
    return `<div class="rounded-xl p-4 ring-1 ${t ? 'bg-emerald-400/10 ring-2 ring-emerald-400' : 'bg-white/5 ring-white/10'}">
      <div class="flex items-start justify-between gap-2">
        <p class="font-semibold text-white">${f.kind === 'ai' ? '🧠 ' : ''}${f.name}${t}</p>
        <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[f.trend]}">${f.trend}</span>
      </div>
      <p class="mt-1 text-xs text-slate-400">${f.desc}</p>
      ${fits ? `<p class="mt-2 text-xs">${fits}</p>` : ''}
      ${pros(f)}
    </div>`
  }
  const groups = langs
    .map((l, k) => {
      const web = apiFrameworks.filter((f) => f.lang === l.id && f.kind === 'web')
      const ai = apiFrameworks.filter((f) => f.lang === l.id && f.kind === 'ai')
      const t = tag((s) => s.lang === l.id)
      return `<details class="rounded-2xl border ${t ? 'border-emerald-400/60' : 'border-white/10'} p-4" ${t || (!marks.length && k === 0) ? 'open' : ''}>
        <summary class="cursor-pointer text-base font-bold text-white">${l.name}<span class="ml-2 rounded-full px-2 py-0.5 text-xs font-normal ring-1 ${trendStyle[l.trend]}">${l.trend}</span>${t}<span class="mt-1 block text-xs font-normal text-slate-400">${l.summary}</span></summary>
        <div class="mt-3 grid gap-5 ${ai.length ? 'lg:grid-cols-2' : ''}">
          <div><p class="text-sm font-semibold text-slate-300">Web フレームワーク</p><div class="mt-2 space-y-3">${web.map(fwCardRO).join('')}</div></div>
          ${ai.length ? `<div><p class="text-sm font-semibold text-slate-300">AI ライブラリ</p><div class="mt-2 space-y-3">${ai.map(fwCardRO).join('')}</div></div>` : ''}
        </div>
      </details>`
    })
    .join('')
  return `<div class="space-y-5">
    <p class="text-sm text-slate-400">${
      marks.length
        ? `上の ⑲ で選んだもの（${marks.map((m) => `${m.label}：${apiSummary(m.s)}`).join(' ／ ')}）に印を付けています。ここでは選べません。変えるときは ⑲ から。`
        : 'ここは説明だけの一覧です。選ぶときは上の「ステップで決める」の ⑲ で「独自 API を作る」にチェックしてから。'
    }</p>
    <div><p class="text-sm font-semibold text-slate-300">API の方式</p><div class="mt-2 grid gap-3 sm:grid-cols-2">${styles}</div></div>
    <div class="space-y-4">${groups}</div>
  </div>`
}
