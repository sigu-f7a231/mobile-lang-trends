// アプリの種類 × 目的（個人用 / 公開）の分析データと、おすすめ判定ロジック

import { findIdea } from './appIdeas'

export type AppType =
  | 'tool'
  | 'assistant'
  | 'business'
  | 'rpa'
  | 'creative'
  | 'media'
  | 'social'
  | 'commerce'
  | 'health'
  | 'game'
  | 'ai'
  | 'finance'
  | 'travel'
  | 'food'
  | 'entertainment'
  | 'lifestyle'
  | 'family'
  | 'sports'
  | 'devtools'
/** 技術選定の判定に使う大分類。ジャンル（AppType）ごとにどれかに属する */
export type AppKind = 'tool' | 'rpa' | 'assistant' | 'game'
export type Purpose = 'personal' | 'public'
export type Target = 'android' | 'ios' | 'both'
export type Skill = 'none' | 'web' | 'dart' | 'kotlin' | 'swift' | 'csharp' | 'python' | 'go' | 'rust'
export type Priority = 'speed' | 'native' | 'design'
/** 独自の API（サーバー）を作るか */
export type ApiNeed = 'no' | 'yes'

export interface AppTypeInfo {
  id: AppType
  /** 判定上の大分類 */
  kind: AppKind
  /** AI（LLM・画像生成）を使うのが前提のジャンルか */
  ai: boolean
  label: string
  icon: string
  examples: string
  /** この種類のアプリで技術選定を左右するポイント */
  keys: string[]
  /** OS ごとの制約・注意 */
  caution: string
  personal: { pick: string; why: string }
  public: { pick: string; why: string }
  accent: string
}

export const appTypes: AppTypeInfo[] = [
  {
    id: 'tool',
    kind: 'tool',
    ai: false,
    label: 'ツール・ユーティリティ',
    icon: '🧰',
    examples: 'メモ、家計簿、タイマー、計算機、QR 読み取り、ToDo',
    keys: ['画面数が少なく UI 中心', 'OS 固有機能はカメラ・通知・ウィジェット程度', 'オフライン保存（ローカル DB）'],
    caution: 'ホーム画面ウィジェットは iOS（WidgetKit）・Android（Glance）ともネイティブ実装が必要。Flutter / React Native でもウィジェット部分だけはネイティブで書きます。',
    personal: { pick: '得意な言語でそのまま', why: '規模が小さいので言語の差が出にくい。Web 経験があれば React Native（Expo）、なければ Flutter、片方の OS だけならネイティブが最短です。' },
    public: { pick: 'Flutter / React Native', why: '両 OS に同時に出してユーザーを広げやすい。機能差がつかないので保守も 1 本で済みます。' },
    accent: 'from-sky-400 to-cyan-400',
  },
  {
    id: 'business',
    kind: 'tool',
    ai: false,
    label: '業務・管理',
    icon: '📦',
    examples: '在庫管理、予約・受付、勤怠・シフト、顧客管理、現場点検・報告、受発注',
    keys: ['複数人でのデータ共有と権限管理', '数量・予約枠の整合性（トランザクション）', '管理者用の Web 画面とセットになることが多い'],
    caution: '在庫数や予約枠は「同時に更新されても矛盾しない」設計が必要です。SQL 系 DB（PostgreSQL）が向いています。社内向けならストア公開せず配布する方法（Apple Business Manager / Managed Google Play）もあります。',
    personal: { pick: 'Flutter / React Native + Firebase', why: '自分のお店・小さなチーム向けなら、BaaS で認証と共有をすぐ用意できます。' },
    public: { pick: 'Flutter / React Native + SQL 系クラウド（Supabase など）', why: '業務データは関係（商品・在庫・注文）が多く SQL が有利。管理画面を Web で作るなら React Native + TypeScript で揃えるのも定番です。' },
    accent: 'from-teal-400 to-emerald-500',
  },
  {
    id: 'rpa',
    kind: 'rpa',
    ai: false,
    label: 'RPA・自動化',
    icon: '🤖',
    examples: '定型操作の自動実行、他アプリの操作、定期処理、ファイル整理、通知の自動転送',
    keys: ['バックグラウンド実行・定期実行', '他アプリの画面操作（アクセシビリティ）', 'OS の権限・制限に強く依存'],
    caution: 'iOS は他アプリを操作できず、バックグラウンド実行も厳しく制限されます。iOS での自動化は「ショートカット」アプリ連携（App Intents）が現実的な上限です。Android はアクセシビリティサービスで他アプリ操作が可能ですが、Google Play では用途の申告と審査が厳しくなります。',
    personal: { pick: 'Kotlin（Android ネイティブ）', why: '自分の端末だけで使うなら、制限が少ない Android + Kotlin が圧倒的に自由。WorkManager・AccessibilityService を直接使えます。' },
    public: { pick: 'Kotlin（Android）＋ Swift（iOS は App Intents）', why: '自動化は OS の機能そのものなのでクロス開発の利点が薄い。iOS はショートカット連携に絞った別設計にします。' },
    accent: 'from-amber-400 to-orange-500',
  },
  {
    id: 'assistant',
    kind: 'assistant',
    ai: true,
    label: '秘書・タスク管理',
    icon: '🗂️',
    examples: 'TODO、予定・リマインダー、音声メモの AI 要約、AI チャット秘書、在庫管理への拡張',
    keys: ['カレンダー・通知・位置情報など OS 連携が多い', '音声入力・Siri / Google アシスタント連携', 'AI（LLM）API との通信とデータ保護'],
    caution: 'AI の API キーはアプリに埋め込まず、サーバー（Firebase Functions など）経由で呼びます。Siri 連携・ウィジェット・ロック画面表示はネイティブ実装が必要です。',
    personal: { pick: 'React Native（Expo）/ Flutter', why: '画面は普通のチャット・リスト UI。AI API と通知が使えれば十分なので、慣れた方で素早く作るのが正解です。' },
    public: { pick: 'Kotlin Multiplatform または ネイティブ 2 本立て', why: '「OS に溶け込む体験」が差別化ポイント。Siri / App Intents・ウィジェット・通知を作り込むならネイティブ UI が有利です。小規模チームなら Flutter / React Native ＋ 一部ネイティブでも可。' },
    accent: 'from-violet-500 to-fuchsia-500',
  },
  {
    id: 'ai',
    kind: 'assistant',
    ai: true,
    label: 'AI アプリ',
    icon: '🧠',
    examples: 'AI チャット、文章の要約・翻訳・校正、画像認識、音声の文字起こし、RAG で資料に質問、AI エージェント、端末内 AI',
    keys: ['AI の API（LLM・画像・音声）の呼び出しと利用料の管理', 'プロンプト設計と構造化出力（JSON）の検証', '端末内モデル（Core ML・LiteRT・Gemini Nano）か、クラウドの API か'],
    caution: 'API キーはアプリに埋め込まず、サーバー（Firebase Functions・Cloud Run など）経由で呼びます。AI の答えは間違うことがある前提で、出典表示・確認画面・利用回数の上限を用意しましょう。',
    personal: { pick: 'React Native（Expo）/ Flutter + Firebase AI Logic', why: 'AI の機能はほとんどが API の呼び出しなので、画面を素早く作れる方が有利です。端末内 AI を試すならネイティブ（Swift / Kotlin）が近道です。' },
    public: { pick: 'Flutter / React Native + 独自 API（Python）', why: 'RAG・エージェント・利用回数の管理はサーバー側にまとめると安全で、Python なら AI のライブラリがそろっています。' },
    accent: 'from-indigo-500 to-cyan-400',
  },
  {
    id: 'creative',
    kind: 'assistant',
    ai: true,
    label: '画像生成・クリエイティブ',
    icon: '🎨',
    examples: 'イラスト生成、4コマ漫画メーカー、スタンプ・壁紙、写真のアニメ風変換、絵本生成',
    keys: ['画像生成 AI の API 利用料（1 枚ごとの課金）', '生成画像の保存・共有（クラウドストレージ）', '不適切な生成を防ぐフィルタと利用規約'],
    caution: '画像生成 API のキーは必ずサーバー側に置き、1 人あたりの生成回数に上限を設けて費用を管理します。生成物の著作権・肖像権の扱いを利用規約に明記しましょう。',
    personal: { pick: 'React Native（Expo）/ Flutter + Firebase AI Logic', why: '画面は「入力 → 生成 → 保存」の単純な流れ。サーバーを書かずに画像生成を呼べる構成が最短です。' },
    public: { pick: 'Flutter / React Native + 独自 API（Python）', why: '4コマのように「文章生成 → 画像生成 → 合成」と段階が増えるなら、Python（FastAPI）の API で処理をまとめると管理しやすくなります。' },
    accent: 'from-pink-500 to-orange-400',
  },
  {
    id: 'media',
    kind: 'tool',
    ai: false,
    label: 'ニュース・情報',
    icon: '📰',
    examples: 'ニュースまとめ、AI 要約ニュース、天気・防災、地域イベント、Web マガジン、価格比較',
    keys: ['記事・情報の定期収集（サーバー側のバッチ）', 'プッシュ通知での新着配信', '一覧表示の速さとオフライン閲覧'],
    caution: '他サイトの記事を表示・要約する場合は著作権と各サイトの利用規約を必ず確認します。自社記事なら CMS の API を読むのが手軽です。',
    personal: { pick: 'Flutter / React Native', why: '好きなサイトの RSS を読むだけなら、サーバーなしでアプリだけで作れます。' },
    public: { pick: 'Flutter / React Native + Firebase（通知）', why: '一覧・詳細・通知が中心でクロス開発と相性が良い。収集や AI 要約はサーバー側の定期処理にします。' },
    accent: 'from-slate-300 to-sky-400',
  },
  {
    id: 'social',
    kind: 'tool',
    ai: false,
    label: 'SNS・コミュニティ',
    icon: '💬',
    examples: 'グループチャット、写真共有、掲示板・Q&A、サークル出欠、マッチング、ライブ配信',
    keys: ['リアルタイム通信（チャット・通知）', 'ユーザー認証と画像・動画の保存', '通報・ブロック・モデレーション'],
    caution: 'ユーザー投稿のあるアプリは、通報・ブロック・不適切コンテンツ対策がないと App Store / Google Play の審査に通りません。',
    personal: { pick: 'Flutter + Firebase', why: '仲間内のチャットやサークル用なら、Firestore のリアルタイム同期だけで作れます。' },
    public: { pick: 'Flutter / React Native + Firestore / Supabase Realtime', why: 'リアルタイム同期・認証・通知を BaaS に任せ、UI 開発に集中するのが定番です。' },
    accent: 'from-indigo-400 to-purple-500',
  },
  {
    id: 'commerce',
    kind: 'tool',
    ai: false,
    label: 'EC・予約・決済',
    icon: '🛒',
    examples: 'ポイントカード、モバイルオーダー、ネットショップ、チケット予約、サブスク、フリマ',
    keys: ['決済（Stripe など）とアプリ内課金（StoreKit / Play Billing）の使い分け', '在庫・残席の整合性（SQL）', '注文管理用の Web 画面'],
    caution: 'デジタルコンテンツの販売はアプリ内課金が必須、物やサービスの販売は Stripe などの外部決済を使います。決済情報を自分のサーバーに保存しない設計にしましょう。',
    personal: { pick: 'Flutter / React Native', why: '自分のお店の会員証・ポイントカード程度なら、BaaS と組み合わせて小さく作れます。' },
    public: { pick: 'Flutter / React Native + Stripe・RevenueCat', why: '決済・課金は専門サービスに任せ、アプリは 1 コードで両 OS に出すのが効率的です。' },
    accent: 'from-yellow-400 to-orange-500',
  },
  {
    id: 'health',
    kind: 'tool',
    ai: false,
    label: '健康・学習',
    icon: '🏃',
    examples: '筋トレ・ランニング記録、食事記録、睡眠・体重、単語帳、AI 家庭教師、習慣トラッカー',
    keys: ['HealthKit / Health Connect とのデータ連携', 'グラフ表示と記録の継続（通知・ウィジェット）', '健康・学習データのプライバシー'],
    caution: 'ヘルスケアデータの読み書きは各 OS ネイティブの API で、審査時に用途の説明が求められます。Flutter / React Native でもプラグイン経由で利用できます。',
    personal: { pick: 'SwiftUI（iPhone）/ Kotlin（Android）', why: '自分の端末のヘルスケアデータを使うなら、ネイティブが最も確実です。単語帳などはどの技術でも OK。' },
    public: { pick: 'Flutter / React Native + ヘルスケア連携プラグイン', why: '記録・グラフ中心の画面はクロス開発で十分。ヘルスケア連携部分だけネイティブ機能を使います。' },
    accent: 'from-lime-400 to-green-500',
  },
  {
    id: 'game',
    kind: 'game',
    ai: false,
    label: 'ゲーム',
    icon: '🎮',
    examples: 'クイズ、パズル、ノベル、カード、育成、アクション、オンライン対戦、3D RPG',
    keys: ['描画性能（2D / 3D）', '物理演算・音声・アニメーション', '課金・広告・ランキング'],
    caution: 'ゲームはアプリ開発とは別の世界。Kotlin / Swift / Flutter で作るより、ゲームエンジンを使うのが一般的です。',
    personal: { pick: 'Godot（GDScript）/ Unity（C#）', why: 'Godot は無料・軽量で 2D に強く、個人制作に人気。カードやパズル程度なら Flutter + Flame でも作れます。' },
    public: { pick: 'Unity（C#）', why: 'モバイルゲームで最も採用が多く、広告・課金 SDK、情報、求人がそろっています。高品質 3D なら Unreal Engine（C++）。' },
    accent: 'from-rose-500 to-red-500',
  },
  {
    id: 'finance',
    kind: 'tool',
    ai: false,
    label: 'お金・家計',
    icon: '💳',
    examples: '家計簿、資産管理、サブスク管理、割り勘、ポイント、投資の記録',
    keys: ['金額の正確な計算（小数・通貨）と端末内の暗号化', '銀行・カードの明細連携（API・規約）', 'グラフ・集計と予算の通知'],
    caution: 'お金の情報は機密データ。端末内は暗号化し、口座連携は公式 API と利用規約に従います。投資の売買の助言にあたる表現（「この株を買うべき」など）は避けましょう。',
    personal: { pick: 'Flutter / React Native', why: '入力とグラフが中心なので、慣れた方で素早く作れます。' },
    public: { pick: 'ネイティブ または Flutter + 独自 API', why: '生体認証・ウィジェット・セキュリティ審査を作り込むならネイティブが有利。口座連携はサーバー側で行います。' },
    accent: 'from-emerald-500 to-teal-400',
  },
  {
    id: 'travel',
    kind: 'tool',
    ai: false,
    label: '旅行・おでかけ',
    icon: '✈️',
    examples: '旅のしおり、行き先の地図、乗り換え、観光スポット、旅の記録',
    keys: ['地図・位置情報と経路の API', '電波がない場所でも見られるオフライン保存', '写真・予約情報の共有'],
    caution: '地図・経路 API は利用量で課金されることが多いので、呼び出し回数を抑えます。常時の位置取得は電池とプライバシーに配慮し、ストア審査で理由を説明します。',
    personal: { pick: 'Flutter / React Native', why: '地図プラグインがそろっていて、両 OS で同じ画面を作れます。' },
    public: { pick: 'Flutter / React Native + 独自 API', why: '予約・共有・おすすめはサーバー側で。ライブアクティビティ（iOS）はネイティブで足します。' },
    accent: 'from-sky-500 to-blue-400',
  },
  {
    id: 'food',
    kind: 'tool',
    ai: false,
    label: '料理・グルメ',
    icon: '🍽️',
    examples: 'レシピ、献立、食材の在庫、お店探し、テイクアウト注文、食事の記録',
    keys: ['写真・動画の表示と保存', '買い物リスト・在庫と期限の通知', 'お店の検索（地図・口コミ API）'],
    caution: 'お店の情報や口コミは提供元の API の規約に従って表示します。アレルギー情報は「参考」と明記し、確認を促しましょう。',
    personal: { pick: 'Flutter / React Native', why: 'リストと写真が中心の画面なので、どちらでも作りやすいです。' },
    public: { pick: 'Flutter / React Native + Firebase', why: 'レシピ投稿・注文・通知までなら Firebase でサーバーを書かずに運用できます。' },
    accent: 'from-orange-500 to-amber-400',
  },
  {
    id: 'entertainment',
    kind: 'tool',
    ai: false,
    label: '音楽・動画・エンタメ',
    icon: '🎬',
    examples: '音楽プレーヤー、動画視聴、ライブ配信、推し活、イベントのチケット、占い',
    keys: ['音声・動画の再生（バックグラウンド再生・ピクチャ・イン・ピクチャ）', '配信の帯域とキャッシュ', '権利（著作権・配信許諾）の管理'],
    caution: '音楽・動画は権利のあるものだけを配信します。バックグラウンド再生やロック画面の操作は OS ごとの設定が必要です。',
    personal: { pick: 'Flutter / React Native', why: '再生用のプラグインがそろっていて、一覧と再生画面を素早く作れます。' },
    public: { pick: 'ネイティブ（Swift / Kotlin）', why: 'AVFoundation / Media3 で再生・ダウンロード・PiP を細かく作り込めます。' },
    accent: 'from-fuchsia-500 to-pink-400',
  },
  {
    id: 'lifestyle',
    kind: 'tool',
    ai: false,
    label: '暮らし・住まい',
    icon: '🏠',
    examples: '家事、掃除の予定、ゴミの日、家計以外の生活の記録、インテリア、引っ越し、スマートホーム',
    keys: ['繰り返しの予定と通知', '家族との共有', '家電・スマートホームの連携'],
    caution: 'スマートホームは Matter / HomeKit / Google Home の API を使います。家族で共有するデータは招待と権限を設計しましょう。',
    personal: { pick: 'Flutter / React Native', why: '予定・リスト・通知が中心なので、慣れた方で作れます。' },
    public: { pick: 'ネイティブ または KMP', why: 'ウィジェット・Siri・スマートホーム連携など OS の機能を深く使うならネイティブが有利です。' },
    accent: 'from-lime-500 to-green-400',
  },
  {
    id: 'family',
    kind: 'tool',
    ai: false,
    label: '子育て・家族',
    icon: '👨‍👩‍👧',
    examples: '育児記録、成長の写真、家族の予定共有、子ども向け学習、見守り',
    keys: ['家族間の共有と権限', '写真の保存とプライバシー', '子ども向けの安全対策（年齢区分・広告の制限）'],
    caution: '子ども向けアプリは各ストアのキッズ向けポリシー（広告・データ収集の制限）が厳しく、保護者の同意が必要な場面があります。位置の見守りは本人と家族の同意を前提にします。',
    personal: { pick: 'Flutter / React Native + Firebase', why: '記録・写真・共有が中心なので、サーバーを書かずに作れます。' },
    public: { pick: 'Flutter / React Native + Firebase', why: '家族グループ・写真・通知の組み合わせを、両 OS 同時に出せます。' },
    accent: 'from-rose-400 to-orange-300',
  },
  {
    id: 'sports',
    kind: 'tool',
    ai: false,
    label: 'スポーツ',
    icon: '⚽',
    examples: '試合のスコア記録、チーム管理、練習メニュー、ランニング、観戦・速報',
    keys: ['試合中でもすぐ入力できる UI', '位置情報・ウォッチ・センサー', '速報のリアルタイム更新と通知'],
    caution: 'ランニングなどの位置の記録はバックグラウンドでの取得が必要で、OS ごとの設定と電池への配慮が必要です。試合データを外部から使うときは提供元の規約を確認します。',
    personal: { pick: 'Flutter / React Native', why: '記録と集計の画面が中心。ウォッチ連携が要るならネイティブも検討します。' },
    public: { pick: 'ネイティブ または Flutter + 独自 API', why: 'ウォッチ・ヘルスケア・ライブアクティビティを使うならネイティブが有利。速報はサーバーから配信します。' },
    accent: 'from-green-500 to-emerald-400',
  },
  {
    id: 'devtools',
    kind: 'tool',
    ai: false,
    label: '開発者ツール・AI 開発',
    icon: '🛠️',
    examples: 'API クライアント、ログビューア、CI の状況、プロンプト管理、AI エージェントの承認、MCP のテスト、バイブコーディング',
    keys: ['開発者向けの外部サービス（GitHub・CI・クラウド）との API 連携', 'トークン・API キーの安全な保存（Keychain / Keystore）', 'AI エージェント・MCP・ハーネスとの連携と承認'],
    caution: 'GitHub などのトークンは端末の安全な保存領域に置き、権限は最小にします。AI エージェントに操作させる機能は、実行前の確認と取り消しを必ず用意しましょう。',
    personal: { pick: 'Flutter / React Native', why: '一覧・詳細・通信が中心なので、Web 経験があれば React Native、なければ Flutter が素早く作れます。' },
    public: { pick: 'ネイティブ または Flutter + 独自 API', why: 'ウィジェット・ショートカット・Mac 版まで作り込むならネイティブ（SwiftUI は Mac にも出せる）が有利です。' },
    accent: 'from-slate-500 to-zinc-400',
  },
]

export interface PurposeInfo {
  id: Purpose
  label: string
  summary: string
  points: string[]
}

export const purposes: PurposeInfo[] = [
  {
    id: 'personal',
    label: '個人で使う（自分・家族用）',
    summary: '「自分が一番速く作れる言語」を最優先。ストア公開を前提にしなくてよい。',
    points: [
      'Android は APK を直接インストールでき、ストア登録なしで無料で使える',
      'iOS は無料の Apple ID でも実機に入れられるが 7 日ごとに再インストールが必要。継続利用は Apple Developer Program（年額）が必要',
      '自分の端末の OS だけに絞れるので、ネイティブ 1 本でも手間は増えない',
      'React / TypeScript の経験があれば Expo Go で実機確認しながら作れる',
    ],
  },
  {
    id: 'public',
    label: '多くの人に使ってもらう（ストア公開）',
    summary: '「両 OS 対応」「保守を続けられるか」「審査に通るか」を重視。',
    points: [
      '日本は iPhone のシェアが高く、Android と両方に出すのが基本。デュアルプラットフォームの効果が大きい',
      'App Store は年額の登録料と審査、Google Play は初回登録料に加え、新規の個人アカウントは公開前にテスターでのクローズドテストが求められる',
      'プライバシーポリシー、データの扱いの申告、問い合わせ窓口などが必要',
      '公開後も OS の毎年のアップデートへの対応が続く。少人数ならコード 1 本の方が続けやすい',
    ],
  },
]

export interface Answers {
  appType: AppType
  purpose: Purpose
  target: Target
  skill: Skill
  priority: Priority
  api: ApiNeed
  /** 具体的なアプリ案（任意） */
  idea?: string
  /** ⑥ 何で作るか（StateStack） */
  stack?: string
  /** ⑩ 設計パターン */
  pattern?: string
  /** ⑪ フォルダの分け方（Org） */
  org?: string
  /** ⑫ 開発の進め方（Process） */
  process?: string
}

/** 判定に使う大分類。アプリ案に個別の指定があればそちらを優先 */
export function kindOf(a: { appType?: AppType; idea?: string }): AppKind | undefined {
  const idea = findIdea(a.idea)
  if (idea?.kind) return idea.kind
  return appTypes.find((t) => t.id === a.appType)?.kind
}

/** AI（LLM・画像生成）を使う前提か */
export function usesAi(a: { appType?: AppType; idea?: string }): boolean {
  const idea = findIdea(a.idea)
  if (idea?.ai !== undefined) return idea.ai
  return appTypes.find((t) => t.id === a.appType)?.ai ?? false
}

/** おすすめ言語・フレームワークの種別。DB 候補の判定に使う */
export type Stack = 'swift' | 'kotlin' | 'native2' | 'kmp' | 'flutter' | 'rn' | 'unity' | 'godot' | 'web'

export interface Recommendation {
  stack: Stack
  pick: string
  reason: string
  notes: string[]
}

/** どの質問が判定に必要か（不要な質問はグレーアウトする） */
/** ⑥ 重視することは、両 OS に出すとき（ゲーム・自動化以外）だけ聞く */
export function needs(a: Partial<Answers>): { priority: boolean } {
  // ④ はジャンル（⑧）より前に聞くので、両 OS なら聞く（ゲーム・自動化と分かっていれば聞かない）
  const priority = a.target === 'both' && (!a.appType || (kindOf(a) !== 'game' && kindOf(a) !== 'rpa'))
  return { priority }
}

/** 対象 OS で使えない得意分野（④ で選べなくする） */
export function skillBlocked(target: Target | undefined, skill: Skill): string | null {
  if (target === 'android' && skill === 'swift') return 'Swift は iOS 専用のため、Android 向けには使えません'
  if (target === 'ios' && skill === 'kotlin') return 'Kotlin / Java（Jetpack Compose）は Android 専用のため、iOS 向けには使えません'
  if (target === 'both' && skill === 'swift') return 'Swift は iOS 専用のため、両 OS を 1 つのコードで作るときには使えません'
  if (target === 'both' && skill === 'kotlin') return 'Kotlin / Java は Android 向けの言語のため、両 OS を作るときの得意分野としては選べません'
  return null
}

export function recommend(a: Answers): Recommendation {
  const notes: string[] = []
  const typeInfo = appTypes.find((t) => t.id === a.appType)!
  const idea = findIdea(a.idea)
  if (idea) notes.push(`${idea.icon} ${idea.name}：${idea.hint}`)
  notes.push(typeInfo.caution)

  if (a.purpose === 'personal') {
    notes.push(
      a.target === 'android'
        ? 'Android なら APK を自分の端末に直接入れられ、ストア登録は不要です。'
        : 'iOS 実機で使い続けるには Apple Developer Program（年額）への登録が事実上必要です。',
    )
  } else {
    notes.push('ストア公開ではプライバシーポリシーと審査対応が必要です。公開後の OS アップデート追従も計画に入れましょう。')
  }

  // ---- ゲーム：OS や得意言語よりエンジンで決まる ----
  if (kindOf(a) === 'game') {
    if (a.purpose === 'personal' && a.skill === 'dart') {
      return { stack: 'flutter', pick: 'Flutter + Flame（2D ゲームエンジン）', reason: '得意な Dart / Flutter のまま、Flame でパズル・アクションなどの 2D ゲームが作れます。本格的な 3D や物理演算が要るなら Godot / Unity へ。', notes }
    }
    if (a.purpose === 'personal' && a.skill !== 'csharp') {
      return { stack: 'godot', pick: 'Godot（GDScript）', reason: '無料・軽量で 2D に強く、Python に似た GDScript で始めやすい。iOS / Android 両方に書き出せます。', notes }
    }
    return { stack: 'unity', pick: 'Unity（C#）', reason: 'モバイルゲームの定番エンジン。広告・課金 SDK と情報量が最も多く、iOS / Android を 1 つのプロジェクトで出せます。', notes }
  }

  // ---- RPA・自動化：OS 機能そのものなのでネイティブ ----
  if (kindOf(a) === 'rpa') {
    if (a.target === 'ios') {
      return { stack: 'swift', pick: 'Swift + App Intents（ショートカット連携）', reason: 'iOS では他アプリの操作や常駐はできないため、「ショートカット」から呼べるアクションを Swift で提供する形になります。', notes }
    }
    if (a.target === 'android') {
      return { stack: 'kotlin', pick: 'Kotlin（WorkManager / AccessibilityService）', reason: '定期実行や他アプリの操作など、Android が持つ自動化機能を直接使えるのはネイティブの Kotlin です。', notes }
    }
    return {
      stack: 'kmp', pick: 'Kotlin Multiplatform（OS の機能部分は Kotlin / Swift で個別に）',
      reason: '設定やルールの管理など共通のロジックは Kotlin で 1 本にし、自動化そのもの（Android の常駐・iOS のショートカット連携）は各 OS の書き方で作ります。',
      notes: [...notes, 'iOS 版は機能が大きく制限される前提で、Android を主軸に設計するのが現実的です。'],
    }
  }

  // ---- 単一 OS：その OS に一番近いもの（得意分野が使えるならそれを優先） ----
  if (a.target === 'ios' || a.target === 'android') {
    const ios = a.target === 'ios'
    const os = ios ? 'iOS' : 'Android'
    const purposeNote = a.purpose === 'personal' ? '自分の端末で使うなら' : `${os} だけの公開なら`
    if (a.skill === 'dart') {
      return {
        stack: 'flutter', pick: 'Dart + Flutter',
        reason: `${os} だけでも、得意な Flutter でそのまま作れます。あとからもう片方の OS に出すときも作り直しが不要です。`,
        notes: [...notes, `OS 固有の機能（${ios ? 'ウィジェット・Siri など' : 'ウィジェット・常駐処理など'}）を多く使うなら、その部分だけ ${ios ? 'Swift' : 'Kotlin'} で書く前提にしてください。`],
      }
    }
    if (a.skill === 'web') {
      return { stack: 'rn', pick: 'TypeScript + React Native（Expo）', reason: `React / TypeScript の経験をそのまま活かせます。${ios ? 'Expo なら Mac がなくても iPhone で動作確認できます。' : ''}あとから両 OS に広げるのも簡単です。`, notes }
    }
    return ios
      ? { stack: 'swift', pick: 'Swift + SwiftUI', reason: `${purposeNote}、Apple 公式の組み合わせが一番近道です。情報が最も多く、iOS の新機能にもすぐ対応できます。`, notes }
      : { stack: 'kotlin', pick: 'Kotlin + Jetpack Compose', reason: `${purposeNote}、Google 公式の組み合わせが一番近道です。後で iOS も出すなら Kotlin Multiplatform に広げられます。`, notes }
  }

  // ---- 両 OS：クロスプラットフォーム（得意分野 → 重視することの順で決める） ----
  const p = a.priority
  switch (a.skill) {
    case 'dart':
      return { stack: 'flutter', pick: 'Dart + Flutter', reason: '得意な Dart / Flutter をそのまま活かせ、1 コードで両 OS に出せます。経験がある分、設計や状態管理（Riverpod・Bloc）にも迷いません。', notes }
    case 'web':
      return { stack: 'rn', pick: 'TypeScript + React Native（Expo）', reason: 'React / TypeScript の経験をそのまま活かせます。OS の部品で画面を描くので、クロス開発の中でもネイティブに近い操作感です。', notes }
    case 'kotlin':
      return p === 'native'
        ? { stack: 'kmp', pick: 'Kotlin Multiplatform（UI はネイティブ）', reason: 'ロジックを Kotlin で共有しつつ、画面は SwiftUI / Compose で作るので操作感を損ないません。', notes }
        : { stack: 'kmp', pick: 'Kotlin Multiplatform + Compose Multiplatform', reason: 'Kotlin の知識のまま、UI まで含めて両 OS で共有できます。', notes }
    case 'swift':
      return p === 'native'
        ? { stack: 'native2', pick: 'Swift + Kotlin（ネイティブ 2 本立て）', reason: '得意な Swift で iOS を作り込み、Android は Kotlin で作ります。操作感は最も良い反面、2 本分の手間がかかります。', notes }
        : { stack: 'flutter', pick: 'Dart + Flutter', reason: '1 コードで両 OS に出せる最短ルート。Swift と書き方が近く（型・async / await）、移りやすい言語です。', notes }
    case 'rust':
      return { stack: 'flutter', pick: 'Dart + Flutter（中核ロジックは Rust / flutter_rust_bridge）', reason: 'UI は Flutter で両 OS 共通にし、性能が必要な処理は得意な Rust で書いて呼び出せます。', notes }
    case 'csharp':
      return { stack: 'flutter', pick: 'Dart + Flutter（または .NET MAUI）', reason: 'アプリなら情報量の多い Flutter が無難。社内に .NET 資産があるなら .NET MAUI も候補です。', notes }
  }
  // 特になし・Python・Go：重視することで決める
  if (p === 'native') {
    return kindOf(a) === 'assistant'
      ? { stack: 'kmp', pick: 'Kotlin Multiplatform（UI はネイティブ）', reason: 'AI 通信やデータ管理は共有し、Siri / ウィジェット / 通知まわりは各 OS のネイティブで作り込めます。', notes }
      : { stack: 'rn', pick: 'TypeScript + React Native（Expo）', reason: 'OS の部品で画面を描くので、クロス開発の中でもネイティブに近い操作感になります。Expo で環境構築も簡単です。', notes }
  }
  if (p === 'design') {
    return { stack: 'flutter', pick: 'Dart + Flutter', reason: '画面を自前で描くため、iOS と Android でデザインがきれいに揃います。', notes }
  }
  return { stack: 'flutter', pick: 'Dart + Flutter', reason: '1 コードで両 OS が完結し、学習資料も豊富。はじめて両 OS に出すなら最短です。', notes }
}
