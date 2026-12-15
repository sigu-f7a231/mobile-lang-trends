// 言語 → UI フレームワーク → 開発環境、Apple 端末（iPhone / iPad / Mac）、OS ごとに入れられる機能

import type { AppType, Target } from './appTypes'
import type { Feature } from './ideaFilter'
import type { StateStack } from './stateMgmt'

export type Lang = 'swift' | 'kotlin' | 'java' | 'dart' | 'ts' | 'csharp' | 'gdscript'
export type UiId = 'swiftui' | 'uikit' | 'compose' | 'views' | 'kmp' | 'flutter' | 'rn' | 'unity' | 'godot'
export type AppleDevice = 'iphone' | 'ipad' | 'mac'
/** ◎ そのまま使える / ○ プラグイン・設定で使える / △ ネイティブコードを書けば使える */
export type Support = '◎' | '○' | '△'

export const langInfo: Record<Lang, { label: string; desc: string }> = {
  swift: { label: 'Swift', desc: 'Apple 公式。iPhone・iPad・Mac のアプリ' },
  kotlin: { label: 'Kotlin', desc: 'Android 公式。KMP なら iOS ともロジックを共有' },
  java: { label: 'Java', desc: 'Android の従来の言語。既存アプリの保守で多い' },
  dart: { label: 'Dart', desc: 'Flutter の言語。1 つのコードで両 OS' },
  ts: { label: 'TypeScript', desc: 'React Native の言語。Web（React）の知識が活きる' },
  csharp: { label: 'C#', desc: 'Unity（ゲーム）や Godot の C# 版' },
  gdscript: { label: 'GDScript', desc: 'Godot 専用の Python 風の言語' },
}

export interface UiInfo {
  id: UiId
  langs: Lang[]
  /** 判定・ファイル構成・状態管理に使う土台 */
  stack: StateStack
  name: string
  desc: string
  /** 対応する対象 OS */
  targets: Target[]
  /** Mac 向けにも出せるか */
  mac: { lv: Support | '✕'; how: string }
  /** 開発環境の選択肢（1 つなら聞かない） */
  envs: { id: string; name: string; desc: string }[]
}

export const uiInfos: UiInfo[] = [
  {
    id: 'swiftui', langs: ['swift'], stack: 'swiftui', name: 'SwiftUI', desc: '宣言的 UI。新規アプリの主流で、iPhone・iPad・Mac を 1 つのコードで作れる',
    targets: ['ios'], mac: { lv: '◎', how: 'マルチプラットフォームのターゲットでそのまま Mac アプリになる' },
    envs: [
      { id: 'xcode', name: 'Xcode プロジェクト', desc: '普通の開発。ストア公開・テスト・拡張機能まで全部できる' },
      { id: 'playgrounds', name: 'Swift Playgrounds（App Playground）', desc: 'iPad / Mac で手軽に作る。.swiftpm パッケージで、そのまま App Store にも出せる。拡張機能などは不可' },
    ],
  },
  {
    id: 'uikit', langs: ['swift'], stack: 'swiftui', name: 'UIKit', desc: '従来の命令的 UI。既存アプリや細かい制御が必要な画面で今も多い',
    targets: ['ios'], mac: { lv: '○', how: 'Mac Catalyst で Mac 版を作れる' },
    envs: [{ id: 'xcode', name: 'Xcode プロジェクト', desc: 'Storyboard かコードで画面を作る' }],
  },
  {
    id: 'compose', langs: ['kotlin'], stack: 'compose', name: 'Jetpack Compose', desc: '宣言的 UI。Android の新規アプリの主流',
    targets: ['android'], mac: { lv: '✕', how: 'Android 専用' },
    envs: [{ id: 'android-studio', name: 'Android Studio', desc: '公式の開発環境' }],
  },
  {
    id: 'views', langs: ['kotlin', 'java'], stack: 'compose', name: 'XML ビュー（View システム）', desc: '従来の XML レイアウト。既存アプリの保守で多い。Android 17 から新しい API は Compose 向けだけになり、こちらは保守のみ',
    targets: ['android'], mac: { lv: '✕', how: 'Android 専用' },
    envs: [{ id: 'android-studio', name: 'Android Studio', desc: '公式の開発環境' }],
  },
  {
    id: 'kmp', langs: ['kotlin'], stack: 'kmp', name: 'Kotlin Multiplatform（Compose Multiplatform）', desc: 'ロジックを共有し、UI も Compose で共有するかネイティブにするか選べる',
    targets: ['android', 'both'], mac: { lv: '○', how: 'Compose Multiplatform のデスクトップ版で Mac 向けにも出せる' },
    envs: [{ id: 'android-studio', name: 'Android Studio（＋ Xcode）', desc: 'iOS 側のビルドには Mac と Xcode が必要' }],
  },
  {
    id: 'flutter', langs: ['dart'], stack: 'flutter', name: 'Flutter', desc: '独自描画で両 OS の見た目を完全に揃えられる',
    targets: ['android', 'ios', 'both'], mac: { lv: '○', how: 'macOS デスクトップ版を正式サポート' },
    envs: [
      { id: 'ide', name: 'VS Code / Android Studio', desc: '普通の開発。ホットリロードで確認' },
      { id: 'dartpad', name: 'DartPad / FlutLab（ブラウザで試作）', desc: 'インストールなしで画面を試せる。本格的な開発は IDE へ移る' },
    ],
  },
  {
    id: 'rn', langs: ['ts'], stack: 'rn', name: 'React Native（Expo）', desc: 'OS の部品で描画。Web（React）の知識が活きる',
    targets: ['android', 'ios', 'both'], mac: { lv: '△', how: 'react-native-macos（Microsoft）で作れるが、Expo では非対応' },
    envs: [
      { id: 'expo', name: 'Expo（ローカル開発）', desc: '普通の開発。Expo Go や開発ビルドで実機確認' },
      { id: 'snack', name: 'Expo Snack（ブラウザで試作）', desc: 'ブラウザでコードを書き、QR コードで実機確認' },
    ],
  },
  {
    id: 'unity', langs: ['csharp'], stack: 'unity', name: 'Unity', desc: 'ゲームエンジン。3D・2D ゲームや AR',
    targets: ['android', 'ios', 'both'], mac: { lv: '◎', how: 'Mac 向けビルドを標準サポート' },
    envs: [{ id: 'unity', name: 'Unity Editor', desc: 'シーンとスクリプトで作る' }],
  },
  {
    id: 'godot', langs: ['gdscript', 'csharp'], stack: 'godot', name: 'Godot', desc: '無料・軽量のゲームエンジン。2D が得意',
    targets: ['android', 'ios', 'both'], mac: { lv: '◎', how: 'Mac 向けエクスポートを標準サポート' },
    envs: [{ id: 'godot', name: 'Godot エディター', desc: 'シーンとスクリプトで作る' }],
  },
]
export const uiOf = (id: string | undefined) => uiInfos.find((u) => u.id === id)

/** 対象 OS で選べる UI */
export const uisFor = (t: Target, lang?: Lang) => uiInfos.filter((u) => u.targets.includes(t) && (!lang || u.langs.includes(lang)))
/** 対象 OS で選べる言語 */
export const langsFor = (t: Target) => (Object.keys(langInfo) as Lang[]).filter((l) => uisFor(t, l).length)

/** おすすめの UI（OS・重視すること・目的から） */
export function recommendUi(t: Target, priority: string | undefined): UiId {
  if (t === 'ios') return 'swiftui'
  if (t === 'android') return 'compose'
  return priority === 'native' ? 'kmp' : 'flutter'
}

export const appleDeviceInfo: Record<AppleDevice, string> = { iphone: 'iPhone', ipad: 'iPad', mac: 'Mac' }

// ---------------- OS ごとに入れられる機能 ----------------

export interface OsFeature {
  id: string
  icon: string
  name: string
  desc: string
  /** fw は UI（ライブラリー・エンジン）ならではの機能 */
  os: 'ios' | 'android' | 'fw'
  /** fw のとき、使える UI */
  ui?: UiId[]
  /** アプリ案の絞り込みに使う共通の機能 */
  feat?: Feature
  /** 相性の良いジャンル */
  types: AppType[]
  /** UI ごとの対応（書いていない UI は、その OS 用なら ◎、両 OS 向けは ○） */
  support?: Partial<Record<UiId, Support>>
  /** Mac でも使えるか（iOS の機能のみ） */
  mac?: boolean
}

const cross = (u: Partial<Record<UiId, Support>> = {}) => ({ flutter: '○', rn: '○', kmp: '△', unity: '△', godot: '△', ...u }) as Partial<Record<UiId, Support>>

export const osFeatures: OsFeature[] = [
  // ---- iOS / Apple ----
  { id: 'metal', icon: '🔺', name: 'Metal 4（高速な 3D・GPU 描画）', desc: 'GPU を直接使う描画・計算。ゲーム・画像処理・端末内 AI の計算', os: 'ios', types: ['game', 'creative'], mac: true, support: cross({ unity: '◎', godot: '◎', flutter: '△', rn: '△' }) },
  { id: 'spritekit', icon: '👾', name: 'SpriteKit（2D ゲーム）', desc: 'Apple 純正の 2D ゲームフレームワーク。3D は RealityKit を使う（SceneKit は 2025 年から保守のみ）', os: 'ios', types: ['game'], mac: true, support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'realitykit', icon: '🧊', name: 'RealityKit（3D・空間）', desc: 'Apple がすすめる 3D エンジン。3D 表示・物理・アニメーション。AR や Vision Pro とも共通で、SceneKit の後継', os: 'ios', types: ['game', 'creative', 'commerce', 'entertainment', 'lifestyle'], mac: true, support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'gamecenter', icon: '🏆', name: 'Game Center', desc: 'ランキング・実績・マルチプレイ', os: 'ios', types: ['game'], mac: true, support: cross({ unity: '◎', godot: '○' }) },
  { id: 'arkit', icon: '🕶️', name: 'ARKit + RealityKit（AR）', desc: 'カメラ映像に 3D を重ねる・平面や部屋を認識。表示は RealityKit（RealityView）で作る', os: 'ios', feat: 'C', types: ['creative', 'game', 'commerce'], support: cross({ unity: '◎', godot: '○' }) },
  { id: 'avfoundation', icon: '📷', name: 'カメラ制御（AVFoundation）', desc: '撮影・動画・QR 読み取りを細かく制御', os: 'ios', feat: 'C', types: ['creative', 'tool', 'social'], mac: true, support: cross({ unity: '○', godot: '○' }) },
  { id: 'vision', icon: '👁️', name: 'Vision（画像認識・文字認識）', desc: '端末内で顔・文字・物体・書類（表や段落）を認識', os: 'ios', feat: 'A', types: ['tool', 'creative', 'business'], mac: true },
  { id: 'foundationmodels', icon: '🧠', name: 'Foundation Models（Apple Intelligence）', desc: '端末内の LLM で要約・文章生成・決まった形での出力・ツール呼び出し。iOS 27 から画像の入力や、クラウドのモデルも同じ書き方で使える（対応機種のみ）', os: 'ios', feat: 'A', types: ['assistant', 'ai', 'tool', 'creative'], mac: true, support: cross({ flutter: '△', rn: '△' }) },
  { id: 'coreml', icon: '🧪', name: 'Core ML / Core AI（自作の AI モデル）', desc: '自分で用意・変換した AI モデルを端末で動かす（Core AI は iOS 27 から）', os: 'ios', feat: 'A', types: ['ai', 'creative', 'tool'], mac: true },
  { id: 'speech', icon: '🎙️', name: '文字起こし・翻訳（SpeechAnalyzer・Translation）', desc: '端末内で声を文字にする・文章を翻訳する', os: 'ios', types: ['assistant', 'travel', 'media', 'business'], mac: true },
  { id: 'corelocation', icon: '📍', name: '位置情報・地図（Core Location・MapKit）', desc: '現在地・道のり・地図の表示。場所に着いたときの通知', os: 'ios', feat: 'G', types: ['travel', 'sports', 'food', 'lifestyle'], mac: true, support: cross({ unity: '○' }) },
  { id: 'apns', icon: '🔔', name: '通知（ローカル通知・プッシュ通知）', desc: '決めた時間の通知と、サーバーから送るプッシュ通知（APNs）', os: 'ios', feat: 'N', types: ['assistant', 'social', 'commerce', 'tool'], mac: true, support: cross({ unity: '○', godot: '○' }) },
  { id: 'healthkit', icon: '❤️', name: 'HealthKit', desc: '歩数・心拍・睡眠などヘルスケアのデータ', os: 'ios', types: ['health'] },
  { id: 'widgetkit', icon: '🧩', name: 'ウィジェット（WidgetKit）', desc: 'ホーム画面・ロック画面・コントロールセンター・StandBy に情報を表示。ボタンで操作もできる', os: 'ios', feat: 'B', types: ['tool', 'health', 'assistant', 'media'], mac: true, support: cross({ flutter: '△', rn: '△' }) },
  { id: 'liveactivity', icon: '🏝️', name: 'Live Activities / Dynamic Island', desc: '配達・タイマーなどの進行状況をロック画面・Dynamic Island に表示（Apple Watch・CarPlay にも出る）', os: 'ios', feat: 'N', types: ['commerce', 'tool', 'health'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'alarmkit', icon: '⏰', name: 'アラーム・タイマー（AlarmKit）', desc: '消音モードでも鳴るアラーム・タイマーをアプリから設定する', os: 'ios', feat: 'N', types: ['tool', 'food', 'health', 'sports'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'bgtasks', icon: '⚙️', name: 'バックグラウンド処理（BackgroundTasks）', desc: '定期的な更新・アプリを閉じても続く書き出しやアップロード', os: 'ios', feat: 'B', types: ['rpa', 'tool', 'media', 'creative'], mac: true },
  { id: 'appintents', icon: '🗣️', name: 'App Intents（Siri・ショートカット・Apple Intelligence）', desc: '声・ショートカット・Spotlight・Apple Intelligence からアプリの機能を呼ぶ', os: 'ios', feat: 'B', types: ['assistant', 'tool', 'rpa'], mac: true, support: cross({ flutter: '△', rn: '△' }) },
  { id: 'pencilkit', icon: '✏️', name: 'Apple Pencil（PencilKit）', desc: '手書き・お絵かき（iPad）', os: 'ios', types: ['creative', 'tool'] },
  { id: 'applepay', icon: '💳', name: 'Apple Pay / StoreKit 2', desc: '支払い・アプリ内課金・サブスク', os: 'ios', feat: 'P', types: ['commerce', 'media'], mac: true, support: cross({ unity: '◎', godot: '○' }) },
  { id: 'wallet', icon: '🎫', name: 'Wallet のパス（PassKit）', desc: 'チケット・会員証・クーポンを Apple Wallet に入れる', os: 'ios', types: ['commerce', 'entertainment', 'travel', 'sports'] },
  { id: 'cloudkit', icon: '☁️', name: 'iCloud 同期（CloudKit・SwiftData）', desc: 'サーバーを作らずに、同じ Apple ID の端末間でデータを同期する', os: 'ios', types: ['assistant', 'tool', 'health', 'finance'], mac: true, support: cross({ flutter: '○', rn: '○', godot: '○' }) },
  { id: 'siwa', icon: '🔐', name: 'Sign in with Apple・パスキー', desc: 'Apple ID やパスキー（パスワードなし）でログイン', os: 'ios', feat: 'L', types: ['social', 'commerce', 'business'], mac: true, support: cross({ unity: '○' }) },
  { id: 'corenfc', icon: '📶', name: 'Core NFC', desc: 'NFC タグ・IC カードの読み取り（一部の国・地域ではカードエミュレーションも）', os: 'ios', types: ['tool', 'business'] },
  { id: 'watch', icon: '⌚', name: 'Apple Watch アプリ', desc: 'watchOS 用のアプリ・コンプリケーション', os: 'ios', types: ['health', 'tool'], support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'menubar', icon: '🖥️', name: 'メニューバー・複数ウィンドウ（Mac）', desc: 'Mac らしいメニューバー常駐・ウィンドウ管理', os: 'ios', feat: 'B', types: ['tool', 'business', 'rpa'], mac: true, support: { uikit: '○', flutter: '○', rn: '△', kmp: '○', unity: '△', godot: '△' } },
  { id: 'liquidglass', icon: '🫧', name: 'Liquid Glass（iOS 26 からのデザイン）', desc: 'ガラスのような新しい見た目。SwiftUI・UIKit は標準の部品を使えば自動で反映', os: 'ios', types: ['tool', 'media', 'social', 'lifestyle'], mac: true, support: cross({ flutter: '△', rn: '○' }) },
  // ---- Android ----
  { id: 'vulkan', icon: '🔺', name: 'Vulkan（高速描画）', desc: 'GPU を直接使う描画。ゲームや画像処理（OpenGL ES は古い方式。新しく作るなら Vulkan）', os: 'android', types: ['game', 'creative'], support: cross({ unity: '◎', godot: '◎', flutter: '△', rn: '△' }) },
  { id: 'playgames', icon: '🏆', name: 'Google Play Games サービス', desc: 'ランキング・実績・セーブデータ同期', os: 'android', types: ['game'], support: cross({ unity: '◎', godot: '○' }) },
  { id: 'arcore', icon: '🕶️', name: 'ARCore（AR）', desc: 'カメラ映像に 3D を重ねる・空間を認識。Geospatial API で屋外の場所に合わせて表示もできる', os: 'android', feat: 'C', types: ['creative', 'game', 'commerce'], support: cross({ unity: '◎', godot: '○' }) },
  { id: 'camerax', icon: '📷', name: 'カメラ制御（CameraX）', desc: '撮影・動画・QR 読み取り（Compose 用の部品あり）', os: 'android', feat: 'C', types: ['creative', 'tool', 'social'], support: cross({ unity: '○', godot: '○' }) },
  { id: 'mlkit', icon: '👁️', name: 'ML Kit（画像認識・文字認識）', desc: '端末内で顔・文字・バーコードを認識・翻訳', os: 'android', feat: 'A', types: ['tool', 'creative', 'business'] },
  { id: 'gemini-nano', icon: '🧠', name: 'Gemini Nano（ML Kit GenAI API）', desc: '端末内の AI で要約・校正・書き換え・画像の説明、Prompt API で自由な指示も（対応機種のみ）', os: 'android', feat: 'A', types: ['assistant', 'tool', 'creative'] },
  { id: 'speech-android', icon: '🎙️', name: '音声認識（SpeechRecognizer）', desc: '声を文字にする（端末内で動く機種も多い）。翻訳は ML Kit', os: 'android', types: ['assistant', 'travel', 'media', 'business'] },
  { id: 'fusedloc', icon: '📍', name: '位置情報・地図（Fused Location・Maps Compose）', desc: '電池にやさしい現在地の取得・道のり・地図の表示・ジオフェンス', os: 'android', feat: 'G', types: ['travel', 'sports', 'food', 'lifestyle'], support: cross({ unity: '○' }) },
  { id: 'fcm', icon: '🔔', name: '通知（FCM・通知チャネル）', desc: 'Firebase Cloud Messaging のプッシュ通知。Android 13 からは通知の許可が必要', os: 'android', feat: 'N', types: ['assistant', 'social', 'commerce', 'tool'], support: cross({ unity: '○' }) },
  { id: 'liveupdates', icon: '🏝️', name: 'Live Updates（進行状況の通知）', desc: '配達・移動・タイマー・運動の進み具合を、通知とステータスバーに出し続ける（Android 16 から）', os: 'android', feat: 'N', types: ['commerce', 'tool', 'health', 'travel'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'appfunctions', icon: '🗣️', name: 'AppFunctions（AI・アシスタントから呼ぶ）', desc: 'アプリの機能を AI から呼べる「ツール」として公開する（Android 17 で拡充。Gemini との連携は試験中）', os: 'android', feat: 'B', types: ['assistant', 'ai', 'tool', 'rpa'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'healthconnect', icon: '❤️', name: 'Health Connect', desc: '歩数・心拍・睡眠などヘルスケアのデータ', os: 'android', types: ['health'] },
  { id: 'glance', icon: '🧩', name: 'ホーム画面ウィジェット（Glance）', desc: 'ホーム画面に情報を表示・操作', os: 'android', feat: 'B', types: ['tool', 'health', 'assistant', 'media'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'qstile', icon: '🎛️', name: 'クイック設定タイル', desc: '通知パネルのタイルから、ワンタップで機能を動かす', os: 'android', feat: 'B', types: ['tool', 'rpa', 'health'] },
  { id: 'fgservice', icon: '⚙️', name: 'バックグラウンド処理（WorkManager・常駐）', desc: '定期処理・位置記録・音楽再生など（常駐するときは用途の種類を宣言する）', os: 'android', feat: 'B', types: ['rpa', 'tool', 'health', 'media'] },
  { id: 'gpay', icon: '💳', name: 'Google Pay / Play Billing', desc: '支払い・アプリ内課金・サブスク', os: 'android', feat: 'P', types: ['commerce', 'media'], support: cross({ unity: '◎', godot: '○' }) },
  { id: 'gwallet', icon: '🎫', name: 'Google ウォレットのパス', desc: 'チケット・会員証・クーポンを Google ウォレットに入れる', os: 'android', types: ['commerce', 'entertainment', 'travel', 'sports'] },
  { id: 'blockstore', icon: '☁️', name: 'バックアップ・引き継ぎ（Auto Backup・Block Store）', desc: 'サーバーを作らずに、機種変更でデータやログイン状態を引き継ぐ', os: 'android', types: ['assistant', 'tool', 'health', 'finance'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'credman', icon: '🔐', name: 'Google でログイン（Credential Manager）', desc: 'Google アカウント・パスキーでログイン', os: 'android', feat: 'L', types: ['social', 'commerce', 'business'], support: cross({ unity: '○' }) },
  { id: 'nfc', icon: '📶', name: 'NFC（読み取り・カードエミュレーション）', desc: 'NFC タグの読み書き・タッチ決済風の機能', os: 'android', types: ['tool', 'business', 'commerce'] },
  { id: 'wear', icon: '⌚', name: 'Wear OS アプリ', desc: 'スマートウォッチ用のアプリ・タイル・文字盤（Compose for Wear OS）', os: 'android', types: ['health', 'tool'], support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'materialyou', icon: '🎨', name: 'Material 3 Expressive・動的カラー', desc: '2025 年からの Material の新しい見た目と動き。壁紙に合わせてアプリの色も変わる', os: 'android', types: ['tool', 'media', 'social'], support: cross({ flutter: '○', rn: '△' }) },
  // ---- ライブラリー・エンジンならではの機能（⑥ で選んだ UI のときだけ出す） ----
  { id: 'rn-ota', icon: '🚀', name: 'EAS Update（ストアを通さずに更新）', desc: 'JavaScript の部分の修正を、審査を待たずにすぐ配る', os: 'fw', ui: ['rn'], types: ['media', 'commerce', 'social', 'tool'] },
  { id: 'rn-web', icon: '🌐', name: 'Expo Router・React Native Web（Web にも出す）', desc: '同じコードで Web 版も出す。URL で画面を開ける', os: 'fw', ui: ['rn'], types: ['media', 'commerce', 'business', 'social'] },
  { id: 'rn-reanimated', icon: '🎞️', name: 'Reanimated・Gesture Handler（なめらかな動き）', desc: 'スワイプ・ドラッグ・アニメーションを UI スレッドで滑らかに動かす', os: 'fw', ui: ['rn'], types: ['social', 'tool', 'creative', 'health'] },
  { id: 'rn-skia', icon: '🖌️', name: 'React Native Skia（自由な描画・グラフ）', desc: 'グラフ・お絵かき・エフェクトを GPU で描く', os: 'fw', ui: ['rn'], types: ['creative', 'finance', 'health', 'tool'] },
  { id: 'rn-expo-ai', icon: '🧠', name: 'Vercel AI SDK・Expo の AI 連携', desc: 'AI の答えを少しずつ表示するチャット画面を、Web と同じ書き方で作る', os: 'fw', ui: ['rn'], types: ['ai', 'assistant', 'tool', 'creative'] },
  { id: 'fl-paint', icon: '✨', name: 'CustomPainter・Rive（自由な描画とアニメーション）', desc: '独自描画（Impeller）で、グラフ・キャラクターのアニメーションを両 OS 同じ見た目で動かす', os: 'fw', ui: ['flutter'], types: ['creative', 'health', 'finance', 'family'] },
  { id: 'fl-flame', icon: '🔥', name: 'Flame（2D ゲームエンジン）', desc: 'Flutter の中で動く 2D ゲームエンジン。ふつうのアプリにミニゲームも入れられる', os: 'fw', ui: ['flutter'], types: ['game', 'family', 'health'] },
  { id: 'fl-web', icon: '🌐', name: 'Web・デスクトップにも同じコードで出す', desc: 'Windows・Mac・Web 版も 1 つのコードで出す', os: 'fw', ui: ['flutter'], types: ['tool', 'business', 'finance', 'media'] },
  { id: 'fl-shorebird', icon: '🚀', name: 'Shorebird（ストアを通さずに更新）', desc: 'Dart のコードの修正を、審査を待たずにすぐ配る', os: 'fw', ui: ['flutter'], types: ['commerce', 'media', 'tool', 'social'] },
  { id: 'fl-genui', icon: '🧠', name: 'Firebase AI Logic・GenUI（AI 連携）', desc: 'Gemini などの AI を Flutter から呼ぶ。AI が画面の部品を組み立てる GenUI も', os: 'fw', ui: ['flutter'], types: ['ai', 'assistant', 'tool', 'creative'] },
  { id: 'un-arf', icon: '🕶️', name: 'AR Foundation（ARKit・ARCore を 1 つのコードで）', desc: '両 OS の AR を同じ C# のコードで作る', os: 'fw', ui: ['unity'], types: ['game', 'creative', 'commerce', 'entertainment'] },
  { id: 'un-ugs', icon: '☁️', name: 'Unity Gaming Services（クラウドセーブ・ランキング）', desc: 'セーブデータ・ランキング・イベントの設定をサーバーなしで用意する', os: 'fw', ui: ['unity'], types: ['game', 'sports', 'health'] },
  { id: 'un-netcode', icon: '🌐', name: 'Netcode・Multiplayer Services（オンライン対戦）', desc: 'マッチング・ロビー・リレーで、オンラインで一緒に遊ぶ', os: 'fw', ui: ['unity'], types: ['game', 'social', 'sports'] },
  { id: 'un-ads', icon: '📺', name: 'Unity Ads・LevelPlay（広告で収益化）', desc: 'リワード広告・バナーで、無料のまま収益を得る', os: 'fw', ui: ['unity'], types: ['game', 'entertainment'] },
  { id: 'un-inference', icon: '🧠', name: 'Inference Engine（旧 Sentis・端末内 AI）', desc: 'ONNX の AI モデルをゲームの中で動かす', os: 'fw', ui: ['unity'], types: ['game', 'ai', 'creative'] },
  { id: 'un-vfx', icon: '💥', name: 'Shader Graph・VFX Graph（エフェクト）', desc: 'ノードを組んで、光・爆発・魔法のエフェクトを作る', os: 'fw', ui: ['unity'], types: ['game', 'creative', 'entertainment'] },
  { id: 'gd-multiplayer', icon: '🌐', name: 'High-level Multiplayer（オンライン対戦）', desc: 'Godot 標準の仕組みで、ノードの同期・RPC でオンライン対戦を作る', os: 'fw', ui: ['godot'], types: ['game', 'social', 'sports'] },
  { id: 'gd-web', icon: '🌐', name: 'Web 書き出し（ブラウザで遊べる）', desc: '同じゲームをブラウザ版にして、URL だけで遊んでもらう', os: 'fw', ui: ['godot'], types: ['game', 'family', 'entertainment'] },
  { id: 'gd-shader', icon: '💥', name: 'シェーダー・パーティクル', desc: 'Godot のシェーダー言語とパーティクルで、光・魔法などのエフェクトを作る', os: 'fw', ui: ['godot'], types: ['game', 'creative', 'entertainment'] },
  { id: 'gd-physics', icon: '🧲', name: 'Jolt 物理（3D の物理演算）', desc: 'Godot 4.4 から標準で使える高速な 3D 物理', os: 'fw', ui: ['godot'], types: ['game', 'sports'] },
  { id: 'gd-tilemap', icon: '🧱', name: 'TileMap・2D ツール（ステージ作り）', desc: 'タイルを並べてステージ・マップを作る。エディターでそのまま試せる', os: 'fw', ui: ['godot'], types: ['game', 'family'] },
  { id: 'gd-xr', icon: '🥽', name: 'OpenXR・Android XR（XR・AR）', desc: 'XR ヘッドセットや AR 向けに書き出す', os: 'fw', ui: ['godot'], types: ['game', 'creative', 'entertainment'] },
  { id: 'kmp-shared', icon: '🔗', name: '共通ロジック（Ktor・Room・SQLDelight）', desc: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で使う', os: 'fw', ui: ['kmp'], types: ['business', 'finance', 'commerce', 'tool'] },
  { id: 'kmp-cmp', icon: '📱', name: 'Compose Multiplatform for iOS（画面も共通）', desc: 'Android の Compose の書き方で、iOS の画面も作る', os: 'fw', ui: ['kmp'], types: ['tool', 'business', 'health', 'assistant'] },
  { id: 'adaptive', icon: '📱', name: '折りたたみ・タブレット対応（アダプティブ）', desc: '大きな画面では画面の向き・サイズを固定できない（Android 16 から。Android 17 で例外もなくなった）。画面の幅に合わせてレイアウトを変える', os: 'android', types: ['business', 'media', 'creative', 'tool'], support: cross({ unity: '○', godot: '○' }) },
]

/** その UI でのその機能の対応 */
/** KMP（Kotlin/Native）から Swift を書かずに直接呼べる iOS の機能（Objective-C の API があるもの） */
const KMP_DIRECT = new Set(['metal', 'spritekit', 'gamecenter', 'arkit', 'avfoundation', 'vision', 'coreml', 'speech', 'corelocation', 'apns', 'healthkit', 'bgtasks', 'pencilkit', 'applepay', 'wallet', 'cloudkit', 'siwa', 'corenfc'])
export function supportOf(f: OsFeature, ui: UiId): Support | '✕' {
  if (f.os === 'fw') return f.ui?.includes(ui) ? '◎' : '✕'
  // KMP は Android では普通の Kotlin なので、Android の機能はそのまま使える
  if (ui === 'kmp' && f.os === 'android') return '◎'
  if (ui === 'kmp' && KMP_DIRECT.has(f.id)) return '○'
  const native: Record<'ios' | 'android', UiId[]> = { ios: ['swiftui', 'uikit'], android: ['compose', 'views'] }
  if (f.support?.[ui]) return f.support[ui]!
  if (native[f.os].includes(ui)) return '◎'
  if (native[f.os === 'ios' ? 'android' : 'ios'].includes(ui)) return '✕'
  // ゲームエンジン（Unity・Godot）は公式のパッケージ・プラグインがない機能は、ネイティブのコードを書く必要がある
  return ui === 'kmp' || ui === 'unity' || ui === 'godot' ? '△' : '○'
}

/** 対象 OS・Apple 端末で出す機能 */
export function featuresFor(t: Target, devices: AppleDevice[], ui?: UiId | null): OsFeature[] {
  const ios = t !== 'android'
  const android = t !== 'ios'
  const onlyMac = ios && devices.length === 1 && devices[0] === 'mac'
  return osFeatures.filter((f) =>
    f.os === 'fw'
      ? Boolean(ui && f.ui?.includes(ui))
      : f.os === 'ios'
        ? ios && (!onlyMac || f.mac) && (f.id !== 'menubar' || devices.includes('mac')) && (f.id !== 'pencilkit' || devices.includes('ipad'))
        : android,
  )
}

/** ライブラリー・エンジンの名前（アイデア集の絞り込みの見出し用） */
export const fwGroups: { ui: UiId[]; label: string }[] = [
  { ui: ['rn'], label: '⚛️ React Native（Expo）' },
  { ui: ['flutter'], label: '💙 Flutter（Dart）' },
  { ui: ['unity'], label: '🎮 Unity（C#）' },
  { ui: ['godot'], label: '🤖 Godot（GDScript）' },
  { ui: ['kmp'], label: '🟣 Kotlin Multiplatform' },
]

/**
 * アプリ案がその機能を使う案かどうかの決め方。
 * any：そのジャンルのどの案にも入れられる（見た目・配信など）
 * by：アプリ案の必須・追加できる機能（共通の機能）にこれがあれば使う
 * re：アプリ案の名前・説明にこの言葉があれば使う
 */
export const featMatch: Record<string, { any?: boolean; by?: string; re?: RegExp; game?: boolean }> = {
  metal: { re: /3D|GPU|シェーダー|エフェクト|フィルター|物理|演出|描画/ },
  vulkan: { re: /3D|GPU|シェーダー|エフェクト|フィルター|物理|演出|描画/ },
  spritekit: { re: /2D|パズル|アクション|シューティング|ドット|横スクロール|キャラクター|アニメーション|ミニゲーム/ },
  realitykit: { re: /3D|立体|模型|USDZ|空間|AR|試し置き/ },
  gamecenter: { re: /ランキング|ランク|実績|対戦|ハイスコア|スコア|競/ },
  playgames: { re: /ランキング|ランク|実績|対戦|ハイスコア|スコア|競|セーブ/ },
  arkit: { re: /AR|拡張現実|試し置き|重ねて|実物大/ },
  arcore: { re: /AR|拡張現実|試し置き|重ねて|実物大/ },
  avfoundation: { by: 'C', re: /カメラ|撮影|撮って|撮る|QR|バーコード|スキャン|動画/ },
  camerax: { by: 'C', re: /カメラ|撮影|撮って|撮る|QR|バーコード|スキャン|動画/ },
  vision: { re: /読み取|OCR|認識|スキャン|バーコード|QR|顔|文字を|名刺|レシート/ },
  mlkit: { re: /読み取|OCR|認識|スキャン|バーコード|QR|顔|文字を|名刺|レシート|翻訳/ },
  foundationmodels: { by: 'A', re: /要約|文章|生成|返信|提案|まとめ|AI/ },
  'gemini-nano': { by: 'A', re: /要約|文章|生成|返信|提案|まとめ|AI|校正|書き換え/ },
  coreml: { re: /分類|判定|画像認識|推定|自作モデル|学習済み|モデル|見分け/ },
  speech: { re: /音声|声|文字起こし|翻訳|読み上げ|会話|話す|話し/ },
  'speech-android': { re: /音声|声|文字起こし|翻訳|読み上げ|会話|話す|話し/ },
  corelocation: { by: 'G', re: /地図|位置|現在地|近く|ルート|道のり|散歩|ランニング|移動|ご近所|地域|お店を探/ },
  fusedloc: { by: 'G', re: /地図|位置|現在地|近く|ルート|道のり|散歩|ランニング|移動|ご近所|地域|お店を探/ },
  apns: { by: 'N', re: /通知|リマインド|お知らせ|知らせ/ },
  fcm: { by: 'N', re: /通知|リマインド|お知らせ|知らせ/ },
  healthkit: { re: /歩数|心拍|睡眠|体重|運動|ヘルス|カロリー|ランニング|ワークアウト|筋トレ|身長|栄養/ },
  healthconnect: { re: /歩数|心拍|睡眠|体重|運動|ヘルス|カロリー|ランニング|ワークアウト|筋トレ|身長|栄養/ },
  widgetkit: { by: 'B', re: /ウィジェット|ホーム画面|ロック画面|今日の|残り|カウントダウン/ },
  glance: { by: 'B', re: /ウィジェット|ホーム画面|今日の|残り|カウントダウン/ },
  liveactivity: { re: /配達|タイマー|進み具合|進行状況|カウントダウン|到着|速報|残り時間|待ち時間|順番待ち|試合|ライブ/ },
  liveupdates: { re: /配達|タイマー|進み具合|進行状況|カウントダウン|到着|速報|残り時間|待ち時間|順番待ち|試合|ライブ/ },
  alarmkit: { re: /アラーム|タイマー|目覚まし|起床|時間を計|インターバル/ },
  bgtasks: { re: /バックグラウンド|自動で|定期的|同期|書き出し|アップロード|記録し続け|毎日|毎朝/ },
  fgservice: { re: /バックグラウンド|自動で|定期的|常駐|同期|アップロード|記録し続け|再生|毎日|毎朝/ },
  appintents: { re: /ショートカット|Siri|声で|音声で|自動化|すぐ記録|ワンタップ|自動/ },
  appfunctions: { re: /ショートカット|声で|音声で|自動化|すぐ記録|ワンタップ|自動|エージェント|AI/ },
  qstile: { re: /ワンタップ|すぐ記録|切り替え|タイマー|打刻|記録/ },
  pencilkit: { re: /手書き|お絵かき|ペン|イラスト|描く|スケッチ|サイン|ノート|書き込/ },
  applepay: { by: 'P', re: /課金|サブスク|支払|決済|購入|販売|有料|チケット/ },
  gpay: { by: 'P', re: /課金|サブスク|支払|決済|購入|販売|有料|チケット/ },
  wallet: { re: /チケット|会員証|クーポン|ポイントカード|搭乗券|入場|スタンプカード|パス|予約|会員/ },
  gwallet: { re: /チケット|会員証|クーポン|ポイントカード|搭乗券|入場|スタンプカード|パス|予約|会員/ },
  cloudkit: { by: 'O', re: /同期|バックアップ|引き継|機種変更|複数の端末|iPad|Mac/ },
  blockstore: { by: 'O', re: /同期|バックアップ|引き継|機種変更|複数の端末/ },
  siwa: { by: 'L', re: /ログイン|会員|アカウント/ },
  credman: { by: 'L', re: /ログイン|会員|アカウント/ },
  corenfc: { re: /NFC|タグ|IC カード|タッチ|交通系/ },
  nfc: { re: /NFC|タグ|IC カード|タッチ|交通系/ },
  watch: { re: /ウォッチ|Watch|腕|手首|心拍|ランニング|タイマー/ },
  wear: { re: /ウォッチ|Wear|腕|手首|心拍|ランニング|タイマー/ },
  menubar: { re: /Mac|デスクトップ|メニューバー|常駐|PC/ },
  liquidglass: { any: true },
  materialyou: { any: true },
  adaptive: { re: /タブレット|iPad|大きな画面|2 列|一覧|表|ダッシュボード|図面|地図|動画|記事|編集/ },
  // ---- ライブラリー・エンジンならではの機能 ----
  'rn-ota': { any: true },
  'rn-web': { any: true },
  'rn-reanimated': { re: /アニメーション|スワイプ|ドラッグ|カード|並べ替え|演出|動き|ジェスチャー|めくる/ },
  'rn-skia': { re: /グラフ|描画|お絵かき|チャート|図|エフェクト|フィルター|手書き|イラスト/ },
  'rn-expo-ai': { by: 'A', re: /AI|要約|生成|チャット|提案/ },
  'fl-paint': { re: /アニメーション|グラフ|描画|演出|キャラクター|チャート|図|お絵かき|エフェクト/ },
  'fl-flame': { game: true, re: /2D|パズル|アクション|シューティング|ドット|横スクロール|ミニゲーム|ゲーム/ },
  'fl-web': { any: true },
  'fl-shorebird': { any: true },
  'fl-genui': { by: 'A', re: /AI|要約|生成|チャット|提案/ },
  'un-arf': { re: /AR|拡張現実|試し置き|重ねて|実物大|3D/ },
  'un-ugs': { re: /ランキング|セーブ|対戦|イベント|ガチャ|ログインボーナス|育成|クラウド|実績|スコア/ },
  'un-netcode': { by: 'R', re: /対戦|協力|マルチ|オンライン|一緒に|みんなで/ },
  'un-ads': { game: true, re: /無料|広告|収益|カジュアル|ミニゲーム/ },
  'un-inference': { by: 'A', re: /認識|判定|AI|推定|見分け/ },
  'un-vfx': { re: /エフェクト|演出|3D|光|魔法|爆発|パーティクル|映像|ライブ/ },
  'gd-multiplayer': { by: 'R', re: /対戦|協力|マルチ|オンライン|一緒に|みんなで/ },
  'gd-web': { game: true, re: /ブラウザ|Web|ゲーム|ミニゲーム|クイズ/ },
  'gd-shader': { re: /エフェクト|演出|光|魔法|爆発|パーティクル|シェーダー|2D|3D/ },
  'gd-physics': { re: /物理|3D|転が|積み|落ち|ぶつ|跳ね|投げ/ },
  'gd-tilemap': { re: /ステージ|マップ|ダンジョン|2D|パズル|横スクロール|RPG|迷路|街/ },
  'gd-xr': { re: /AR|VR|XR|空間|3D|ヘッドセット/ },
  'kmp-shared': { any: true },
  'kmp-cmp': { any: true },
}

// ---------------- 入れる機能を、そのジャンルのアプリでどう使うか ----------------

type Uses = Partial<Record<AppType, string>>

const gpuUse: Uses = {
  game: 'ステージやエフェクトを GPU で高速に描画する',
  creative: '画像フィルター・エフェクトを GPU でリアルタイムに処理する',
  tool: '写真・動画の変換や圧縮を GPU で速くする',
  media: '動画・グラフィックの多い記事を滑らかに表示する',
  social: '投稿用の写真・動画にリアルタイムでフィルターをかける',
  health: '運動の記録を 3D のグラフ・アニメーションで見せる',
  assistant: '端末内 AI の計算を GPU で速くする',
}
const arUse: Uses = {
  creative: '作った作品を AR で部屋に置いて撮影できる',
  game: 'ステージを机の上に AR で表示して遊べる',
  commerce: '商品を AR で部屋に試し置きできる',
  tool: 'カメラで長さ・広さを測る（AR メジャー）',
  business: '設備・在庫の場所や点検手順を AR で重ねて表示する',
  health: '正しいフォームを AR のお手本で見ながら運動する',
  social: 'AR のエフェクトやスタンプを付けて写真を投稿する',
  media: '記事の中の模型・展示物を AR で目の前に出す',
  assistant: '物の置き場所を AR のピンで記録しておく',
}
const camUse: Uses = {
  creative: 'アプリ内カメラで撮った写真・動画を素材にする',
  tool: 'カメラで撮影・読み取りして記録する',
  social: '投稿用の写真・動画をアプリ内カメラで撮る',
  business: '現場の写真を撮って報告書に添付する',
  commerce: '出品する商品の写真をアプリ内で撮る',
  health: '食事を撮って記録する',
  assistant: 'レシート・書類を撮ってタスクやメモに添付する',
  media: '取材・投稿用の写真や動画を撮る',
  rpa: '書類をカメラで撮って自動で取り込む',
  game: 'カメラに写った物をゲームの中で使う',
}
const visionUse: Uses = {
  tool: '撮った画像から文字・バーコードを読み取る',
  creative: '顔や物体を認識して切り抜き・加工する',
  business: '書類・名刺の文字を読み取って登録する',
  rpa: '請求書・レシートの文字を読み取って自動で入力する',
  assistant: '紙のメモやホワイトボードを撮ってタスクに変える',
  commerce: 'バーコードを読み取って商品を検索する',
  health: '食品の成分表示やラベルを読み取って記録する',
  social: '写真に写った人・物を認識してタグを付ける',
  media: '画像の文字を読み取って翻訳・読み上げする',
  game: '手や体の動きを認識して操作に使う',
}
const aiUse = (by: string): Uses => ({
  assistant: `${by}で要約・分類する（通信なし）`,
  creative: `${by}で画像の変換・キャプション作成をする`,
  tool: `${by}で自動分類・入力候補を出す`,
  business: `${by}で日報・問い合わせを分類・要約する`,
  rpa: `${by}で処理の振り分けを自動で判断する`,
  media: `${by}で記事を要約・おすすめする`,
  social: `${by}で返信案を作る・不適切な投稿を見分ける`,
  commerce: `${by}で好みに合う商品をおすすめする`,
  health: `${by}で記録から傾向・アドバイスを出す`,
  game: `${by}で敵やキャラクターの会話を作る`,
})
const healthUse = (src: string): Uses => ({
  health: `${src}から歩数・睡眠・心拍を読み込んで記録する`,
  assistant: `${src}の睡眠・活動量から 1 日の予定を提案する`,
  game: `${src}の歩数でキャラクターが育つ・アイテムがもらえる`,
  social: `${src}の運動記録を仲間と共有してランキングにする`,
  tool: `${src}のデータをグラフや CSV にまとめる`,
  business: `社員の歩数を${src}から集めて健康施策に使う`,
})
const widgetUse: Uses = {
  tool: 'よく使う情報をホーム画面のウィジェットに出す',
  health: '今日の記録・目標をウィジェットに出す',
  assistant: '今日のタスク・予定をウィジェットに出す',
  media: '新着記事の見出しをウィジェットに出す',
  business: '今日の当番・在庫の残りをウィジェットに出す',
  rpa: '自動処理の実行結果をウィジェットに出す',
  social: '友達の新着投稿をウィジェットに出す',
  commerce: 'セール・注文の状況をウィジェットに出す',
  game: 'スタミナ回復・デイリーの残りをウィジェットに出す',
  creative: '作った作品をウィジェットで飾る',
}
const liveUse: Uses = {
  commerce: '注文・配達の進み具合をロック画面に出し続ける',
  tool: 'タイマー・カウントダウンをロック画面に出し続ける',
  health: '運動中の時間・距離をロック画面に出し続ける',
  assistant: '今やっているタスクの残り時間をロック画面に出す',
  business: '作業・当番の進み具合をロック画面に出す',
  rpa: '自動処理の進み具合をロック画面に出す',
  media: '試合の速報・ライブ配信の状況をロック画面に出す',
  game: '育成・建設の完了までの時間をロック画面に出す',
  social: '待ち合わせ相手の到着までの時間をロック画面に出す',
  creative: '書き出し・アップロードの進み具合をロック画面に出す',
}
const bgUse: Uses = {
  rpa: 'バックグラウンドで定期的に自動処理する',
  tool: '定期処理・通知をバックグラウンドで行う',
  health: '運動中の位置・時間を常駐して記録する',
  media: '音声・音楽をバックグラウンド再生する',
  assistant: '期限が近いタスクを定期的に確認して通知する',
  business: '撮った写真・データを電波のよいときに自動で送る',
  social: '投稿の下書きを電波のよいときに自動で送る',
  commerce: '在庫・価格の変化を定期的に確認して通知する',
  creative: '動画の書き出しをバックグラウンドで続ける',
  game: '放置中の資源をバックグラウンドで計算して通知する',
}
const voiceUse: Uses = {
  assistant: '「タスクを追加」のように声やショートカットで登録できる',
  tool: 'ショートカットからワンタップで実行できる',
  rpa: 'ショートカット App の自動化から呼び出せる',
  health: '声で「水を 1 杯飲んだ」と記録できる',
  business: '声で「在庫を 1 つ減らす」と記録できる',
  media: '声で「最新ニュースを読んで」と呼び出せる',
  commerce: '声で「いつもの注文」をすぐ出せる',
  social: '声でメッセージを送る・投稿を下書きできる',
  creative: 'ショートカットから写真を渡して加工できる',
  game: '声で「デイリーを受け取る」を実行できる',
}
const penUse: Uses = {
  creative: 'Apple Pencil で手書き・お絵かきできる',
  tool: 'Apple Pencil で手書きメモ・図を書き込める',
  business: '書類・図面に Apple Pencil で書き込んでサインする',
  assistant: '手書きでタスク・アイデアを書き留める',
  health: '学習アプリで Apple Pencil で問題を解く・書き取りする',
  social: '手書きのイラスト・メッセージを投稿する',
  game: 'Apple Pencil で線を引いて遊ぶパズル・お絵かきゲーム',
  media: '記事に手書きでメモ・マーカーを付ける',
}
const payUse: Uses = {
  commerce: 'アプリ内で支払い・サブスクができる',
  media: '有料記事・プレミアム機能をサブスクで提供する',
  game: 'アイテム・広告なし版をアプリ内課金で売る',
  creative: '素材・フィルターの追加パックを課金で売る',
  tool: '便利機能をプロ版として買い切り・サブスクで売る',
  health: 'トレーニングプログラムをサブスクで提供する',
  social: '投げ銭・有料スタンプを売る',
  assistant: '上限なしの AI 機能をサブスクで提供する',
  business: 'チーム向けの有料プランを売る',
}
const loginUse = (by: string): Uses => ({
  social: `${by}でワンタップ登録できる`,
  commerce: `会員登録を${by}で簡単にする`,
  business: `社員のログインに${by}を使う`,
  assistant: `${by}でログインして端末間でタスクを同期する`,
  health: `${by}でログインして記録を引き継ぐ`,
  media: `${by}でログインしてお気に入りを同期する`,
  game: `${by}でセーブデータを引き継ぐ`,
  creative: `${by}でログインして作品をクラウドに保存する`,
  tool: `${by}でログインして設定を端末間で同期する`,
  rpa: `${by}でログインして自動化の設定を同期する`,
})
const nfcUse: Uses = {
  tool: 'NFC タグをかざして記録・起動する',
  business: 'NFC タグで備品・入退室を管理する',
  commerce: 'NFC で会員証・ポイントカードを読み取る',
  rpa: 'NFC タグにかざしたら決まった処理を自動で実行する',
  assistant: '玄関の NFC タグにかざして「出かける前チェック」を開く',
  health: '薬箱の NFC タグにかざして飲んだ記録を付ける',
  game: 'NFC タグ・カードを読み取ってアイテムを手に入れる',
  social: 'スマホをかざして連絡先・SNS を交換する',
  media: '展示物の NFC タグにかざして解説を読む',
}
const watchUse = (w: string): Uses => ({
  health: `${w}で運動・心拍を記録する`,
  tool: `${w}からすぐ操作・確認できる`,
  assistant: `${w}でタスクの通知を受けてその場で完了にする`,
  business: `${w}で作業の呼び出し・確認を受ける`,
  media: `${w}で速報の通知を受ける`,
  social: `${w}でメッセージを受けて定型文で返す`,
  commerce: `${w}で注文の状況・会員証を出す`,
  game: `${w}で歩いた分だけ進む・デイリーを受け取る`,
  rpa: `${w}から自動処理を実行する`,
})
const themeUse: Uses = {
  tool: '壁紙に合わせた色でアプリ全体を表示する',
  media: '壁紙に合わせた色で記事画面を表示する',
  social: '壁紙に合わせた色でタイムラインを表示する',
  assistant: '壁紙に合わせた色でタスク一覧を表示する',
  health: '壁紙に合わせた色で記録・グラフを表示する',
  business: '壁紙に合わせた色で一覧・フォームを表示する',
  commerce: '壁紙に合わせた色で商品一覧を表示する',
  creative: '壁紙の色をそのまま作品のカラーパレットに使う',
  rpa: '壁紙に合わせた色で自動化の一覧を表示する',
  game: '壁紙に合わせた色でメニュー画面を表示する',
}


const realityUse: Uses = {
  game: '3D のステージ・キャラクターを物理演算つきで動かす',
  creative: '作った 3D 作品をアプリ内で回して見せる',
  commerce: '商品を 3D で回して見られるようにする',
  entertainment: 'ライブ会場・キャラクターを 3D で見せる',
  travel: '観光地の建物を 3D で見て予習する',
  food: '料理・盛り付けを 3D で見せる',
  family: '子ども向けの 3D 図鑑を作る',
  sports: 'フォームや作戦を 3D で再生する',
  health: '体の動き・筋肉を 3D で見せる',
  media: '記事の図解を 3D で見せる',
  lifestyle: '家具の配置を 3D の部屋で試す',
  devtools: '3D モデル（USDZ）を端末で確認する',
  ai: 'AI が作った 3D モデルを表示する',
  tool: '3D モデルを表示・計測する',
  business: '設備・製品を 3D モデルで説明する',
  social: '3D のアバターを共有する',
}
const speechUse: Uses = {
  assistant: '話したことを文字起こししてメモ・タスクにする',
  tool: '会議・講義を文字起こしして保存する',
  travel: '現地の人との会話をその場で翻訳する',
  food: '手が汚れていても声で次の手順に進む',
  media: '記事・動画を文字起こし・翻訳する',
  business: '打ち合わせを文字起こしして議事録にする',
  social: '外国の友だちのメッセージを翻訳する',
  health: '語学学習で発音を聞き取って判定する',
  family: '子どもの言葉や読み聞かせを文字で残す',
  entertainment: '歌詞・セリフを文字起こし・翻訳する',
  ai: '声で AI に話しかけて答えを読み上げる',
  devtools: '声で話した指示を文字にする',
  sports: '声で練習の記録を付ける',
  lifestyle: '声で買い物リストに追加する',
  commerce: '海外のお客さんとの会話を翻訳する',
  creative: '動画に字幕を自動で付ける',
  finance: '声で支出を記録する',
  game: '声で操作する・セリフを認識する',
  rpa: '声の指示を文字にして自動処理を始める',
}
const locUse: Uses = {
  travel: '現在地の近くの観光地・お店を地図に出す',
  food: '近くのお店を地図で探す',
  sports: 'ランニングの道のり・距離を地図に記録する',
  health: '散歩・運動の道のりを記録する',
  lifestyle: '近所のお店・ゴミ集積所を地図に出す',
  family: 'お迎えの場所・家族との待ち合わせを地図で確認する',
  social: '近くのイベント・仲間を探す',
  commerce: '近くの店舗・受け取り場所を地図に出す',
  business: '外回り・配送の訪問先を地図に出す',
  tool: '現在地を記録・共有する',
  assistant: '場所に着いたらリマインドする',
  media: '地域のニュースを現在地に合わせて出す',
  game: '現在地を使った位置ゲームにする',
  entertainment: 'ライブ会場・聖地を地図に出す',
  finance: '支出をお店の場所と一緒に記録する',
  creative: '写真を撮った場所を地図に並べる',
  ai: '現在地に合わせて AI がおすすめを出す',
  rpa: '場所に着いたら自動処理を動かす',
  devtools: '位置情報の動作をテスト用の位置で確かめる',
}
const notifUse: Uses = {
  tool: '決めた時間に通知する',
  assistant: '期限・予定の前に通知する',
  health: '運動・服薬の時間に通知する',
  commerce: 'セール・注文の状況をプッシュ通知する',
  social: 'メッセージ・いいねをプッシュ通知する',
  media: '速報をプッシュ通知する',
  business: '承認の依頼・当番をプッシュ通知する',
  rpa: '自動処理の結果を通知する',
  game: 'スタミナ回復・イベントを通知する',
  creative: '書き出しの完了を通知する',
  finance: '引き落とし・予算オーバーを通知する',
  travel: '出発時刻・乗り換えを通知する',
  food: '期限が近い食材・調理の完了を通知する',
  entertainment: '新曲・配信開始を通知する',
  lifestyle: 'ゴミの日・家事の当番を通知する',
  family: 'お迎え・予防接種の予定を通知する',
  sports: '試合の開始・結果を通知する',
  ai: 'AI の処理が終わったら通知する',
  devtools: 'ビルドの失敗・エラーを通知する',
}
const walletUse: Uses = {
  commerce: 'ポイントカード・クーポンをウォレットに入れる',
  entertainment: 'ライブのチケットをウォレットに入れる',
  travel: '搭乗券・宿の予約をウォレットに入れる',
  sports: '試合のチケット・会員証をウォレットに入れる',
  food: 'お店のスタンプカード・クーポンをウォレットに入れる',
  business: '社員証・入館証をウォレットに入れる',
  social: 'イベントの参加証をウォレットに入れる',
  health: 'ジムの会員証をウォレットに入れる',
  family: '習い事の会員証をウォレットに入れる',
  lifestyle: '会員証をまとめてウォレットに入れる',
  media: '有料会員の会員証をウォレットに入れる',
  finance: 'ポイントカードをウォレットに入れる',
  game: 'イベントの参加証をウォレットに入れる',
  tool: 'QR コード付きのカードをウォレットに入れる',
}
const syncUse: Uses = {
  tool: '機種変更や別の端末でも、同じデータを使えるようにする',
  business: '機種変更や別の端末でも、同じデータを使えるようにする',
  rpa: '機種変更や別の端末でも、同じデータを使えるようにする',
  assistant: '機種変更や別の端末でも、同じデータを使えるようにする',
  ai: '機種変更や別の端末でも、同じデータを使えるようにする',
  creative: '機種変更や別の端末でも、同じデータを使えるようにする',
  media: '機種変更や別の端末でも、同じデータを使えるようにする',
  social: '機種変更や別の端末でも、同じデータを使えるようにする',
  commerce: '機種変更や別の端末でも、同じデータを使えるようにする',
  health: '記録を機種変更しても引き継ぐ',
  game: 'セーブデータを端末間で引き継ぐ',
  finance: '家計簿を iPhone・iPad・Mac で同期する',
  travel: '機種変更や別の端末でも、同じデータを使えるようにする',
  food: '機種変更や別の端末でも、同じデータを使えるようにする',
  entertainment: '機種変更や別の端末でも、同じデータを使えるようにする',
  lifestyle: '機種変更や別の端末でも、同じデータを使えるようにする',
  family: '機種変更や別の端末でも、同じデータを使えるようにする',
  sports: '機種変更や別の端末でも、同じデータを使えるようにする',
  devtools: '設定・スニペットを端末間で同期する',
}
const alarmUse: Uses = {
  tool: '消音中でも鳴るアラーム・タイマーを設定する',
  food: '調理タイマーを消音中でも鳴らす',
  health: '運動・休憩のタイマーを鳴らす',
  sports: 'インターバルタイマーを鳴らす',
  family: '授乳・お迎えのアラームを鳴らす',
  assistant: '大事な予定の前にアラームを鳴らす',
  travel: '乗り過ごし防止・出発のアラームを鳴らす',
  lifestyle: 'ゴミ出しのアラームを鳴らす',
  game: '育成の完了をアラームで知らせる',
  entertainment: 'ライブ・配信の開始をアラームで知らせる',
}
const qsUse: Uses = {
  tool: '通知パネルからワンタップで起動する',
  rpa: '通知パネルのタイルから自動処理を実行する',
  health: 'タイルから「水を飲んだ」を記録する',
  finance: 'タイルから支出の入力を開く',
  assistant: 'タイルからタスクを追加する',
  devtools: 'タイルで開発用の設定を切り替える',
  lifestyle: 'タイルから家電・照明を操作する',
  family: 'タイルから授乳タイマーを始める',
  food: 'タイルから調理タイマーを始める',
  sports: 'タイルから計測を始める',
  entertainment: 'タイルで再生を切り替える',
  travel: 'タイルから乗り換え案内を開く',
  ai: 'タイルから AI に話しかける',
  business: 'タイルから打刻する',
}
const adaptiveUse: Uses = {
  tool: '大きな画面では 2 列にして見やすくする',
  business: 'タブレットで一覧と詳細を並べて表示する',
  rpa: '大きな画面では 2 列にして見やすくする',
  assistant: '大きな画面では 2 列にして見やすくする',
  ai: '大きな画面では 2 列にして見やすくする',
  creative: 'タブレットの広い画面で編集する',
  media: '折りたたみを開くと記事を 2 列で読める',
  social: '大きな画面では 2 列にして見やすくする',
  commerce: '大きな画面では 2 列にして見やすくする',
  health: '大きな画面では 2 列にして見やすくする',
  game: '大きな画面では 2 列にして見やすくする',
  finance: '表とグラフを並べて見る',
  travel: '地図と旅程を並べて表示する',
  food: 'レシピと手順を並べて表示する',
  entertainment: '動画とコメントを並べて表示する',
  lifestyle: '大きな画面では 2 列にして見やすくする',
  family: '大きな画面では 2 列にして見やすくする',
  sports: '大きな画面では 2 列にして見やすくする',
  devtools: 'ログとコードを並べて表示する',
}
const glassUse: Uses = {
  tool: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  business: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  rpa: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  assistant: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  ai: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  creative: '作品を画面いっぱいに見せ、操作ボタンをガラス風に重ねる',
  media: '記事の上にガラスのようなツールバーを重ねる',
  social: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  commerce: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  health: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  game: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  finance: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  travel: '地図の上にガラス風のパネルを重ねる',
  food: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  entertainment: '再生画面のボタンをガラス風に重ねる',
  lifestyle: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  family: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  sports: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
  devtools: 'OS の新しい見た目（Liquid Glass）に合わせてアプリ全体を整える',
}
const designUse: Uses = {
  tool: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  business: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  rpa: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  assistant: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  ai: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  creative: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  media: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  social: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  commerce: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  health: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  game: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  finance: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  travel: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  food: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  entertainment: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  lifestyle: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  family: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  sports: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
  devtools: 'OS の新しい見た目（Material 3 Expressive）と壁紙の色に合わせてアプリ全体を整える',
}
export const featUse: Record<string, Uses> = {
  metal: gpuUse,
  vulkan: gpuUse,
  spritekit: {
    game: '2D のキャラクター・物理演算を SpriteKit で動かす',
    health: '学習・運動の記録をキャラクターのアニメーションで見せる',
    creative: '作った画像に動き・パーティクルを付ける',
  },
  gamecenter: {
    game: 'ハイスコアのランキングと実績を Game Center で表示する',
    health: '運動・学習の記録を Game Center のランキングで競う',
  },
  playgames: {
    game: 'ランキング・実績・セーブデータ同期を Play Games で行う',
    health: '運動・学習の記録を Play Games の実績で競う',
  },
  arkit: arUse,
  arcore: arUse,
  avfoundation: camUse,
  camerax: camUse,
  vision: visionUse,
  mlkit: visionUse,
  coreml: aiUse('自作の AI モデル（Core ML）'),
  foundationmodels: aiUse('Apple Intelligence（Foundation Models）'),
  realitykit: realityUse,
  speech: speechUse,
  'speech-android': speechUse,
  corelocation: locUse,
  fusedloc: locUse,
  apns: notifUse,
  fcm: notifUse,
  wallet: walletUse,
  gwallet: walletUse,
  cloudkit: syncUse,
  blockstore: syncUse,
  alarmkit: alarmUse,
  qstile: qsUse,
  adaptive: adaptiveUse,
  liquidglass: glassUse,
  bgtasks: bgUse,
  liveupdates: liveUse,
  appfunctions: voiceUse,
  'gemini-nano': aiUse('端末内 AI（Gemini Nano）'),
  healthkit: healthUse('ヘルスケア'),
  healthconnect: healthUse('Health Connect '),
  widgetkit: widgetUse,
  glance: widgetUse,
  liveactivity: liveUse,
  fgservice: bgUse,
  appintents: voiceUse,
  pencilkit: penUse,
  applepay: payUse,
  gpay: payUse,
  siwa: loginUse('Apple ID '),
  credman: loginUse('Google アカウント'),
  corenfc: nfcUse,
  nfc: nfcUse,
  watch: watchUse('Apple Watch '),
  wear: watchUse('Wear OS のウォッチ'),
  menubar: {
    tool: 'Mac のメニューバーに常駐してすぐ使える',
    business: 'Mac で複数ウィンドウを並べて作業できる',
    rpa: 'Mac のメニューバーから自動処理を実行できる',
    assistant: 'Mac のメニューバーから今日のタスクを確認・追加できる',
    media: 'Mac のメニューバーに新着の見出しを出す',
    health: 'Mac のメニューバーから休憩・水分補給を記録できる',
  },
  materialyou: { ...themeUse, ...designUse },
}

// 追加したジャンル（AI アプリ・ストアのカテゴリ由来）での使いどころ。共有の Uses に足す
const extraUse: [string[], Partial<Record<AppType, string>>][] = [
  [['arkit', 'arcore'], { travel: 'カメラを向けた建物・方角に案内を重ねて表示する', food: '料理や盛り付けを AR で実物大に表示する', entertainment: 'ライブ・作品のキャラクターを AR で部屋に出す', lifestyle: '家具を AR で部屋に置いて大きさを確かめる', family: '動物や恐竜を AR で出して学ぶ', sports: 'AR で距離・コースを測って表示する', ai: 'AI が認識した物に説明を AR で重ねる' }],
  [['avfoundation', 'camerax'], { finance: 'レシート・明細を撮って記録する', travel: '旅の写真・看板を撮って記録・翻訳する', food: '料理・食材を撮って記録する', entertainment: 'ライブ・グッズの写真を撮って残す', lifestyle: '部屋・家電・保証書を撮って記録する', family: '子どもの成長の写真を撮って残す', sports: 'フォームの動画を撮って見返す', ai: '撮った写真を AI に渡して解析する' }],
  [['vision', 'mlkit'], { finance: 'レシートの金額・店名を読み取る', travel: '看板・メニューの文字を読み取って翻訳する', food: '食材のバーコード・パッケージを読み取る', entertainment: 'チケットの QR・文字を読み取る', lifestyle: '保証書・説明書の文字を読み取る', family: '学校のお便りの文字を読み取る', sports: '体の動き（ポーズ）を推定してフォームを見る', ai: '端末内で文字・物・顔を認識する' }],
  [['coreml', 'gemini-nano', 'foundationmodels'], { finance: '支出の分類・振り返りを端末内の AI で行う（お金の情報を外に出さない）', travel: '旅程の要約・翻訳を端末内の AI で行う', food: '在庫から献立の提案を端末内の AI で作る', entertainment: '見た作品の感想を端末内の AI で要約する', lifestyle: '家事の予定を端末内の AI で組み立てる', family: '子どもの記録を端末内の AI で要約する（写真・記録を外に出さない）', sports: '練習記録から端末内の AI で改善点を出す', ai: '通信なしで動く端末内の AI として使う' }],
  [['healthkit', 'healthconnect'], { food: '食事・栄養の記録をヘルスケアに書き込む', sports: '運動・心拍・距離を読み書きする', family: '子どもの身長・体重を記録する', lifestyle: '睡眠・歩数から生活のリズムを振り返る', ai: '健康データを AI で要約してアドバイスする' }],
  [['widgetkit', 'glance'], { finance: '今月の残り予算をホーム画面に出す', travel: '旅行までの日数・次の予定をホーム画面に出す', food: '今日の献立・期限が近い食材を出す', entertainment: '次のイベントまでの日数を出す', lifestyle: '今日のゴミ・家事をホーム画面に出す', family: '今日の家族の予定を出す', sports: '今週の運動量・次の試合を出す', ai: 'AI の今日のひとことを出す' }],
  [['liveactivity', 'liveupdates'], { travel: '次の電車・フライトまでの時間をロック画面に出す', food: '注文・配達の状況をロック画面に出す', entertainment: '再生中の曲・ライブの開演までを出す', sports: '試合のスコア・ランの記録をロック画面に出す', family: 'お迎え・帰宅の到着をロック画面に出す', lifestyle: '洗濯・料理のタイマーを出す', finance: '支払い期限までを出す', ai: 'AI の長い処理の進み具合を出す' }],
  [['fgservice', 'bgtasks'], { travel: '移動中の位置を記録し続ける', sports: 'ランニング中の位置・時間を記録し続ける', entertainment: '音楽・配信をバックグラウンドで再生する', food: '配達の状況を追い続ける', family: '見守りの位置を共有し続ける（同意のうえ）', ai: '音声の文字起こしを続ける' }],
  [['appintents', 'appfunctions'], { finance: '声で支出を記録する', travel: '声で旅程・次の予定を確認する', food: '声で調理の次の手順に進む', entertainment: '声で再生・プレイリストを操作する', lifestyle: '声で家電・家事のメモを操作する', family: '声で育児の記録を付ける', sports: '声で練習・計測を始める', ai: 'Siri・ショートカットから AI の機能を呼ぶ' }],
  [['pencilkit'], { food: 'レシピに手書きのメモを書き込む', entertainment: 'ファンアート・歌詞を手書きする', family: '子どもが文字・絵を手書きで練習する', sports: '作戦ボードに手書きで書き込む', travel: '旅のしおりに手書きで書き込む', ai: '手書きを AI が読み取って整える' }],
  [['applepay', 'gpay'], { finance: '割り勘・会費の支払いをする', travel: '宿・チケットの予約を支払う', food: '注文・テイクアウトを支払う', entertainment: 'チケット・有料配信・投げ銭を支払う', lifestyle: '家事代行・修理の依頼を支払う', family: '習い事・シッターの予約を支払う', sports: '施設の予約・大会の参加費を支払う', ai: 'AI の利用回数を増やす有料プランを買う' }],
  [['siwa', 'credman'], { finance: 'ログインして家計簿を端末間で同期する', travel: 'ログインして旅程を仲間と共有する', food: 'ログインしてレシピ・注文履歴を残す', entertainment: 'ログインして視聴履歴・会員特典を使う', lifestyle: 'ログインして家族と家事を共有する', family: 'ログインして家族のグループに参加する', sports: 'ログインしてチームに参加する', ai: 'ログインして AI の会話履歴・利用回数を管理する' }],
  [['corenfc', 'nfc'], { finance: '交通系 IC などの残高を読み取る（対応カードのみ）', travel: '観光地の NFC タグで解説を開く', food: 'テーブルの NFC タグで注文画面を開く', entertainment: 'NFC のチケット・グッズを読み取る', lifestyle: '家の NFC タグで家事の記録を付ける', family: 'NFC タグで登校・帰宅を記録する', sports: 'NFC タグで練習の出席を取る', ai: 'NFC タグから AI の決まった処理を呼ぶ' }],
  [['watch', 'wear'], { finance: 'ウォッチで支出をすぐ記録する', travel: 'ウォッチで乗り換え・旅程の通知を受ける', food: 'ウォッチで調理タイマーを確認する', entertainment: 'ウォッチで再生を操作する', lifestyle: 'ウォッチで家事の完了を記録する', family: 'ウォッチで授乳・睡眠を記録する', sports: 'ウォッチで心拍・距離を記録する', ai: 'ウォッチから声で AI に質問する' }],
  [['menubar'], { finance: 'Mac で家計の表とグラフを並べて見る', travel: 'Mac で旅程と地図を並べて計画する', entertainment: 'Mac のメニューバーで再生を操作する', ai: 'Mac のメニューバーから AI をすぐ呼ぶ', food: 'Mac で献立と買い物リストを並べて編集する' }],
  [['materialyou'], { finance: '壁紙に合わせた色でアプリ全体を表示する', travel: '壁紙に合わせた色でアプリ全体を表示する', food: '壁紙に合わせた色でアプリ全体を表示する', entertainment: '壁紙に合わせた色でアプリ全体を表示する', lifestyle: '壁紙に合わせた色でアプリ全体を表示する', family: '壁紙に合わせた色でアプリ全体を表示する', sports: '壁紙に合わせた色でアプリ全体を表示する', ai: '壁紙に合わせた色でアプリ全体を表示する' }],
  [['spritekit'], { family: '子ども向けの学習をキャラクターのアニメーションで見せる', entertainment: '演出・エフェクトを付ける', ai: 'AI が作ったキャラクターを動かす' }],
  [['gamecenter', 'playgames'], { sports: '運動の記録をランキングで競う', family: '学習の記録を実績で見せる', entertainment: 'クイズ大会のランキングを出す' }],
  [['metal', 'vulkan'], { entertainment: '動画・映像のエフェクトを GPU で処理する', ai: '端末内の AI の推論を GPU で速くする' }],
]
extraUse.push(
  [['widgetkit', 'glance'], { devtools: 'CI・デプロイ・エラーの件数をホーム画面に出す' }],
  [['liveactivity', 'liveupdates'], { devtools: 'ビルド・デプロイ・エージェントの実行の進み具合をロック画面に出す' }],
  [['appintents', 'appfunctions'], { devtools: 'Siri・ショートカットからビルドの確認やエージェントへの指示を出す' }],
  [['siwa', 'credman'], { devtools: 'ログインして設定・プロンプトを端末間で同期する' }],
  [['watch', 'wear'], { devtools: 'ウォッチでアラート・承認の依頼を受けて、その場で承認する' }],
  [['menubar'], { devtools: 'Mac のメニューバーに CI の状況・エージェントの実行状況を出す' }],
  [['materialyou'], { devtools: '壁紙に合わせた色でアプリ全体を表示する' }],
  [['applepay', 'gpay'], { devtools: '開発者向けの有料プランを購入する' }],
  [['coreml', 'gemini-nano', 'foundationmodels'], { devtools: '端末内の AI モデルの速度・精度を測る' }],
  [['vision', 'mlkit'], { devtools: '画面の写真やエラー画面の文字を読み取る' }],
  [['avfoundation', 'camerax'], { devtools: '不具合の画面を撮ってフィードバックに添える' }],
  [['corenfc', 'nfc'], { devtools: 'NFC タグを読み書きして動作を試す' }],
)
for (const [ids, uses] of extraUse) for (const id of ids) featUse[id] = { ...featUse[id], ...uses }
// ライブラリー・エンジンならではの機能の使いどころ
const fwUse: Record<string, Uses> = {
  'rn-ota': { tool: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', business: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', rpa: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', assistant: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', ai: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', creative: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', media: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', social: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', commerce: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', health: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', game: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', finance: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', travel: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', food: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', entertainment: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', lifestyle: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', family: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', sports: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る', devtools: 'お知らせ・画面の小さな修正を、ストアの審査を待たずに配る' },
  'rn-web': { tool: '同じコードで Web 版も出して、URL を共有できるようにする', business: 'PC のブラウザからも同じ画面で作業できる', rpa: '同じコードで Web 版も出して、URL を共有できるようにする', assistant: '同じコードで Web 版も出して、URL を共有できるようにする', ai: '同じコードで Web 版も出して、URL を共有できるようにする', creative: '同じコードで Web 版も出して、URL を共有できるようにする', media: '同じコードで Web 版も出して、URL を共有できるようにする', social: '同じコードで Web 版も出して、URL を共有できるようにする', commerce: 'Web のお店とアプリを同じコードで出す', health: '同じコードで Web 版も出して、URL を共有できるようにする', game: '同じコードで Web 版も出して、URL を共有できるようにする', finance: '同じコードで Web 版も出して、URL を共有できるようにする', travel: '同じコードで Web 版も出して、URL を共有できるようにする', food: '同じコードで Web 版も出して、URL を共有できるようにする', entertainment: '同じコードで Web 版も出して、URL を共有できるようにする', lifestyle: '同じコードで Web 版も出して、URL を共有できるようにする', family: '同じコードで Web 版も出して、URL を共有できるようにする', sports: '同じコードで Web 版も出して、URL を共有できるようにする', devtools: 'ブラウザからも同じ管理画面を開ける' },
  'rn-reanimated': { tool: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', business: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', rpa: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', assistant: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', ai: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', creative: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', media: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', social: '投稿をスワイプで切り替える', commerce: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', health: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', game: 'カードやコマをドラッグして動かす', finance: 'グラフを指でなぞって金額を見る', travel: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', food: '手順をスワイプでめくる', entertainment: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', lifestyle: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', family: '子ども向けにボタンを弾むように動かす', sports: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする', devtools: 'スワイプ・ドラッグ・アニメーションで気持ちよく操作できるようにする' },
  'rn-skia': { tool: 'グラフ・図・エフェクトを自由に描く', business: 'グラフ・図・エフェクトを自由に描く', rpa: 'グラフ・図・エフェクトを自由に描く', assistant: 'グラフ・図・エフェクトを自由に描く', ai: 'グラフ・図・エフェクトを自由に描く', creative: 'お絵かき・エフェクトを GPU で描く', media: 'グラフ・図・エフェクトを自由に描く', social: 'グラフ・図・エフェクトを自由に描く', commerce: 'グラフ・図・エフェクトを自由に描く', health: '記録のグラフを描く', game: '2D の描画・エフェクトを描く', finance: '支出のグラフを滑らかに描く', travel: 'グラフ・図・エフェクトを自由に描く', food: 'グラフ・図・エフェクトを自由に描く', entertainment: 'グラフ・図・エフェクトを自由に描く', lifestyle: 'グラフ・図・エフェクトを自由に描く', family: 'グラフ・図・エフェクトを自由に描く', sports: '作戦ボード・コースを描く', devtools: 'グラフ・図・エフェクトを自由に描く' },
  'rn-expo-ai': { ai: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', assistant: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', tool: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', creative: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', business: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', media: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', social: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', health: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', finance: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', travel: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', food: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', family: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', devtools: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', commerce: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', lifestyle: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', sports: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', entertainment: 'AI の答えを少しずつ表示するチャット・提案の画面を作る', rpa: 'AI の答えを少しずつ表示するチャット・提案の画面を作る' },
  'fl-paint': { tool: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', business: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', rpa: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', assistant: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', ai: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', creative: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', media: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', social: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', commerce: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', health: '記録のグラフ・達成のアニメーションを描く', game: 'キャラクター・背景のアニメーションを動かす', finance: 'グラフを両 OS 同じ見た目で描く', travel: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', food: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', entertainment: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', lifestyle: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', family: '子ども向けのキャラクターを動かす', sports: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く', devtools: 'グラフ・図・キャラクターのアニメーションを両 OS 同じ見た目で描く' },
  'fl-flame': { game: '2D のステージ・キャラクター・当たり判定を Flame で作る', entertainment: 'アプリの中にミニゲームを入れる（Flame）', family: 'アプリの中にミニゲームを入れる（Flame）', sports: 'アプリの中にミニゲームを入れる（Flame）', creative: 'アプリの中にミニゲームを入れる（Flame）', health: 'アプリの中にミニゲームを入れる（Flame）', ai: 'アプリの中にミニゲームを入れる（Flame）', social: 'アプリの中にミニゲームを入れる（Flame）', commerce: 'アプリの中にミニゲームを入れる（Flame）', travel: 'アプリの中にミニゲームを入れる（Flame）', food: 'アプリの中にミニゲームを入れる（Flame）', media: 'アプリの中にミニゲームを入れる（Flame）' },
  'fl-web': { tool: 'Web・デスクトップ版も同じコードで出す', business: 'PC のブラウザ・デスクトップでも同じ画面で作業できる', rpa: 'Web・デスクトップ版も同じコードで出す', assistant: 'Web・デスクトップ版も同じコードで出す', ai: 'Web・デスクトップ版も同じコードで出す', creative: 'Web・デスクトップ版も同じコードで出す', media: 'Web・デスクトップ版も同じコードで出す', social: 'Web・デスクトップ版も同じコードで出す', commerce: 'Web・デスクトップ版も同じコードで出す', health: 'Web・デスクトップ版も同じコードで出す', game: 'Web・デスクトップ版も同じコードで出す', finance: 'Web・デスクトップ版も同じコードで出す', travel: 'Web・デスクトップ版も同じコードで出す', food: 'Web・デスクトップ版も同じコードで出す', entertainment: 'Web・デスクトップ版も同じコードで出す', lifestyle: 'Web・デスクトップ版も同じコードで出す', family: 'Web・デスクトップ版も同じコードで出す', sports: 'Web・デスクトップ版も同じコードで出す', devtools: 'デスクトップ版でも同じ画面を使う' },
  'fl-shorebird': { tool: '不具合の修正を、ストアの審査を待たずに配る', business: '不具合の修正を、ストアの審査を待たずに配る', rpa: '不具合の修正を、ストアの審査を待たずに配る', assistant: '不具合の修正を、ストアの審査を待たずに配る', ai: '不具合の修正を、ストアの審査を待たずに配る', creative: '不具合の修正を、ストアの審査を待たずに配る', media: '不具合の修正を、ストアの審査を待たずに配る', social: '不具合の修正を、ストアの審査を待たずに配る', commerce: '不具合の修正を、ストアの審査を待たずに配る', health: '不具合の修正を、ストアの審査を待たずに配る', game: '不具合の修正を、ストアの審査を待たずに配る', finance: '不具合の修正を、ストアの審査を待たずに配る', travel: '不具合の修正を、ストアの審査を待たずに配る', food: '不具合の修正を、ストアの審査を待たずに配る', entertainment: '不具合の修正を、ストアの審査を待たずに配る', lifestyle: '不具合の修正を、ストアの審査を待たずに配る', family: '不具合の修正を、ストアの審査を待たずに配る', sports: '不具合の修正を、ストアの審査を待たずに配る', devtools: '不具合の修正を、ストアの審査を待たずに配る' },
  'fl-genui': { ai: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', assistant: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', tool: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', creative: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', business: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', media: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', social: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', health: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', finance: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', travel: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', food: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', family: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', devtools: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', commerce: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', lifestyle: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', sports: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', entertainment: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする', rpa: 'AI（Gemini など）を呼んで、提案・要約・画面の部品の組み立てをする' },
  'un-arf': { game: 'ステージを机の上に AR で出して遊ぶ', commerce: '商品を AR で部屋に試し置きする', creative: '作品を AR で部屋に置いて撮る', entertainment: 'キャラクターを AR で目の前に出す', travel: '観光地に AR の案内やキャラクターを出す', food: '料理を AR で実物大に出す', family: 'AR の図鑑で動物を目の前に出す', sports: 'AR でフォームのお手本を出す', health: 'AR のお手本を見ながら運動する', media: '記事の模型を AR で出す', lifestyle: '家具を AR で試し置きする' },
  'un-ugs': { game: 'セーブデータ・ランキング・イベントの設定をクラウドで管理する', sports: '記録をクラウドに保存してランキングにする', health: '運動の記録をランキング・実績で競う', family: '学習の記録をクラウドに保存する', entertainment: 'クイズ大会のランキングを出す' },
  'un-netcode': { game: 'オンラインで対戦・協力プレイする', social: 'みんなで同じ空間に集まって遊ぶ', sports: 'オンラインで記録を競う・一緒に練習する', entertainment: 'みんなで同時に参加するクイズ・イベントを開く', family: '家族でオンライン対戦する' },
  'un-ads': { game: 'リワード広告で、無料のまま収益を得る', entertainment: '広告で無料のまま収益を得る', family: '子ども向けに配慮した広告で収益を得る', sports: '広告で無料のまま収益を得る' },
  'un-inference': { game: '敵の動き・手の形の認識を端末内の AI で行う', ai: '自作の AI モデルを端末で動かして試す', creative: '画像の変換を端末内の AI で行う', sports: 'フォームの判定を端末内の AI で行う', health: '運動の姿勢を端末内の AI で判定する' },
  'un-vfx': { game: '魔法・爆発・光のエフェクトを作る', creative: '作品に光・パーティクルの演出を付ける', entertainment: 'ライブ・演出のエフェクトを作る', family: '子ども向けにキラキラした演出を付ける', sports: '得点したときの演出を付ける' },
  'gd-multiplayer': { game: 'オンラインで対戦・協力プレイする', social: 'みんなで同じ部屋に集まって遊ぶ', sports: 'オンラインで記録を競う', family: '家族でオンライン対戦する', entertainment: 'みんなで同時に参加するクイズを開く' },
  'gd-web': { game: 'ブラウザ版も出して URL だけで遊んでもらう', family: '学習ゲームをブラウザでも遊べるようにする', entertainment: 'ブラウザで遊べるミニゲームにする', sports: 'ブラウザで遊べるスポーツゲームにする', health: 'ブラウザでも遊べる運動ゲームにする' },
  'gd-shader': { game: '光・魔法・水などのエフェクトを作る', creative: '絵に光やゆらぎの効果を付ける', entertainment: '演出のエフェクトを作る', family: '子ども向けにキラキラした演出を付ける' },
  'gd-physics': { game: '転がる・積む・ぶつかる 3D の物理で遊ぶ', sports: 'ボールの動きを物理で再現する', family: '積み木・ボール遊びを物理で再現する' },
  'gd-tilemap': { game: 'タイルでステージ・マップを作る', family: '子ども向けの迷路・学習ステージを作る', creative: 'タイルで街・部屋を作る', entertainment: 'すごろく・ボードゲームの盤を作る', sports: 'コート・コースをタイルで作る' },
  'gd-xr': { game: 'XR ヘッドセット向けに遊べるようにする', creative: '空間に作品を並べて見せる', entertainment: 'XR でライブ・作品を体験する', family: 'XR の図鑑で動物を目の前に出す', sports: 'XR で練習する' },
  'kmp-shared': { tool: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', business: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', rpa: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', assistant: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', ai: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', creative: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', media: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', social: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', commerce: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', health: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', game: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', finance: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', travel: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', food: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', entertainment: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', lifestyle: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', family: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', sports: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする', devtools: '通信・保存・計算を Kotlin で 1 回書いて、両 OS で同じ動きにする' },
  'kmp-cmp': { tool: '画面も Compose で書いて、両 OS で同じ画面にする', business: '画面も Compose で書いて、両 OS で同じ画面にする', rpa: '画面も Compose で書いて、両 OS で同じ画面にする', assistant: '画面も Compose で書いて、両 OS で同じ画面にする', ai: '画面も Compose で書いて、両 OS で同じ画面にする', creative: '画面も Compose で書いて、両 OS で同じ画面にする', media: '画面も Compose で書いて、両 OS で同じ画面にする', social: '画面も Compose で書いて、両 OS で同じ画面にする', commerce: '画面も Compose で書いて、両 OS で同じ画面にする', health: '画面も Compose で書いて、両 OS で同じ画面にする', game: 'メニュー・設定画面を Compose で共通にする', finance: '画面も Compose で書いて、両 OS で同じ画面にする', travel: '画面も Compose で書いて、両 OS で同じ画面にする', food: '画面も Compose で書いて、両 OS で同じ画面にする', entertainment: '画面も Compose で書いて、両 OS で同じ画面にする', lifestyle: '画面も Compose で書いて、両 OS で同じ画面にする', family: '画面も Compose で書いて、両 OS で同じ画面にする', sports: '画面も Compose で書いて、両 OS で同じ画面にする', devtools: '画面も Compose で書いて、両 OS で同じ画面にする' },
}
for (const [id, u] of Object.entries(fwUse)) featUse[id] = u


/** 選んだ機能がすべて使えるジャンルか（1 つでも使いどころがなければ ⑧ に出さない） */
export const genreFits = (type: AppType, ids: string[]) => ids.every((id) => featUse[id]?.[type])
/** そのジャンルで使いどころがない機能 */
export const misfits = (type: AppType, ids: string[]) => osFeatures.filter((f) => ids.includes(f.id) && !featUse[f.id]?.[type])

/** 選んだ機能を、そのジャンルのアプリでどう使うか（合わない機能は unused に） */
export function featPlan(type: AppType, ids: string[]): { used: { f: OsFeature; use: string }[]; unused: OsFeature[] } {
  const fs = osFeatures.filter((f) => ids.includes(f.id))
  const used = fs.filter((f) => featUse[f.id]?.[type]).map((f) => ({ f, use: featUse[f.id]![type]! }))
  return { used, unused: fs.filter((f) => !featUse[f.id]?.[type]) }
}
export const shortName = (f: OsFeature) => f.name.replace(/（.*）/, '')
