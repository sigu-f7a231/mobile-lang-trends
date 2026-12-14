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
    id: 'views', langs: ['kotlin', 'java'], stack: 'compose', name: 'XML ビュー（View システム）', desc: '従来の XML レイアウト。既存アプリの保守や、Compose 移行前のプロジェクトで多い',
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
  os: 'ios' | 'android'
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
  { id: 'metal', icon: '🔺', name: 'Metal（高速な 3D・GPU 描画）', desc: 'GPU を直接使う描画・計算。ゲームや画像処理', os: 'ios', types: ['game', 'creative'], mac: true, support: cross({ unity: '◎', godot: '◎', flutter: '△', rn: '△' }) },
  { id: 'spritekit', icon: '👾', name: 'SpriteKit / SceneKit（ゲーム）', desc: 'Apple 純正の 2D / 3D ゲームフレームワーク', os: 'ios', types: ['game'], mac: true, support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'gamecenter', icon: '🏆', name: 'Game Center', desc: 'ランキング・実績・マルチプレイ', os: 'ios', types: ['game'], mac: true, support: cross({ unity: '◎' }) },
  { id: 'arkit', icon: '🕶️', name: 'ARKit（AR）', desc: 'カメラ映像に 3D を重ねる・空間を認識', os: 'ios', feat: 'C', types: ['creative', 'game', 'commerce'], support: cross({ unity: '◎', godot: '○' }) },
  { id: 'avfoundation', icon: '📷', name: 'カメラ制御（AVFoundation）', desc: '撮影・動画・QR 読み取りを細かく制御', os: 'ios', feat: 'C', types: ['creative', 'tool', 'social'], mac: true },
  { id: 'vision', icon: '👁️', name: 'Vision（画像認識・文字認識）', desc: '端末内で顔・文字・物体を認識', os: 'ios', feat: 'A', types: ['tool', 'creative', 'business'], mac: true },
  { id: 'coreml', icon: '🧠', name: 'Core ML / Apple Intelligence', desc: '端末内で AI モデルを動かす・Foundation Models', os: 'ios', feat: 'A', types: ['assistant', 'creative', 'tool'], mac: true },
  { id: 'healthkit', icon: '❤️', name: 'HealthKit', desc: '歩数・心拍・睡眠などヘルスケアのデータ', os: 'ios', types: ['health'] },
  { id: 'widgetkit', icon: '🧩', name: 'ウィジェット（WidgetKit）', desc: 'ホーム画面・ロック画面に情報を表示', os: 'ios', feat: 'B', types: ['tool', 'health', 'assistant', 'media'], mac: true, support: cross({ flutter: '△', rn: '△' }) },
  { id: 'liveactivity', icon: '🏝️', name: 'Live Activities / Dynamic Island', desc: '配達・タイマーなどの進行状況を表示', os: 'ios', feat: 'N', types: ['commerce', 'tool', 'health'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'appintents', icon: '🗣️', name: 'Siri・ショートカット（App Intents）', desc: '声やショートカットからアプリの機能を呼ぶ', os: 'ios', feat: 'B', types: ['assistant', 'tool', 'rpa'], mac: true, support: cross({ flutter: '△', rn: '△' }) },
  { id: 'pencilkit', icon: '✏️', name: 'Apple Pencil（PencilKit）', desc: '手書き・お絵かき（iPad）', os: 'ios', types: ['creative', 'tool'] },
  { id: 'applepay', icon: '💳', name: 'Apple Pay / StoreKit', desc: '支払い・アプリ内課金・サブスク', os: 'ios', feat: 'P', types: ['commerce', 'media'], mac: true },
  { id: 'siwa', icon: '🔐', name: 'Sign in with Apple', desc: 'Apple ID でログイン', os: 'ios', feat: 'L', types: ['social', 'commerce', 'business'], mac: true },
  { id: 'corenfc', icon: '📶', name: 'Core NFC', desc: 'NFC タグ・IC カードの読み取り', os: 'ios', types: ['tool', 'business'] },
  { id: 'watch', icon: '⌚', name: 'Apple Watch アプリ', desc: 'watchOS 用のアプリ・コンプリケーション', os: 'ios', types: ['health', 'tool'], support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'menubar', icon: '🖥️', name: 'メニューバー・複数ウィンドウ（Mac）', desc: 'Mac らしいメニューバー常駐・ウィンドウ管理', os: 'ios', feat: 'B', types: ['tool', 'business', 'rpa'], mac: true, support: { uikit: '○', flutter: '○', rn: '△', kmp: '○', unity: '△', godot: '△' } },
  // ---- Android ----
  { id: 'vulkan', icon: '🔺', name: 'Vulkan / OpenGL ES（高速描画）', desc: 'GPU を直接使う描画。ゲームや画像処理', os: 'android', types: ['game', 'creative'], support: cross({ unity: '◎', godot: '◎', flutter: '△', rn: '△' }) },
  { id: 'playgames', icon: '🏆', name: 'Google Play Games サービス', desc: 'ランキング・実績・セーブデータ同期', os: 'android', types: ['game'], support: cross({ unity: '◎' }) },
  { id: 'arcore', icon: '🕶️', name: 'ARCore（AR）', desc: 'カメラ映像に 3D を重ねる・空間を認識', os: 'android', feat: 'C', types: ['creative', 'game', 'commerce'], support: cross({ unity: '◎', godot: '○' }) },
  { id: 'camerax', icon: '📷', name: 'カメラ制御（CameraX）', desc: '撮影・動画・QR 読み取り', os: 'android', feat: 'C', types: ['creative', 'tool', 'social'] },
  { id: 'mlkit', icon: '👁️', name: 'ML Kit（画像認識・文字認識）', desc: '端末内で顔・文字・バーコードを認識', os: 'android', feat: 'A', types: ['tool', 'creative', 'business'] },
  { id: 'gemini-nano', icon: '🧠', name: 'Gemini Nano（端末内 AI）', desc: '端末内で要約・文章生成（対応機種のみ）', os: 'android', feat: 'A', types: ['assistant', 'tool', 'creative'] },
  { id: 'healthconnect', icon: '❤️', name: 'Health Connect', desc: '歩数・心拍・睡眠などヘルスケアのデータ', os: 'android', types: ['health'] },
  { id: 'glance', icon: '🧩', name: 'ホーム画面ウィジェット（Glance）', desc: 'ホーム画面に情報を表示・操作', os: 'android', feat: 'B', types: ['tool', 'health', 'assistant', 'media'], support: cross({ flutter: '△', rn: '△' }) },
  { id: 'fgservice', icon: '⚙️', name: 'バックグラウンド処理（WorkManager・常駐）', desc: '定期処理・位置記録・音楽再生など', os: 'android', feat: 'B', types: ['rpa', 'tool', 'health', 'media'] },
  { id: 'gpay', icon: '💳', name: 'Google Pay / Play Billing', desc: '支払い・アプリ内課金・サブスク', os: 'android', feat: 'P', types: ['commerce', 'media'] },
  { id: 'credman', icon: '🔐', name: 'Google でログイン（Credential Manager）', desc: 'Google アカウント・パスキーでログイン', os: 'android', feat: 'L', types: ['social', 'commerce', 'business'] },
  { id: 'nfc', icon: '📶', name: 'NFC（読み取り・カードエミュレーション）', desc: 'NFC タグの読み書き・タッチ決済風の機能', os: 'android', types: ['tool', 'business', 'commerce'] },
  { id: 'wear', icon: '⌚', name: 'Wear OS アプリ', desc: 'スマートウォッチ用のアプリ・タイル', os: 'android', types: ['health', 'tool'], support: cross({ flutter: '△', rn: '△', unity: '△', godot: '△' }) },
  { id: 'materialyou', icon: '🎨', name: 'Material You（動的カラー）', desc: '壁紙に合わせてアプリの色が変わる', os: 'android', types: ['tool', 'media', 'social'], support: cross({ flutter: '◎', rn: '△' }) },
]

/** その UI でのその機能の対応 */
export function supportOf(f: OsFeature, ui: UiId): Support | '✕' {
  const native: Record<'ios' | 'android', UiId[]> = { ios: ['swiftui', 'uikit'], android: ['compose', 'views'] }
  if (f.support?.[ui]) return f.support[ui]!
  if (native[f.os].includes(ui)) return '◎'
  if (native[f.os === 'ios' ? 'android' : 'ios'].includes(ui)) return '✕'
  return ui === 'kmp' ? '△' : '○'
}

/** 対象 OS・Apple 端末で出す機能 */
export function featuresFor(t: Target, devices: AppleDevice[]): OsFeature[] {
  const ios = t !== 'android'
  const android = t !== 'ios'
  const onlyMac = ios && devices.length === 1 && devices[0] === 'mac'
  return osFeatures.filter((f) => (f.os === 'ios' ? ios && (!onlyMac || f.mac) && (f.id !== 'menubar' || devices.includes('mac')) && (f.id !== 'pencilkit' || devices.includes('ipad')) : android))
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
  coreml: aiUse('端末内 AI（Core ML）'),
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
  materialyou: themeUse,
}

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
