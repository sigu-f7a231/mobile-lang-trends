export type Platform = 'android' | 'ios' | 'cross'
export type Status = '主流' | '成長中' | '保守・縮小' | '限定的'

export interface Language {
  id: string
  name: string
  platform: Platform
  ui: string
  status: Status
  /** このページでの総合評価 (0–100)。新規採用・求人・エコシステムの勢いを総合した編集上の目安 */
  score: number
  summary: string
  pros: string[]
  cons: string[]
  accent: string
  /** 説明だけ載せる言語（新規開発の候補・比較・おすすめには出さない） */
  legacy?: { role: string; meet: string; migrate: string }
}

export const platformLabel: Record<Platform, string> = {
  android: 'Android',
  ios: 'iOS',
  cross: 'クロスプラットフォーム',
}

export const languages: Language[] = [
  {
    id: 'kotlin',
    name: 'Kotlin',
    platform: 'android',
    ui: 'Jetpack Compose',
    status: '主流',
    score: 95,
    summary: 'Google が 2019 年に「Kotlin ファースト」を宣言。新規 Android 開発の標準言語。',
    pros: ['公式ドキュメント・サンプルが Kotlin 前提', 'Compose で宣言的 UI', 'Coroutines / Flow で非同期が簡潔'],
    cons: ['ビルド時間が長くなりがち', 'Java 資産との混在プロジェクトも多い'],
    accent: 'from-violet-500 to-fuchsia-500',
  },
  {
    id: 'java',
    name: 'Java',
    platform: 'android',
    ui: 'XML View',
    status: '保守・縮小',
    score: 30,
    summary: '既存アプリの保守では現役だが、新規開発で選ぶ理由はほぼない。',
    pros: ['既存コード・人材が豊富', 'Kotlin と相互運用できる'],
    cons: ['Compose など新機能は Kotlin 前提', '記述量が多い'],
    accent: 'from-orange-500 to-red-500',
    legacy: {
      role: 'Android 初期（2008〜）の公式言語。2019 年に Google が Kotlin ファーストを宣言し、新規開発の主役は Kotlin に移った',
      meet: '古い Android アプリの保守、Android SDK の古いドキュメント・サンプル、サーバー側（Spring など）',
      migrate: 'Kotlin と同じプロジェクトに共存できるので、新しい画面から Kotlin + Compose で書き、少しずつ置き換える',
    },
  },
  {
    id: 'swift',
    name: 'Swift',
    platform: 'ios',
    ui: 'SwiftUI / UIKit',
    status: '主流',
    score: 95,
    summary: 'Apple 公式の主要言語。新規 iOS 開発は Swift + SwiftUI が基本。',
    pros: ['SwiftUI で宣言的 UI', 'async/await・Swift Concurrency', 'Apple 新機能に最速で対応'],
    cons: ['複雑な画面では UIKit 併用が必要な場面も', '開発に Mac + Xcode が必須'],
    accent: 'from-orange-400 to-amber-400',
  },
  {
    id: 'objc',
    name: 'Objective-C',
    platform: 'ios',
    ui: 'UIKit',
    status: '保守・縮小',
    score: 15,
    summary: '古いコードベースや一部ライブラリに残るのみ。',
    pros: ['古い SDK・ライブラリとの互換性'],
    cons: ['新規採用はほぼゼロ', '学習コストに対して求人が少ない'],
    accent: 'from-slate-400 to-slate-600',
    legacy: {
      role: 'iOS 初期（2008〜）の公式言語。2014 年に Swift が登場し、新規開発の主役は Swift に移った',
      meet: '古い iOS アプリの保守、古いライブラリ・SDK の内部、Apple の古いドキュメント',
      migrate: 'Swift と同じプロジェクトに共存できる（ブリッジングヘッダー）。新しい画面から Swift + SwiftUI で書き、少しずつ置き換える',
    },
  },
  {
    id: 'dart',
    name: 'Dart',
    platform: 'cross',
    ui: 'Flutter',
    status: '主流',
    score: 85,
    summary: 'Flutter で 1 つのコードから iOS / Android を作る。クロス開発の最有力候補。',
    pros: ['独自描画で見た目が OS 間で揃う', 'ホットリロードで開発が速い', 'Web・デスクトップにも展開可'],
    cons: ['Dart 自体は Flutter 以外で使い道が少ない', 'OS ネイティブの見た目に寄せるには工夫が必要'],
    accent: 'from-sky-400 to-cyan-400',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    platform: 'cross',
    ui: 'React Native (Expo)',
    status: '主流',
    score: 82,
    summary: 'Web の React の知識をそのままモバイルへ。Expo の普及で始めやすくなった。',
    pros: ['Web エンジニアがすぐ参加できる', 'npm エコシステムを利用可', '新アーキテクチャで性能改善'],
    cons: ['ネイティブ機能はブリッジ／モジュール次第', 'ライブラリの品質にばらつき'],
    accent: 'from-blue-500 to-indigo-500',
  },
  {
    id: 'kmp',
    name: 'Kotlin Multiplatform',
    platform: 'cross',
    ui: 'Compose Multiplatform / SwiftUI',
    status: '成長中',
    score: 70,
    summary: 'ロジックを Kotlin で共有し、UI はネイティブにも共通化にもできる。注目度が急上昇。',
    pros: ['Android の Kotlin 資産を iOS と共有', 'UI はネイティブのまま選べる', 'Google も公式に支援'],
    cons: ['事例・ライブラリはまだ発展途上', 'iOS 側のビルド・デバッグに慣れが必要'],
    accent: 'from-purple-500 to-pink-500',
  },
  {
    id: 'rust',
    name: 'Rust',
    platform: 'cross',
    ui: 'Tauri 2 / Dioxus（共通ロジックは UniFFI・flutter_rust_bridge）',
    status: '成長中',
    score: 45,
    summary: 'アプリ全体を Rust で書く Tauri 2 / Dioxus に加え、「中核ロジックだけ Rust で書いて iOS・Android・Flutter から呼ぶ」使い方が広がっている。',
    pros: ['暗号・同期・画像処理など重い処理を 1 つの Rust コードで両 OS に共有', 'UniFFI で Swift / Kotlin、flutter_rust_bridge で Flutter から呼べる', '性能とメモリ安全性が最高クラス'],
    cons: ['UI まで Rust で書く方法（Tauri 2 / Dioxus）はモバイルではまだ新しい', '学習コストが高い'],
    accent: 'from-orange-600 to-amber-700',
  },
  {
    id: 'csharp',
    name: 'C#',
    platform: 'cross',
    ui: '.NET MAUI',
    status: '限定的',
    score: 35,
    summary: '.NET 資産を持つ企業向け。一般的なモバイル開発での採用は少数派。',
    pros: ['既存 .NET チームが参入しやすい'],
    cons: ['コミュニティ・事例が少ない', 'モバイル専業の求人は限られる'],
    accent: 'from-emerald-500 to-teal-500',
  },
]

export interface Milestone {
  year: number
  month: number
  title: string
  /** 開発者にとって何が変わったか */
  note: string
  platform: Platform
}

/** 時代の区切り（年表の見出し） */
export const eras: { from: number; to: number; title: string; desc: string }[] = [
  { from: 2008, to: 2013, title: 'はじまり', desc: 'iOS は Objective-C、Android は Java。2 つの OS を別々の言語で作るのが当たり前だった時代。' },
  { from: 2014, to: 2018, title: '新しい言語へ', desc: 'Swift と Kotlin が登場し、両 OS の公式言語が入れ替わる。React Native・Flutter など 1 つのコードで両 OS に出す道も開ける。' },
  { from: 2019, to: 2022, title: '宣言的 UI への切り替え', desc: 'SwiftUI と Jetpack Compose が登場。画面を「状態から描く」書き方が標準になり、状態管理の考え方が大きく変わる。' },
  { from: 2023, to: 2026, title: 'マルチプラットフォームと AI', desc: 'Kotlin Multiplatform が安定し、Compose・Swift もほかの OS へ広がる。OS や開発ツールに AI が組み込まれ、配布のルールも厳しくなる。' },
]

export const milestones: Milestone[] = [
  { year: 2008, month: 7, platform: 'ios', title: 'App Store 開設・iPhone SDK 公開', note: 'iPhone アプリを Objective-C で作って配布できるようになる' },
  { year: 2008, month: 9, platform: 'android', title: 'Android 1.0 リリース', note: 'アプリは Java で開発。Android Market（現 Google Play）も始まる' },
  { year: 2011, month: 7, platform: 'android', title: 'JetBrains が Kotlin を発表', note: 'Java と一緒に使える、より簡潔な JVM 言語として登場' },
  { year: 2011, month: 10, platform: 'cross', title: 'Google が Dart を発表', note: 'もとは Web 用の言語。のちに Flutter の言語になる' },
  { year: 2013, month: 11, platform: 'cross', title: 'Dart 1.0', note: '最初の安定版' },
  { year: 2014, month: 6, platform: 'ios', title: 'Apple が Swift を発表', note: 'Objective-C に代わる iOS の新しい言語。同年 9 月に 1.0' },
  { year: 2014, month: 12, platform: 'android', title: 'Android Studio 1.0', note: 'Eclipse に代わる公式の開発ツールになる' },
  { year: 2015, month: 3, platform: 'cross', title: 'React Native 公開', note: 'React（JavaScript）でネイティブ部品を動かす。同年 9 月に Android 版' },
  { year: 2015, month: 12, platform: 'ios', title: 'Swift がオープンソースに', note: 'Linux でも使えるようになり、サーバー用途にも広がる' },
  { year: 2016, month: 2, platform: 'android', title: 'Kotlin 1.0', note: '最初の安定版。Android で使い始める開発者が増える' },
  { year: 2016, month: 2, platform: 'cross', title: 'Microsoft が Xamarin を買収', note: 'C# のクロス開発ツールが Visual Studio に無料で付属する（のちに .NET MAUI へ）' },
  { year: 2017, month: 5, platform: 'android', title: 'Kotlin が Android の公式言語に', note: 'Google I/O で発表。Java と並ぶ公式サポート' },
  { year: 2017, month: 5, platform: 'cross', title: 'Flutter の最初の公開版（アルファ）', note: 'Dart で両 OS の画面を自前で描く方式' },
  { year: 2018, month: 5, platform: 'android', title: 'Android Jetpack 発表', note: 'ViewModel・Room・Navigation などの公式ライブラリ群がまとまる' },
  { year: 2018, month: 8, platform: 'cross', title: 'Dart 2', note: '型が厳密になり、Flutter 向けの言語として作り直される' },
  { year: 2018, month: 12, platform: 'cross', title: 'Flutter 1.0', note: '最初の安定版。クロス開発の有力候補になる' },
  { year: 2019, month: 3, platform: 'ios', title: 'Swift 5（ABI 安定）', note: 'Swift の実行部分が OS に入り、アプリが小さくなる' },
  { year: 2019, month: 5, platform: 'android', title: '「Kotlin ファースト」宣言・Jetpack Compose 発表', note: '新しい API や資料は Kotlin が前提に' },
  { year: 2019, month: 6, platform: 'ios', title: 'SwiftUI 発表', note: '宣言的 UI の始まり。同年 9 月の iOS 13 から使える' },
  { year: 2020, month: 8, platform: 'cross', title: 'Kotlin Multiplatform Mobile（アルファ）', note: 'ロジックを Kotlin で共有し、画面は各 OS で作る方式' },
  { year: 2021, month: 3, platform: 'cross', title: 'Flutter 2', note: 'null 安全に対応し、Web 版も安定版に' },
  { year: 2021, month: 7, platform: 'android', title: 'Jetpack Compose 1.0', note: 'Android の宣言的 UI が安定版に' },
  { year: 2021, month: 9, platform: 'ios', title: 'Swift 5.5（async / await）', note: '非同期処理の書き方が大きく変わる' },
  { year: 2022, month: 5, platform: 'cross', title: 'Flutter 3', note: 'Windows・macOS・Linux を含む 6 つのプラットフォームに対応' },
  { year: 2022, month: 9, platform: 'ios', title: 'iOS 16（NavigationStack）', note: 'SwiftUI の画面遷移が作り直される' },
  { year: 2023, month: 5, platform: 'cross', title: 'Dart 3', note: '完全な null 安全が必須に。レコード・パターンマッチを追加' },
  { year: 2023, month: 6, platform: 'ios', title: 'SwiftData・@Observable 登場', note: 'データ保存と状態管理が SwiftUI 向けに作り直される（iOS 17）' },
  { year: 2023, month: 11, platform: 'cross', title: 'Kotlin Multiplatform 安定版', note: '本番で使える段階に' },
  { year: 2024, month: 5, platform: 'android', title: 'Kotlin 2.0（K2 コンパイラ）・Google が KMP を公式サポート', note: 'コンパイルが速くなり、Android 公式でもロジック共有を推奨' },
  { year: 2024, month: 6, platform: 'ios', title: 'Apple Intelligence 発表', note: 'OS に生成 AI が組み込まれ、アプリからも連携できるように' },
  { year: 2024, month: 9, platform: 'ios', title: 'Swift 6', note: 'データ競合をコンパイル時に防ぐ「厳密な並行処理」モード' },
  { year: 2024, month: 10, platform: 'cross', title: 'React Native 0.76：新アーキテクチャが標準に', note: 'ネイティブとのやり取りが速く、同期的に' },
  { year: 2025, month: 5, platform: 'cross', title: 'Compose Multiplatform for iOS 安定版', note: 'Kotlin の Compose で iOS の画面も作れるように' },
  { year: 2025, month: 6, platform: 'ios', title: 'Liquid Glass・OS 名が年号に（iOS 26）', note: '新しいデザインと、端末内で動く LLM を使える Foundation Models フレームワーク' },
  { year: 2025, month: 6, platform: 'android', title: 'Android 16', note: '大画面でのアプリの向き・サイズ固定が効かなくなる方向へ' },
  { year: 2025, month: 8, platform: 'android', title: 'Google が Android デベロッパー認証を発表', note: 'ストア外で配るアプリも、開発者の本人確認が必要になる方針' },
  { year: 2025, month: 10, platform: 'cross', title: 'React Native 0.82：新アーキテクチャのみに', note: '古い仕組み（ブリッジ）が使えなくなる' },
  { year: 2026, month: 3, platform: 'ios', title: 'Swift 6.3：Swift SDK for Android 正式版', note: 'Swift で Android 向けのコードも書けるように' },
  { year: 2026, month: 3, platform: 'android', title: 'デベロッパー認証が全開発者に展開', note: 'Play Console と新しい Android Developer Console で登録が始まる' },
  { year: 2026, month: 5, platform: 'android', title: 'Google I/O 2026：Compose 優先・AI エージェント', note: '新しい API は Compose が前提に。Android Studio の AI 支援も強化' },
  { year: 2026, month: 6, platform: 'android', title: 'Kotlin 2.4・Android 17', note: 'Kotlin はコンテキストパラメーターが安定版に。Android 17 はアプリのメモリ上限などを導入' },
  { year: 2026, month: 6, platform: 'ios', title: 'WWDC26：iOS 27・Xcode 27', note: 'SwiftUI に並べ替えできるコンテナなどを追加。Xcode にコーディング支援 AI 向けの機能' },
  { year: 2026, month: 9, platform: 'ios', title: 'Xcode 27 正式版・Swift 6.4', note: 'Swift Build が Swift Package Manager の標準に' },
  { year: 2026, month: 9, platform: 'android', title: 'デベロッパー認証の適用開始（一部の国）', note: 'ブラジル・インドネシア・シンガポール・タイから。世界全体は 2027 年の予定' },
]

// ---------- デュアルプラットフォーム（クロス）開発 ----------

/** 1〜5 の 5 段階評価 */
export type Rating = 1 | 2 | 3 | 4 | 5

export interface Framework {
  name: string
  language: string
  by: string
  rendering: string
  /** 両 OS でコードを共有できる範囲 */
  sharing: string
  ratings: {
    performance: Rating
    nativeFeel: Rating
    devSpeed: Rating
    ecosystem: Rating
    hiring: Rating
  }
  bestFor: string
  adopters: string
  accent: string
  /** 「ステップで決める」⑥ の選択肢（StateStack の id）。ないものはステップでは扱わない */
  step?: 'flutter' | 'rn' | 'kmp' | 'unity' | 'godot'
}

export const ratingLabel: Record<keyof Framework['ratings'], string> = {
  performance: '性能',
  nativeFeel: 'ネイティブらしさ',
  devSpeed: '開発スピード',
  ecosystem: 'ライブラリ・情報量',
  hiring: '人材の集めやすさ',
}

export const frameworks: Framework[] = [
  {
    name: 'Flutter',
    language: 'Dart',
    by: 'Google',
    rendering: '独自エンジンで全画面を描画（Impeller）',
    sharing: 'UI もロジックもほぼ 100% 共有',
    ratings: { performance: 4, nativeFeel: 3, devSpeed: 5, ecosystem: 4, hiring: 4 },
    bestFor: 'ゼロから両 OS を素早く作りたい / デザインを OS 間で完全に揃えたい',
    adopters: 'Google Pay、BMW など',
    accent: 'from-sky-400 to-cyan-400',
    step: 'flutter',
  },
  {
    name: 'React Native',
    language: 'TypeScript',
    by: 'Meta',
    rendering: 'OS のネイティブ UI 部品を JS から操作',
    sharing: 'UI もロジックも大部分を共有（Web とも一部共有可）',
    ratings: { performance: 4, nativeFeel: 4, devSpeed: 5, ecosystem: 5, hiring: 5 },
    bestFor: 'Web（React）チームがアプリも作る / Web とコードを寄せたい',
    adopters: 'Meta、Microsoft、Shopify など',
    accent: 'from-blue-500 to-indigo-500',
    step: 'rn',
  },
  {
    name: 'Kotlin Multiplatform',
    language: 'Kotlin',
    by: 'JetBrains（Google 支援）',
    rendering: 'ロジックだけ共有し UI はネイティブ、または Compose Multiplatform で UI も共有',
    sharing: 'ロジックは共有、UI は選択制',
    ratings: { performance: 5, nativeFeel: 5, devSpeed: 3, ecosystem: 3, hiring: 3 },
    bestFor: '既存の Android（Kotlin）資産を iOS に広げたい / 体験はネイティブのまま保ちたい',
    adopters: 'Netflix、Cash App、McDonald\'s など',
    accent: 'from-sky-500 to-indigo-400',
    step: 'kmp',
  },
  {
    name: 'Unity',
    language: 'C#',
    by: 'Unity Technologies',
    rendering: '独自のゲームエンジンで全画面を描画',
    sharing: 'ゲームのコード・素材をほぼ 100% 共有（PC・ゲーム機にも展開可）',
    ratings: { performance: 4, nativeFeel: 2, devSpeed: 4, ecosystem: 5, hiring: 4 },
    bestFor: '3D・2D ゲーム、AR / VR、リッチな演出のアプリ',
    adopters: 'ポケモン GO、原神 など多数のモバイルゲーム',
    accent: 'from-slate-300 to-slate-500',
    step: 'unity',
  },
  {
    name: 'Godot',
    language: 'GDScript / C#',
    by: 'Godot Foundation（オープンソース）',
    rendering: '独自のゲームエンジンで全画面を描画',
    sharing: 'ゲームのコード・素材をほぼ 100% 共有',
    ratings: { performance: 3, nativeFeel: 2, devSpeed: 4, ecosystem: 3, hiring: 2 },
    bestFor: '2D ゲーム・小〜中規模の 3D ゲーム。無料・軽量で個人開発向け',
    adopters: 'インディーゲームが中心',
    accent: 'from-sky-300 to-blue-500',
    step: 'godot',
  },
  {
    name: '.NET MAUI',
    language: 'C#',
    by: 'Microsoft',
    rendering: 'ネイティブ UI 部品にマッピング',
    sharing: 'UI もロジックも共有',
    ratings: { performance: 3, nativeFeel: 3, devSpeed: 3, ecosystem: 2, hiring: 2 },
    bestFor: '社内に .NET 資産・C# エンジニアがいる業務アプリ',
    adopters: '主に企業の業務アプリ',
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    name: 'Ionic / Capacitor',
    language: 'TypeScript',
    by: 'Ionic',
    rendering: 'WebView 内で Web アプリを動かす',
    sharing: 'Web サイトとほぼ全共有',
    ratings: { performance: 2, nativeFeel: 2, devSpeed: 4, ecosystem: 3, hiring: 4 },
    bestFor: '既存の Web アプリを手早くアプリ化したい / 社内ツール',
    adopters: '業務アプリ・社内アプリが中心',
    accent: 'from-indigo-400 to-blue-300',
  },
]

export interface Approach {
  title: string
  stack: string
  cost: string
  points: { good: boolean; text: string }[]
}

export const approaches: Approach[] = [
  {
    title: 'ネイティブ 2 本立て',
    stack: 'Swift（iOS） + Kotlin（Android）',
    cost: '開発・保守コスト：約 2 倍',
    points: [
      { good: true, text: '性能・操作感・OS 新機能への対応が最も良い' },
      { good: true, text: 'カメラ・AR・ウィジェットなど OS 固有機能が自由に使える' },
      { good: false, text: '同じ機能を 2 回作る必要があり、チームも 2 つ必要' },
      { good: false, text: '両 OS の機能・リリースがずれやすい' },
    ],
  },
  {
    title: 'デュアルプラットフォーム',
    stack: 'Flutter / React Native / KMP など',
    cost: '開発・保守コスト：約 1.2〜1.5 倍（ネイティブ 1 本比）',
    points: [
      { good: true, text: '1 チーム・1 コードで iOS と Android を同時リリース' },
      { good: true, text: 'スタートアップや中小規模のアプリでは主流の選択' },
      { good: false, text: 'OS 固有機能はネイティブコードの追加が必要な場合がある' },
      { good: false, text: 'フレームワーク自体の更新に追従する手間がある' },
    ],
  },
]

/** デュアルプラットフォームの勢力図（Stack Overflow 開発者調査 2024・全回答者の利用率 %） */
export const dualShare: { name: string; pct: number; section: string; step?: string }[] = [
  { name: 'Flutter', pct: 9.4, section: 'フレームワーク', step: 'flutter' },
  { name: 'React Native', pct: 8.4, section: 'フレームワーク', step: 'rn' },
  { name: 'Unity', pct: 5.9, section: 'ツール', step: 'unity' },
  { name: 'Godot', pct: 4.4, section: 'ツール', step: 'godot' },
  { name: '.NET MAUI', pct: 3.1, section: 'フレームワーク' },
  { name: 'Xamarin（終了）', pct: 2.9, section: 'フレームワーク' },
  { name: 'Ionic', pct: 2.5, section: 'フレームワーク' },
  { name: 'Capacitor', pct: 1.8, section: 'フレームワーク' },
]
