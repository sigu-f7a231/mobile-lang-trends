// データ保存（端末内 DB）とクラウド・バックエンドの候補カタログと、構成ごとの候補判定

import { kindOf, usesAi, type Answers, type Stack } from './appTypes'
import type { Cloud } from './cloudArch'

export type DbKind = 'local' | 'cloud'
export type Provider = 'Apple' | 'Google' | 'AWS' | 'Microsoft' | 'OSS' | 'Unity'
export type Trend = '定番' | '上昇中' | '安定' | '縮小・注意'

export interface DbOption {
  id: string
  name: string
  kind: DbKind
  provider: Provider
  trend: Trend
  /** 何のデータベース・サービスか */
  what: string
  pros: string[]
  cons: string[]
  cost: string
}

/** 端末内 DB のうち、第三者の追加ライブラリ（「標準のみ」で隠す）。OS・フレームワーク・その公式チームのものは標準扱い */
export const thirdPartyLocal = new Set(['grdb', 'sqldelight', 'drift', 'sqflite', 'objectbox', 'mmkv', 'watermelon', 'realm', 'indexeddb'])

export const trendStyle: Record<Trend, string> = {
  定番: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  上昇中: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  安定: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
  '縮小・注意': 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
}

export const providerStyle: Record<Provider, string> = {
  Apple: 'text-slate-100',
  Google: 'text-amber-300',
  AWS: 'text-orange-400',
  Microsoft: 'text-cyan-300',
  OSS: 'text-emerald-300',
  Unity: 'text-slate-300',
}

export const dbOptions: DbOption[] = [
  // ---------- 端末内（ローカル） ----------
  {
    id: 'swiftdata', name: 'SwiftData', kind: 'local', provider: 'Apple', trend: '上昇中',
    what: 'SwiftUI 時代の Apple 公式データ保存（Core Data の後継的な API）',
    pros: ['Swift のクラスに @Model を付けるだけ', 'SwiftUI と自然に連携', 'CloudKit 同期に対応'],
    cons: ['iOS 17 以降が必要', '複雑なクエリ・移行は Core Data より発展途上'],
    cost: '無料',
  },
  {
    id: 'coredata', name: 'Core Data', kind: 'local', provider: 'Apple', trend: '安定',
    what: '長年使われてきた Apple 公式のオブジェクト永続化フレームワーク',
    pros: ['実績・情報量が多い', '古い iOS もサポート', 'CloudKit 同期に対応'],
    cons: ['API が古く記述が多い', '新規なら SwiftData が第一候補'],
    cost: '無料',
  },
  {
    id: 'grdb', name: 'GRDB（SQLite）', kind: 'local', provider: 'OSS', trend: '安定',
    what: 'Swift 向けの高機能 SQLite ライブラリ',
    pros: ['SQL を直接書けて性能が読みやすい', '大量データ・複雑な検索に強い'],
    cons: ['クラウド同期は自前で作る'],
    cost: '無料（OSS）',
  },
  {
    id: 'room', name: 'Room', kind: 'local', provider: 'Google', trend: '定番',
    what: 'Android Jetpack 公式の SQLite ラッパー（Kotlin Multiplatform にも対応）',
    pros: ['Android 公式・情報量が最多', 'Flow で画面が自動更新', 'KMP で iOS と共有可能'],
    cons: ['同期機能はないのでクラウドは別途'],
    cost: '無料',
  },
  {
    id: 'datastore', name: 'DataStore', kind: 'local', provider: 'Google', trend: '定番',
    what: '設定値や小さなデータ向けのキー・バリュー保存（SharedPreferences の後継）',
    pros: ['設定・フラグの保存が簡単', 'KMP 対応'],
    cons: ['一覧・検索が必要なデータには不向き（Room と併用）'],
    cost: '無料',
  },
  {
    id: 'sqldelight', name: 'SQLDelight', kind: 'local', provider: 'OSS', trend: '安定',
    what: 'SQL から型安全な Kotlin コードを生成する KMP 定番ライブラリ',
    pros: ['iOS / Android で同じ DB コードを共有', 'SQL がそのまま見える'],
    cons: ['SQL を書く前提'],
    cost: '無料（OSS）',
  },
  {
    id: 'drift', name: 'drift', kind: 'local', provider: 'OSS', trend: '上昇中',
    what: 'Flutter 向けの型安全な SQLite ライブラリ',
    pros: ['Dart で型安全にクエリ', 'Stream で画面が自動更新', 'Web にも対応'],
    cons: ['コード生成の手順が必要'],
    cost: '無料（OSS）',
  },
  {
    id: 'sqflite', name: 'sqflite', kind: 'local', provider: 'OSS', trend: '定番',
    what: 'Flutter で SQLite を直接使う定番プラグイン',
    pros: ['シンプルで情報が多い'],
    cons: ['型安全ではなく、規模が大きいと drift の方が楽'],
    cost: '無料（OSS）',
  },
  {
    id: 'objectbox', name: 'ObjectBox', kind: 'local', provider: 'OSS', trend: '安定',
    what: 'Flutter / Kotlin / Swift で使える高速なオブジェクト DB',
    pros: ['高速', 'ベクトル検索に対応（端末内 AI 用途）'],
    cons: ['同期機能は有料'],
    cost: '無料（同期は有料）',
  },
  {
    id: 'prefs', name: 'shared_preferences', kind: 'local', provider: 'Google', trend: '定番',
    what: 'Flutter の設定値保存（キー・バリュー）',
    pros: ['数行で使える'],
    cons: ['設定値専用。データ本体は drift などで'],
    cost: '無料',
  },
  {
    id: 'expo-sqlite', name: 'expo-sqlite', kind: 'local', provider: 'OSS', trend: '上昇中',
    what: 'Expo 公式の SQLite。Drizzle ORM と組み合わせるのが最近の定番',
    pros: ['Expo の標準機能として入れやすい', 'Drizzle で TypeScript の型が付く'],
    cons: ['同期は自前またはクラウド側で'],
    cost: '無料（OSS）',
  },
  {
    id: 'mmkv', name: 'MMKV', kind: 'local', provider: 'OSS', trend: '定番',
    what: '高速なキー・バリュー保存（AsyncStorage の置き換え）',
    pros: ['非常に高速', '設定・トークン・キャッシュに最適'],
    cons: ['一覧・検索が必要なデータには不向き'],
    cost: '無料（OSS）',
  },
  {
    id: 'watermelon', name: 'WatermelonDB', kind: 'local', provider: 'OSS', trend: '安定',
    what: 'React Native 向けのオフラインファースト DB（同期の仕組みつき）',
    pros: ['数万件規模でも軽い', 'サーバー同期の仕組みを持つ'],
    cons: ['同期 API はサーバー側を自作する必要'],
    cost: '無料（OSS）',
  },
  {
    id: 'realm', name: 'Realm', kind: 'local', provider: 'OSS', trend: '縮小・注意',
    what: 'かつて人気だったモバイル用オブジェクト DB',
    pros: ['既存アプリでは今も動く', '端末内 DB としてはコミュニティで継続'],
    cons: ['提供元 MongoDB がクラウド同期（Device Sync）と SDK を非推奨化', '新規採用は避けるのが無難'],
    cost: '無料（OSS）',
  },
  {
    id: 'unity-save', name: 'PlayerPrefs / JSON 保存', kind: 'local', provider: 'Unity', trend: '定番',
    what: 'Unity 標準の設定保存と、セーブデータの JSON ファイル保存',
    pros: ['追加ライブラリ不要', '小〜中規模のセーブデータに十分'],
    cons: ['改ざん対策は暗号化などを自分で'],
    cost: '無料',
  },
  {
    id: 'godot-save', name: 'ConfigFile / Resource 保存', kind: 'local', provider: 'OSS', trend: '定番',
    what: 'Godot 標準のセーブデータ保存',
    pros: ['エンジン標準で簡単'],
    cons: ['クラウドセーブは別途'],
    cost: '無料',
  },
  {
    id: 'indexeddb', name: 'IndexedDB（Dexie.js）', kind: 'local', provider: 'OSS', trend: '安定',
    what: 'ブラウザ内のデータベース。PWA の端末内保存に使う',
    pros: ['インストール不要の PWA でもオフライン保存できる'],
    cons: ['iOS Safari では長期間使わないとデータが消えることがある'],
    cost: '無料',
  },

  // ---------- クラウド・バックエンド ----------
  {
    id: 'none', name: 'クラウドなし（端末内だけ）', kind: 'cloud', provider: 'OSS', trend: '定番',
    what: 'サーバーを持たず、データを端末内だけに保存する',
    pros: ['費用ゼロ・運用ゼロ', 'プライバシー面で最も安全'],
    cons: ['機種変更・複数端末での同期ができない'],
    cost: '無料',
  },
  {
    id: 'cloudkit', name: 'CloudKit（iCloud）', kind: 'cloud', provider: 'Apple', trend: '安定',
    what: 'ユーザー自身の iCloud にデータを保存・同期する Apple のサービス',
    pros: ['SwiftData / Core Data と同期設定だけで連携', 'ログイン画面が不要（Apple ID を利用）', '開発者側のサーバー費用がほぼかからない'],
    cons: ['Apple 端末専用（Android と共有できない）'],
    cost: 'ほぼ無料（ユーザーの iCloud 容量を使う）',
  },
  {
    id: 'firestore', name: 'Firebase（Firestore）', kind: 'cloud', provider: 'Google', trend: '定番',
    what: 'Google の BaaS。NoSQL の Firestore に認証・通知・関数・分析がそろう',
    pros: ['iOS / Android / Flutter / RN / Unity すべてに公式 SDK', 'リアルタイム同期・オフライン対応', '認証・プッシュ通知・Crashlytics まで一式'],
    cons: ['NoSQL なので複雑な集計・結合は苦手', '読み書き回数課金で設計次第で高くなる'],
    cost: '無料枠あり → 従量課金',
  },
  {
    id: 'firebase-ai', name: 'Firebase AI Logic（Gemini）', kind: 'cloud', provider: 'Google', trend: '上昇中',
    what: 'アプリから Gemini などの生成 AI を安全に呼ぶための Firebase の機能',
    pros: ['API キーをアプリに埋め込まずに AI を使える', 'App Check で不正利用を防止', 'Firestore・Auth とそのまま連携'],
    cons: ['Google のモデル中心'],
    cost: '無料枠あり → 従量課金',
  },
  {
    id: 'dataconnect', name: 'Firebase Data Connect', kind: 'cloud', provider: 'Google', trend: '上昇中',
    what: 'Firebase から Cloud SQL（PostgreSQL）を使えるサービス',
    pros: ['リレーショナル DB（SQL）を Firebase の手軽さで', 'GraphQL で型付き SDK を自動生成'],
    cons: ['比較的新しく事例が少ない'],
    cost: 'Cloud SQL の料金 + 従量課金',
  },
  {
    id: 'supabase', name: 'Supabase', kind: 'cloud', provider: 'OSS', trend: '上昇中',
    what: 'PostgreSQL ベースのオープンソース BaaS（「SQL 版 Firebase」）',
    pros: ['SQL・リレーションが使える', '認証・ストレージ・リアルタイム・Edge Functions つき', 'pgvector で AI の検索（RAG）も可能', 'セルフホストもできる'],
    cons: ['無料プランは一定期間使わないと一時停止する', 'オフライン同期は自分で組む必要'],
    cost: '無料枠あり → 月額プラン',
  },
  {
    id: 'amplify', name: 'AWS Amplify（Gen 2）', kind: 'cloud', provider: 'AWS', trend: '安定',
    what: 'AWS のモバイル・Web 向け開発基盤。裏側は DynamoDB・AppSync・Cognito',
    pros: ['TypeScript でバックエンドを定義', 'AWS の全サービスに拡張できる', '企業案件・大規模向けに強い'],
    cons: ['Firebase より設定・概念が多く学習コスト高め'],
    cost: '無料枠あり → 従量課金',
  },
  {
    id: 'aws-serverless', name: 'AWS（Lambda + DynamoDB / Aurora）', kind: 'cloud', provider: 'AWS', trend: '定番',
    what: 'API を自前で組む本格的なサーバーレス構成',
    pros: ['自由度・拡張性が最も高い', 'Bedrock で Claude などの生成 AI も使える'],
    cons: ['インフラの知識が必要', '個人開発にはオーバースペック'],
    cost: '従量課金',
  },
  {
    id: 'azure', name: 'Azure（Functions + Cosmos DB など）', kind: 'cloud', provider: 'Microsoft', trend: '安定',
    what: 'Microsoft のクラウド。Functions・Container Apps・Cosmos DB・Azure OpenAI で構築',
    pros: ['C# / .NET や Microsoft 365 と統合しやすい', 'Azure OpenAI で GPT 系モデルを企業向けに使える'],
    cons: ['モバイル向けの情報は AWS・Firebase より少なめ'],
    cost: '従量課金（無料枠あり）',
  },
  {
    id: 'hyperscaler', name: 'AWS / Azure / GCP で自前構築', kind: 'cloud', provider: 'OSS', trend: '定番',
    what: '3 大クラウドのサービスを組み合わせて、自分でバックエンドを構築する',
    pros: ['要件に合わせて自由に設計できる', '大規模化・企業要件（監査・データ所在地）に対応しやすい'],
    cons: ['インフラの知識と運用の手間が必要'],
    cost: '構成による（下で選択）',
  },
  {
    id: 'gcp', name: 'GCP（Cloud Run + Cloud SQL）', kind: 'cloud', provider: 'Google', trend: '定番',
    what: 'コンテナで API サーバーを動かし、PostgreSQL / MySQL を使う構成',
    pros: ['好きな言語で API を書ける', 'Firebase と同じ Google Cloud 上で連携しやすい', 'Vertex AI で生成 AI も'],
    cons: ['サーバー開発の知識が必要'],
    cost: '従量課金（Cloud SQL は常時課金）',
  },
  {
    id: 'ugs', name: 'Unity Gaming Services', kind: 'cloud', provider: 'Unity', trend: '定番',
    what: 'クラウドセーブ・認証・ランキング・リモート設定などのゲーム向けバックエンド',
    pros: ['Unity エディタから設定できる', 'ゲームに必要な機能がそろう'],
    cons: ['Unity 以外では使いにくい'],
    cost: '無料枠あり → 従量課金',
  },
  {
    id: 'playfab', name: 'PlayFab', kind: 'cloud', provider: 'Microsoft', trend: '安定',
    what: 'Microsoft のゲーム向けバックエンド（プレイヤーデータ・経済・ランキング）',
    pros: ['大規模なオンラインゲームの実績', 'ゲーム内経済・ライブ運営の機能が豊富'],
    cons: ['小規模ゲームには機能過多'],
    cost: '無料枠あり → 従量課金',
  },
  {
    id: 'nakama', name: 'Nakama', kind: 'cloud', provider: 'OSS', trend: '安定',
    what: 'オープンソースのゲームサーバー（リアルタイム対戦・チャット・ランキング）',
    pros: ['Godot / Unity 両対応', 'セルフホストで費用を抑えられる'],
    cons: ['サーバー運用が必要'],
    cost: '無料（OSS）/ 有料クラウド版あり',
  },
]

export type Level = '◎ 第一候補' | '○ 候補' | '△ 条件付き'

export interface DbCandidate {
  option: DbOption
  level: Level
  reason: string
}

type Pick = [id: string, level: Level, reason: string]

const LOCAL: Record<Stack, Pick[]> = {
  swift: [
    ['swiftdata', '◎ 第一候補', 'SwiftUI で新規に作るなら標準。iCloud 同期も設定だけで付けられます。'],
    ['coredata', '○ 候補', 'iOS 16 以前もサポートしたい場合や、複雑なデータ移行がある場合。'],
    ['grdb', '○ 候補', '大量データや SQL での細かい検索が必要な場合。'],
  ],
  kotlin: [
    ['room', '◎ 第一候補', 'Android 公式の定番。一覧・検索するデータはこれ。'],
    ['datastore', '○ 候補', '設定値やログイン状態の保存に Room と併用します。'],
    ['realm', '△ 条件付き', '既存資産がある場合のみ。新規では非推奨。'],
  ],
  native2: [
    ['room', '◎ 第一候補', 'Android 側の定番。'],
    ['swiftdata', '◎ 第一候補', 'iOS 側の定番。両 OS で同じデータ構造に揃えておくと、後でクラウド同期しやすくなります。'],
    ['sqldelight', '○ 候補', 'DB 部分だけでも共通化したくなったら KMP + SQLDelight へ。'],
  ],
  kmp: [
    ['room', '◎ 第一候補', 'Room は KMP に対応済み。Android 開発者がそのまま書けます。'],
    ['sqldelight', '○ 候補', 'SQL をそのまま書きたい場合の KMP 定番。'],
    ['datastore', '○ 候補', '設定値の保存。KMP 共通コードから使えます。'],
  ],
  flutter: [
    ['drift', '◎ 第一候補', '型安全で画面の自動更新もでき、最近の Flutter で最も勧められる構成。'],
    ['sqflite', '○ 候補', 'シンプルに SQLite を使いたい小規模アプリ向け。'],
    ['objectbox', '○ 候補', '高速性や端末内のベクトル検索（AI）が必要な場合。'],
    ['prefs', '○ 候補', '設定値の保存に併用。'],
  ],
  rn: [
    ['expo-sqlite', '◎ 第一候補', 'Expo 標準。Drizzle ORM と組み合わせると TypeScript の型が付きます。'],
    ['mmkv', '○ 候補', '設定・トークン・キャッシュの保存に併用。'],
    ['watermelon', '△ 条件付き', '大量データをオフラインで扱い、独自サーバーと同期したい場合。'],
  ],
  unity: [['unity-save', '◎ 第一候補', 'セーブデータは標準機能で十分。']],
  godot: [['godot-save', '◎ 第一候補', 'セーブデータは標準機能で十分。']],
  web: [['indexeddb', '◎ 第一候補', 'PWA の端末内保存。Dexie.js を使うと簡単です。']],
}

function cloudPicks(a: Answers, stack: Stack): Pick[] {
  const personal = a.purpose === 'personal'
  const appleOnly = stack === 'swift'

  if (stack === 'unity') {
    return [
      ['ugs', '◎ 第一候補', 'クラウドセーブ・ランキング・認証を Unity から直接設定できます。'],
      ['firestore', '○ 候補', 'ゲーム外のデータや分析・プッシュ通知もまとめたい場合。Unity SDK あり。'],
      ['playfab', '△ 条件付き', '課金アイテムやゲーム内経済を本格運営する場合。'],
      ['hyperscaler', '△ 条件付き', '独自のゲームサーバーやランキング API を自分で持ちたい場合。'],
      ...(personal ? ([['none', '○ 候補', '一人で遊ぶならクラウド不要。']] as Pick[]) : []),
    ]
  }
  if (stack === 'godot' || stack === 'web') {
    return [
      ['none', '◎ 第一候補', '個人用ゲームならセーブは端末内で十分。'],
      ['supabase', '○ 候補', 'ランキングやクラウドセーブを付けたい場合。REST で呼べます。'],
      ['nakama', '△ 条件付き', 'オンライン対戦を作る場合。'],
    ]
  }

  // ---- ジャンル固有 ----
  if (a.appType === 'creative' && usesAi(a)) {
    return [
      ['firebase-ai', '◎ 第一候補', 'サーバーを書かずに画像生成（Imagen）や文章生成（Gemini）を安全に呼べます。'],
      ['firestore', '○ 候補', '作品の一覧・お気に入りは Firestore、画像本体は Cloud Storage に保存。'],
      ['supabase', '○ 候補', 'Storage に画像を保存し、Edge Functions から画像生成 API を呼ぶ構成。'],
      ['hyperscaler', '○ 候補', 'Bedrock・Vertex AI・Azure OpenAI の画像モデルを使い分けたい、4コマのように処理が多段になる場合。'],
    ]
  }
  if (a.appType === 'social') {
    return [
      ['firestore', '◎ 第一候補', 'チャット・タイムラインのリアルタイム同期、認証、通知が一式そろいます。'],
      ['supabase', '◎ 第一候補', 'Realtime でチャットを作りつつ、フォロー関係などを SQL で扱えます。'],
      ['hyperscaler', '○ 候補', '大規模化や独自の WebSocket サーバーが必要になった場合。'],
    ]
  }
  if (a.appType === 'commerce' || a.appType === 'business') {
    const picks: Pick[] = [
      ['supabase', '◎ 第一候補', '商品・在庫・注文・予約のように関係の多いデータを SQL（PostgreSQL）で整合性を保って扱えます。'],
      ['dataconnect', '○ 候補', 'Firebase の手軽さのまま SQL を使いたい場合。'],
      ['firestore', '○ 候補', '会員証・ポイントのような単純なデータ中心なら最短で作れます。'],
      ['hyperscaler', '○ 候補', '決済・基幹システム連携など独自の API が必要な場合。'],
    ]
    if (personal) picks.unshift(['firestore', '◎ 第一候補', '自分のお店・小さなチームなら、認証と共有をすぐ用意できる Firebase が手軽です。'])
    return picks.filter((p, i) => picks.findIndex((x) => x[0] === p[0]) === i)
  }
  if (a.appType === 'media') {
    const picks: Pick[] = [
      ['firestore', '◎ 第一候補', '記事データの配信と新着のプッシュ通知（FCM）をまとめて用意できます。'],
      ['supabase', '○ 候補', '記事を SQL で検索・絞り込みしたい場合。'],
      ['hyperscaler', '○ 候補', '記事の定期収集や AI 要約をサーバー側のバッチで動かす場合。'],
    ]
    if (personal && !usesAi(a)) picks.unshift(['none', '◎ 第一候補', 'RSS を端末で直接読むだけなら、既読やお気に入りは端末内保存で十分です。'])
    return picks
  }

  if (kindOf(a) === 'rpa') {
    return [
      ['none', '◎ 第一候補', '自動化は端末内で完結させるのが基本。権限の大きいデータを外に出さない方が安全です。'],
      ['firestore', '○ 候補', '実行ログを複数端末で見たい、設定を同期したい場合。'],
      ['hyperscaler', '△ 条件付き', '自動化の結果を社内システムや他サービスに連携したい場合。'],
      ...(appleOnly ? ([['cloudkit', '○ 候補', 'iPhone と iPad などで設定を同期したい場合。']] as Pick[]) : []),
    ]
  }

  if (kindOf(a) === 'assistant') {
    const picks: Pick[] = [
      ['firestore', '◎ 第一候補', '予定・タスクのリアルタイム同期、認証、リマインド通知（FCM）まで一式そろいます。'],
      ['firebase-ai', '◎ 第一候補', 'AI 機能を API キーを埋め込まずに安全に呼べます。Firestore と組み合わせるのが定番。'],
      ['supabase', '○ 候補', 'SQL で予定を集計したい、pgvector で過去メモを AI 検索（RAG）したい場合。'],
      ['hyperscaler', '○ 候補', 'Bedrock・Azure OpenAI・Vertex AI を使い分けたい、企業向けにクラウドで統一したい場合。'],
    ]
    if (appleOnly) picks.splice(1, 0, ['cloudkit', '○ 候補', 'iPhone だけで使うならデータは iCloud、AI 部分だけ Firebase という組み合わせも。'])
    return picks
  }

  // ツール系
  if (personal) {
    const picks: Pick[] = [
      ['none', '◎ 第一候補', '自分用のツールならまず端末内だけで十分。必要になってから同期を足せます。'],
    ]
    if (appleOnly) picks.push(['cloudkit', '◎ 第一候補', 'iPhone と iPad・Mac で同期したいなら、SwiftData + CloudKit が設定だけで実現できます。'])
    picks.push(
      ['firestore', '○ 候補', '機種変更や家族の端末と共有したい場合。無料枠で収まることがほとんどです。'],
      ['supabase', '○ 候補', 'SQL に慣れている場合。無料プランは使わない期間が続くと一時停止する点に注意。'],
      ['hyperscaler', '△ 条件付き', 'クラウドの勉強も兼ねたい場合。サーバーレス構成なら個人でもほぼ無料で動かせます。'],
    )
    return picks
  }
  const picks: Pick[] = [
    ['firestore', '◎ 第一候補', 'モバイルアプリの BaaS として最も普及。認証・通知・分析まで最短で整います。'],
    ['supabase', '◎ 第一候補', 'リレーショナル DB（SQL）が欲しい、ベンダーロックインを避けたい場合の最有力。'],
    ['dataconnect', '○ 候補', 'Firebase の手軽さのまま SQL（PostgreSQL）を使いたい場合。'],
    ['amplify', '○ 候補', '会社が AWS を使っている、将来の大規模化を見込む場合。'],
    ['hyperscaler', '○ 候補', '独自 API・SQL・社内システム連携など、BaaS に収まらない要件がある場合。'],
  ]
  if (appleOnly) picks.splice(2, 0, ['cloudkit', '○ 候補', 'iOS 専用で、ユーザー自身のデータを同期するだけなら最も安上がり。'])
  return picks
}

/** クラウド構成の選択 UI を出す候補と、その初期クラウド・パターン */
export const archEntry: Record<string, { cloud: Cloud; patternId?: string }> = {
  hyperscaler: { cloud: 'AWS' },
  'aws-serverless': { cloud: 'AWS', patternId: 'aws-serverless' },
  amplify: { cloud: 'AWS', patternId: 'aws-amplify' },
  azure: { cloud: 'Azure' },
  gcp: { cloud: 'GCP', patternId: 'gcp-run' },
  dataconnect: { cloud: 'GCP', patternId: 'gcp-dataconnect' },
}

/** 独自 API を作る場合：DB はサーバー側（クラウド）に置くことになるので候補を組み替える */
function withApi(picks: Pick[]): Pick[] {
  const rest = picks.filter(([id]) => id !== 'none' && id !== 'cloudkit' && id !== 'hyperscaler')
  return [
    ['hyperscaler', '◎ 第一候補', '独自 API を動かすサーバー（Cloud Run / Lambda / Container Apps など）と DB をまとめて用意できます。'],
    ...rest.map(([id, level, reason]): Pick => {
      if (id === 'firestore') return [id, '○ 候補', 'Cloud Functions（Python / TypeScript）で API を書き、DB は Firestore にする構成。']
      if (id === 'supabase') return [id, '○ 候補', 'DB は Supabase の PostgreSQL、API は Edge Functions（TypeScript）か別サーバーから接続。']
      return [id, level, reason]
    }),
  ]
}

export function recommendDb(a: Answers, stack: Stack): { local: DbCandidate[]; cloud: DbCandidate[] } {
  const toCandidates = (picks: Pick[]): DbCandidate[] =>
    picks.map(([id, level, reason]) => ({ option: dbOptions.find((o) => o.id === id)!, level, reason }))
  const cloud = cloudPicks(a, stack)
  return { local: toCandidates(LOCAL[stack]), cloud: toCandidates(a.api === 'yes' ? withApi(cloud) : cloud) }
}
