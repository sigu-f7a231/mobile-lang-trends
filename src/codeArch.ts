// 設計パターン（MV / MVC / MVP / MVVM / MVI / クリーンアーキテクチャ / DDD）とテスト駆動（TDD）の選択、
// およびフレームワークごとのフォルダ・ファイル構成の生成

import { appIdeas, findIdea, type AppIdea } from './appIdeas'
import { appTypes, type Answers } from './appTypes'
import { stackLabel, type StateStack } from './stateMgmt'

export type Pattern = 'single' | 'mv' | 'mvc' | 'mvp' | 'mvvm' | 'mvi' | 'clean' | 'ddd'
export type Org = 'single' | 'main-plus' | 'feature' | 'layer' | 'layer-feature' | 'module' | 'atomic'
export type Process = 'proto' | 'normal' | 'tdd' | 'bdd'

export interface OrgInfo {
  id: Org
  icon: string
  name: string
  short: string
  desc: string
  trend: string
  pros: string[]
  cons: string[]
}
/** フォルダの分け方（主流の開発パターン） */
export const orgInfos: OrgInfo[] = [
  {
    id: 'single', icon: '📄', name: '1 ファイルにまとめる', short: 'フォルダを分けず、設計パターンの役割（View・ViewModel など）を 1 ファイルに書く',
    desc: 'main.dart や ContentView.swift の中にクラスを並べる。役割の分け方は設計パターンのまま、ファイルだけ分けない。',
    trend: '試作・学習・とても小さいアプリで定番',
    pros: ['ファイルを行き来せずに全体が見える', '準備がいらず、すぐ書き始められる'],
    cons: ['数百行を超えると探しにくい', '複数人で同時に編集すると衝突しやすい'],
  },
  {
    id: 'main-plus', icon: '📑', name: 'main ＋ 本体 1 ファイル', short: 'main（起動処理）は薄く残し、アプリの中身を 1 ファイルに切り出して進める',
    desc: 'main.dart → app.dart、MyAppApp.swift → ContentView.swift のように、テンプレートの main から本体を 1 ファイルだけ分ける。大きくなったら機能ごとなどに分けていく出発点。',
    trend: '新規プロジェクトのテンプレートに近い形。試作〜小規模で多い',
    pros: ['起動処理と中身が分かれ、main がすっきりする', 'あとから機能ごと・層ごとへ分けやすい', 'テンプレートからの変更が少ない'],
    cons: ['本体ファイルはすぐ大きくなる', '中規模以上では早めに分け直す必要がある'],
  },
  {
    id: 'feature', icon: '📁', name: '機能ごと（feature-first）', short: '画面・機能の単位でフォルダを切り、その中を層で分ける',
    desc: 'features/todo/ の中に View・ViewModel・Repository をまとめる。機能を足すときはフォルダを 1 つ増やすだけ。',
    trend: '最近の主流（Flutter・React Native・iOS で特に多い）',
    pros: ['1 つの機能の修正が 1 フォルダで完結する', '機能が増えても見通しが良い', '機能単位で削除・移動しやすい'],
    cons: ['機能をまたぐ共通処理の置き場所（core / shared）を決める必要がある'],
  },
  {
    id: 'layer', icon: '🗂️', name: '層ごと（layer-first）', short: 'View・ViewModel・Model など役割の単位でフォルダを切る',
    desc: 'views/・view_models/・repositories/ の下に全機能のファイルが並ぶ。教科書やチュートリアルで多い形。',
    trend: '小規模・学習用で定番',
    pros: ['役割が一目で分かり、覚えやすい', 'ファイルが少ないうちは迷わない'],
    cons: ['機能が増えると 1 フォルダのファイルが多くなる', '1 機能の修正で複数フォルダを行き来する'],
  },
  {
    id: 'layer-feature', icon: '🧱', name: '層の中に機能（layer → feature）', short: 'まず層で分け、各層の中を機能で分ける',
    desc: 'presentation/todo/・domain/todo/・data/todo/ のように、層の境界を最上位で守りつつ機能でも整理する。クリーンアーキテクチャの解説でよく見る形。',
    trend: 'クリーンアーキテクチャを厳密に守るチームで採用',
    pros: ['層の依存ルール（内側に向かう）を守りやすい', '層ごとにレビュー担当を分けやすい'],
    cons: ['1 機能が 3 か所に散らばる', 'フォルダが深くなりがち'],
  },
  {
    id: 'module', icon: '🧩', name: 'マルチモジュール', short: '機能や層をビルド単位（モジュール / パッケージ）に分ける',
    desc: 'feature/todo・core/domain・core/data を別モジュールにする。Android の Now in Android、Swift Package、Flutter の melos、RN のモノレポが代表例。',
    trend: '大規模・チーム開発の主流',
    pros: ['依存の向きをビルドで強制できる', '差分ビルドで速くなる', 'チームごとに担当モジュールを分けられる'],
    cons: ['設定ファイルが増え、最初の準備が重い', '小さなアプリでは手間の方が大きい'],
  },
  {
    id: 'atomic', icon: '⚛️', name: 'アトミックデザイン（UI 部品）', short: 'UI を atoms → molecules → organisms → pages に分け、処理は層で分ける',
    desc: 'ボタン・入力欄などの小さな部品から画面を組み立てる。デザインシステムと一緒に使うことが多い。',
    trend: 'React Native・Web 系で人気。デザイナーと協業するチーム向け',
    pros: ['UI 部品を再利用しやすい', 'デザインシステムと対応が取れる', 'Storybook などで部品単位に確認できる'],
    cons: ['部品をどの階層に置くか迷いやすい', 'ロジックの置き場所は別に決める必要がある'],
  },
]

export interface ProcessInfo {
  id: Process
  icon: string
  name: string
  desc: string
  tree: string
  pros: string[]
  cons: string[]
}
/** 開発の進め方 */
export const processInfos: ProcessInfo[] = [
  {
    id: 'proto', icon: '🚀', name: '試作優先（テストなし）', desc: 'まず動くものを作って触りながら直す。個人開発や検証用のアプリ向け。',
    tree: 'テストファイルは作りません。',
    pros: ['いちばん早く形になる', '仕様が固まっていない段階に向く'], cons: ['作り直しが増えると壊れやすい', '公開後の修正で不具合が出やすい'],
  },
  {
    id: 'normal', icon: '🛠️', name: '実装してからテスト', desc: 'コードを書いたあと、ロジック（ViewModel・UseCase など）にテストを足す。多くのチームの標準。',
    tree: 'ロジックを持つ主なファイルにテストが付きます。',
    pros: ['無理なく始められる', '大事な処理だけ守れる'], cons: ['テストが後回しになりがち'],
  },
  {
    id: 'tdd', icon: '🧪', name: 'テスト駆動（TDD）', desc: '先にテストを書き（Red）→ 通る最小のコードを書き（Green）→ 整理する（Refactor）を繰り返す。',
    tree: 'ロジックを持つファイルごとにテストファイルが付きます。',
    pros: ['設計がテストしやすい形になる', 'リファクタリングを安心してできる'], cons: ['慣れるまで時間がかかる', 'UI の細部には向かない'],
  },
  {
    id: 'bdd', icon: '📝', name: '振る舞い駆動（BDD）', desc: '「Given（前提）/ When（操作）/ Then（結果）」でアプリの振る舞いを先に書き、それを満たすように作る。',
    tree: 'TDD のテストに加えて、機能ごとのシナリオ（Given / When / Then）ファイルが付きます。',
    pros: ['仕様とテストが一致する', '企画・デザイナーとも共有しやすい'], cons: ['シナリオを書く手間が増える', 'ツールの導入が必要'],
  },
]
export type Scale = 'small' | 'medium' | 'large'
/** 0: 不向き / 1: 使える / 2: 相性が良い */
type Fit = 0 | 1 | 2

export interface PatternInfo {
  id: Pattern
  name: string
  short: string
  desc: string
  flow: string
  pros: string[]
  cons: string[]
  /** 規模ごとの必要度 */
  need: Record<Scale, Fit>
}

export const patterns: PatternInfo[] = [
  {
    id: 'single', name: '1 ファイル構成', short: 'Single File',
    desc: 'エントリーファイル 1 つに画面・状態・処理をすべて書く。プロトタイプ、学習、ハッカソン、1 画面だけの小さなツール向け',
    flow: '1 ファイル（UI + 状態 + 処理）',
    pros: ['ファイルを行き来せずに全体が見える', '準備ゼロですぐ作り始められる', '学習・試作・検証に最適'],
    cons: ['目安として 300〜500 行を超えると読みにくくなる', '機能追加・テスト・チーム開発には向かない（育ったら MV / MVVM へ分割）'],
    need: { small: 2, medium: 0, large: 0 },
  },
  {
    id: 'mv', name: 'MV', short: 'Model-View',
    desc: 'View が Model（監視可能なデータとロジック）を直接参照する最小構成。SwiftUI の Apple サンプルや React のフック中心の書き方がこれに近い',
    flow: 'View ⇄ Model',
    pros: ['ファイルが最も少なく、すぐ作れる', 'フレームワーク標準の書き方に近い'],
    cons: ['画面が増えるとロジックが View や Model に散らばる', 'ロジック単体のテストがしにくい'],
    need: { small: 2, medium: 1, large: 0 },
  },
  {
    id: 'mvc', name: 'MVC', short: 'Model-View-Controller',
    desc: 'Controller が入力を受けて Model を更新し、View に反映する古典的な構成。UIKit や Unity でよく使われる',
    flow: '入力 → Controller → Model → View',
    pros: ['考え方が単純で教材が多い', 'Unity の MonoBehaviour と相性が良い'],
    cons: ['Controller が肥大化しやすい（Massive View Controller）', '宣言的 UI（SwiftUI / Compose / Flutter）とは噛み合いにくい'],
    need: { small: 2, medium: 1, large: 0 },
  },
  {
    id: 'mvp', name: 'MVP', short: 'Model-View-Presenter',
    desc: 'Presenter が View のインターフェース越しに表示を指示する。View を差し替えてテストしやすい',
    flow: 'View → Presenter → Model / Presenter → View（インターフェース経由）',
    pros: ['Presenter を単体テストしやすい', 'Unity の UI 実装で定番'],
    cons: ['インターフェースが増えて記述量が多い', '宣言的 UI では MVVM の方が自然'],
    need: { small: 1, medium: 1, large: 1 },
  },
  {
    id: 'mvvm', name: 'MVVM', short: 'Model-View-ViewModel',
    desc: 'ViewModel が画面の状態とロジックを持ち、View は状態を監視して表示するだけ。Flutter・Android の公式ガイドが採用',
    flow: 'View ⇄（監視）ViewModel → Repository → Model / API・DB',
    pros: ['宣言的 UI と最も相性が良い', 'ViewModel を単体テストできる', '公式ドキュメント・サンプルが豊富'],
    cons: ['小さな画面では ViewModel を作るのが手間'],
    need: { small: 1, medium: 2, large: 1 },
  },
  {
    id: 'mvi', name: 'MVI', short: 'Model-View-Intent',
    desc: 'ユーザー操作を Intent（イベント）として受け、Reducer が新しい State を作る一方向データフロー。Bloc・Redux・TCA がこの考え方',
    flow: 'View → Intent → Store（Reducer）→ State → View',
    pros: ['状態の変化が 1 方向で追いやすい', 'バグの再現・テストがしやすい'],
    cons: ['Intent / State の定義が多く記述量が増える'],
    need: { small: 0, medium: 2, large: 1 },
  },
  {
    id: 'clean', name: 'クリーンアーキテクチャ', short: 'Presentation / Domain / Data',
    desc: 'UI（Presentation）・業務ルール（Domain）・データ取得（Data）の 3 層に分け、Domain が他に依存しないようにする。中身の画面側は MVVM や MVI を使う',
    flow: 'Presentation（View・ViewModel）→ Domain（UseCase・Entity）← Data（Repository 実装・API・DB）',
    pros: ['API や DB を差し替えても業務ルールが影響を受けない', '層ごとにテストでき、大人数でも破綻しにくい'],
    cons: ['ファイル数が多く、小さなアプリでは過剰', '層の境界の判断に経験が必要'],
    need: { small: 0, medium: 1, large: 2 },
  },
  {
    id: 'ddd', name: 'ドメイン駆動設計（DDD）', short: 'Domain-Driven Design',
    desc: '業務の言葉（ドメイン）をそのままコードにする設計。エンティティ・値オブジェクト・集約・リポジトリで業務ルールを表現する。在庫・予約・EC など業務ルールが複雑なアプリ向け',
    flow: 'Presentation → Application（ユースケース）→ Domain（エンティティ・値オブジェクト・集約）← Infrastructure（DB・API）',
    pros: ['複雑な業務ルールを正しく表現・変更しやすい', '開発者と業務担当者が同じ言葉で話せる'],
    cons: ['学習コストが高く、業務ルールの少ないアプリには過剰', 'モバイル単体より API サーバー側で使われることが多い'],
    need: { small: 0, medium: 0, large: 2 },
  },
]

/** フレームワークごとの相性と、公式・定番の補足 */
export const stackFit: Record<StateStack, Record<Pattern, Fit>> = {
  flutter: { single: 2, mv: 1, mvc: 1, mvp: 0, mvvm: 2, mvi: 2, clean: 2, ddd: 1 },
  rn: { single: 2, mv: 2, mvc: 0, mvp: 0, mvvm: 1, mvi: 2, clean: 1, ddd: 1 },
  swiftui: { single: 2, mv: 2, mvc: 0, mvp: 0, mvvm: 2, mvi: 1, clean: 1, ddd: 1 },
  compose: { single: 2, mv: 1, mvc: 0, mvp: 0, mvvm: 2, mvi: 2, clean: 2, ddd: 1 },
  kmp: { single: 1, mv: 0, mvc: 0, mvp: 0, mvvm: 2, mvi: 2, clean: 2, ddd: 1 },
  unity: { single: 1, mv: 1, mvc: 2, mvp: 2, mvvm: 1, mvi: 0, clean: 1, ddd: 1 },
  godot: { single: 2, mv: 2, mvc: 1, mvp: 1, mvvm: 0, mvi: 0, clean: 0, ddd: 0 },
  web: { single: 2, mv: 2, mvc: 1, mvp: 0, mvvm: 1, mvi: 1, clean: 1, ddd: 1 },
}

const officialNote: Partial<Record<StateStack, Partial<Record<Pattern, string>>>> = {
  flutter: { single: '`flutter create` 直後の状態（main.dart 1 つ）', mvvm: 'Flutter 公式アーキテクチャガイドの構成', mvi: 'Bloc がこの考え方' },
  compose: { mvvm: 'Android 公式アーキテクチャガイドの構成', clean: '公式ガイドの「ドメイン層（任意）」を加えた形', mvi: 'Orbit MVI などで実装' },
  kmp: { mvvm: 'KMP 対応の AndroidX ViewModel で共通化', mvi: 'Orbit MVI / Decompose' },
  swiftui: { single: 'Xcode の新規プロジェクトに近い状態', mv: 'Apple のサンプルコードに近い書き方', mvvm: '@Observable の ViewModel で実装', mvi: 'TCA がこの考え方' },
  rn: { single: 'Expo の blank テンプレート（App.tsx 1 つ）', mv: 'コンポーネント + フックの標準的な書き方', mvi: 'Redux Toolkit がこの考え方' },
  unity: { mvc: 'Unity 公式の設計パターン解説でも紹介', mvp: 'Unity 公式の設計パターン解説でも紹介' },
  godot: { mv: 'シーン + スクリプトの標準的な作り方' },
}

/** パターンごとに相性の良い状態管理 */
export const pairs: Record<Pattern, Partial<Record<StateStack, string>>> = {
  single: { flutter: 'StatefulWidget + setState', rn: 'useState', swiftui: '@State', compose: 'remember + mutableStateOf', kmp: 'remember', unity: 'MonoBehaviour のフィールド', godot: 'ノードのプロパティ', web: 'モジュール内の変数' },
  mv: { flutter: 'StatefulWidget / ChangeNotifier', rn: 'useState / Zustand', swiftui: '@Observable の Model を View が直接参照', compose: 'remember / 状態ホルダークラス', unity: 'MonoBehaviour のフィールド', godot: 'ノードのプロパティ + シグナル', web: 'Zustand（vanilla）' },
  mvc: { flutter: 'ChangeNotifier を Controller に', rn: '—（あまり使われない）', unity: 'ScriptableObject + C# イベント', godot: 'シグナル', web: 'DOM イベント + クラス' },
  mvp: { unity: 'R3 で Model の変化を Presenter が購読', godot: 'シグナル', flutter: '—', rn: '—' },
  mvvm: { flutter: 'ChangeNotifier / Riverpod', rn: 'カスタムフック（useXxxViewModel）+ Zustand / TanStack Query', swiftui: '@Observable の ViewModel', compose: 'ViewModel + StateFlow', kmp: 'AndroidX ViewModel（KMP）+ StateFlow', unity: 'R3 の ReactiveProperty', web: 'Zustand' },
  mvi: { flutter: 'Bloc', rn: 'Redux Toolkit', swiftui: 'TCA', compose: 'Orbit MVI', kmp: 'Orbit MVI / Decompose', web: 'Zustand（reducer 風）' },
  clean: { flutter: 'Riverpod（DI も兼ねる）/ Bloc + get_it', rn: 'Zustand + TanStack Query + 依存の注入', swiftui: '@Observable + 依存の注入（Factory など）', compose: 'ViewModel + StateFlow + Hilt', kmp: 'ViewModel + Koin', unity: 'VContainer + R3', web: 'Zustand' },
  ddd: { flutter: 'Riverpod / Bloc', rn: 'Zustand + TanStack Query', swiftui: '@Observable / TCA', compose: 'ViewModel + Hilt', kmp: 'ViewModel + Koin', unity: 'VContainer + MessagePipe', web: 'Zustand' },
}

const testTools: Record<StateStack, string> = {
  flutter: 'flutter_test + mocktail（Widget テストは testWidgets）',
  rn: 'Jest + React Native Testing Library',
  swiftui: 'Swift Testing / XCTest',
  compose: 'JUnit + MockK + Turbine（Flow のテスト）+ Compose UI Test',
  kmp: 'kotlin.test + Turbine（commonTest で iOS / Android 共通に実行）',
  unity: 'Unity Test Framework（Edit Mode / Play Mode）',
  godot: 'GUT（Godot Unit Test）',
  web: 'Vitest',
}

// ---------------- 規模・おすすめ度 ----------------

export const scaleInfo: Record<Scale, { label: string; desc: string }> = {
  small: { label: '小規模', desc: '画面数が少なく 1 人で作る' },
  medium: { label: '中規模', desc: 'ログイン・通信・複数画面で状態を共有' },
  large: { label: '大規模', desc: '業務ルールが複雑・チーム開発・長期運用' },
}

export function guessScale(a: Answers, dynamic: boolean): Scale {
  const idea = findIdea(a.idea)
  if (idea?.scale === '拡張') return 'large'
  if (a.purpose === 'public' && (a.appType === 'business' || a.appType === 'commerce')) return 'large'
  return dynamic ? 'medium' : 'small'
}

export type CaLevel = '◎ おすすめ' | '○ 候補' | '△ 不向き'

const uiHeavy = (st: StateStack) => st === 'rn' || st === 'web' || st === 'flutter'
/** フォルダの分け方と、規模・フレームワークの相性 */
export function orgLevel(o: Org, st: StateStack, scale: Scale): CaLevel {
  const game = st === 'unity' || st === 'godot'
  switch (o) {
    case 'single': return scale === 'small' ? '○ 候補' : '△ 不向き'
    case 'main-plus': return scale === 'small' ? '○ 候補' : '△ 不向き'
    case 'feature': return scale === 'small' ? '○ 候補' : '◎ おすすめ'
    case 'layer': return scale === 'small' ? '◎ おすすめ' : scale === 'medium' ? '○ 候補' : '△ 不向き'
    case 'layer-feature': return scale === 'small' ? '△ 不向き' : '○ 候補'
    case 'module': return scale === 'large' && !game ? '◎ おすすめ' : scale === 'small' ? '△ 不向き' : '○ 候補'
    case 'atomic': return game ? '△ 不向き' : uiHeavy(st) && scale !== 'small' ? '○ 候補' : scale === 'small' ? '△ 不向き' : '○ 候補'
  }
}
export function bestOrg(st: StateStack, scale: Scale): Org {
  return orgInfos.find((o) => orgLevel(o.id, st, scale).startsWith('◎'))?.id ?? 'feature'
}
export function processLevel(p: Process, scale: Scale, business: boolean): CaLevel {
  switch (p) {
    case 'proto': return scale === 'small' && !business ? '◎ おすすめ' : scale === 'large' ? '△ 不向き' : '○ 候補'
    case 'normal': return scale === 'medium' || (scale === 'small' && business) ? '◎ おすすめ' : '○ 候補'
    case 'tdd': return scale === 'large' ? '◎ おすすめ' : '○ 候補'
    case 'bdd': return scale === 'large' && business ? '○ 候補' : scale === 'small' ? '△ 不向き' : '○ 候補'
  }
}
export function bestProcess(scale: Scale, business: boolean): Process {
  return processInfos.find((p) => processLevel(p.id, scale, business).startsWith('◎'))?.id ?? 'normal'
}

export function patternLevel(p: Pattern, stack: StateStack, scale: Scale): CaLevel {
  const info = patterns.find((x) => x.id === p)!
  const score = info.need[scale] * 2 + stackFit[stack][p]
  return score >= 5 ? '◎ おすすめ' : score >= 3 ? '○ 候補' : '△ 不向き'
}

/** 自動のおすすめ。1 ファイル構成は「あえて選ぶ」ものなので自動選択からは外す */
export function bestPattern(stacks: StateStack[], scale: Scale): Pattern {
  const score = (p: PatternInfo) => stacks.reduce((sum, st) => sum + p.need[scale] * 2 + stackFit[st][p.id], 0)
  return [...patterns].filter((p) => p.id !== 'single').sort((x, y) => score(y) - score(x))[0].id
}

// ---------------- 設計ごとに向くアプリ ----------------

/** アプリ案に向く設計パターン（規模とジャンルから判定） */
/** 案ごとの必須機能（ideaFilter から渡す。循環 import を避けるため） */
let reqOf: (i: AppIdea) => string[] = () => []
export const setRequiredFeatures = (fn: (i: AppIdea) => string[]): void => {
  reqOf = fn
}
/** 業務ルール（在庫・予約・決済・精算など）が中心になるジャンル */
const RULE_TYPES = new Set(['business', 'commerce', 'finance'])

/**
 * その案に向く設計。規模だけでなく、案が扱うもの（データ・通信・同期・リアルタイム・業務ルール）で決める
 * - 1 ファイル：保存も通信もない、1 画面で終わる案
 * - MV / MVC：画面と手元のデータだけ
 * - MVVM：通信・ログイン・端末内 DB など、画面の外のデータを読み書きする
 * - MVI：リアルタイム更新・チャットなど、状態が次々に変わる
 * - MVP：ゲーム（エンジンの UI）と、OS の画面部品を差し替えてテストしたい OS 連携
 * - クリーンアーキテクチャ：データの出どころが複数（通信＋端末内＋ログインなど）
 * - DDD：決済・在庫・予約・精算など業務ルールが中心（ゲームは課金アイテム・交換などの経済）
 * 機能を入れなくても、編集の状態が複雑（MVI）・計算のルールが中心（DDD）・ウィジェットなど複数の画面（MVP）・
 * オフライン同期や書き出し（クリーン）なら、その設計に向くとみなす
 */
/** 機能がなくても、アプリの中身から設計の向き不向きが決まる手がかり */
const STATE_RE = /状態|エディター|編集|ウィザード|手順を進め|元に戻す|進行|ステップごと|下書き/
const RULE_RE = /ルール|精算|在庫|残高|予約|規則|料金|点数の計算|締め|期限の計算|割り当て/
const VIEWS_RE = /ウィジェット|ウォッチ|複数の画面|ロック画面|画面を差し替/
const LAYER_RE = /オフライン|同期|インポート|エクスポート|バックアップ|書き出し|複数のデータ/

export function suitedPatterns(i: AppIdea): Pattern[] {
  const req = reqOf(i)
  const has = (f: string) => req.includes(f)
  const t = `${i.name} ${i.desc} ${i.hint}`
  const notTrial = i.scale !== 'お試し'
  const midUp = i.scale === '中規模' || i.scale === '拡張'
  const data = ['L', 'X', 'O', 'R'].filter(has).length
  const out = new Set<Pattern>()
  const game = i.type === 'game' && i.kind !== 'tool'
  if (game) {
    if (i.scale === 'お試し' || i.scale === '小規模') out.add('single').add('mvc')
    if (i.scale !== 'お試し') out.add('mvp')
    if (i.scale === '中規模') out.add('mvc')
    if (has('R') || (notTrial && STATE_RE.test(t))) out.add('mvi')
    if (i.scale === '拡張' || (has('L') && data >= 2) || (midUp && LAYER_RE.test(t))) out.add('clean')
    // 課金アイテム・交換などゲーム内の経済のルールがある
    if ((has('P') && (has('L') || i.scale === '拡張')) || (midUp && RULE_RE.test(t))) out.add('ddd')
    return [...out]
  }
  if (i.scale === 'お試し') out.add('single').add('mv')
  if (i.scale === '小規模') {
    out.add('mv').add('mvc')
    if (!data) out.add('single')
  }
  if (i.scale === '中規模' && data <= 1) out.add('mv')
  // 通信のない中規模は、UIKit / Android View の定番どおり MVC でもまとまる
  if (i.scale === '中規模' && data === 0) out.add('mvc')
  if ((i.scale === '小規模' && (has('X') || has('L'))) || i.scale === '中規模' || (i.scale === '拡張' && data <= 2)) out.add('mvvm')
  if (has('R') || (i.type === 'social' && i.scale !== 'お試し' && i.scale !== '小規模') || (notTrial && STATE_RE.test(t))) out.add('mvi')
  if ((has('B') || VIEWS_RE.test(t)) && notTrial) out.add('mvp')
  if (i.scale === '拡張' || (i.scale === '中規模' && (data >= 2 || LAYER_RE.test(t)))) out.add('clean')
  const rules = has('P') || (RULE_TYPES.has(i.type) && i.scale !== 'お試し' && i.scale !== '小規模')
  if ((rules && (i.scale === '拡張' || (i.scale === '中規模' && (has('L') || has('P'))))) || (midUp && RULE_RE.test(t))) out.add('ddd')
  return [...out]
}

export function ideasForPattern(p: Pattern): AppIdea[] {
  return appIdeas.filter((i) => suitedPatterns(i).includes(p))
}

/** 設計に向くアプリをカテゴリ別にまとめた HTML */
export function suitedAppsHtml(p: Pattern): string {
  const list = ideasForPattern(p)
  const groups = appTypes
    .map((t) => ({ t, ideas: list.filter((i) => i.type === t.id) }))
    .filter((g) => g.ideas.length)
  return `
    <div class="rounded-xl border border-white/10 bg-white/5 p-4">
      <p class="text-sm font-semibold text-white">この設計に向くアプリ（${list.length} 件・カテゴリ別）</p>
      <div class="mt-3 space-y-3">
        ${groups
          .map(
            (g) => `
          <div>
            <p class="text-xs text-slate-400">${g.t.icon} ${g.t.label}</p>
            <div class="mt-1.5 flex flex-wrap gap-1.5">${g.ideas
              .map((i) => `<span class="rounded-full bg-black/30 px-2.5 py-1 text-xs text-slate-200 ring-1 ring-white/10">${i.icon} ${i.name}<span class="ml-1 text-[10px] text-slate-500">${i.scale}</span></span>`)
              .join('')}</div>
          </div>`,
          )
          .join('')}
      </div>
    </div>`
}

// ---------------- ファイル構成の生成 ----------------

type Kind = 'view' | 'logic' | 'model' | 'data'

interface Role {
  /** 層フォルダ（snake_case の単語） */
  layer: string[]
  /** ファイル名の接尾辞（snake_case）。空ならエンティティ名そのもの */
  suffix: string
  kind: Kind
  test: boolean
  comment: string
}

const roles: Record<Pattern, Role[]> = {
  single: [],
  mv: [
    { layer: ['views'], suffix: 'view', kind: 'view', test: false, comment: 'View：表示と入力' },
    { layer: ['models'], suffix: '', kind: 'model', test: false, comment: 'Model：データ' },
    { layer: ['models'], suffix: 'store', kind: 'logic', test: true, comment: 'Model（監視可能）：状態とロジック' },
  ],
  mvc: [
    { layer: ['views'], suffix: 'view', kind: 'view', test: false, comment: 'View：表示' },
    { layer: ['controllers'], suffix: 'controller', kind: 'logic', test: true, comment: 'Controller：入力を受けて Model を更新' },
    { layer: ['models'], suffix: '', kind: 'model', test: true, comment: 'Model：データとルール' },
  ],
  mvp: [
    { layer: ['views'], suffix: 'view', kind: 'view', test: false, comment: 'View：表示（Presenter の指示で更新）' },
    { layer: ['views'], suffix: 'view_contract', kind: 'logic', test: false, comment: 'View のインターフェース（テストで差し替え）' },
    { layer: ['presenters'], suffix: 'presenter', kind: 'logic', test: true, comment: 'Presenter：表示ロジック' },
    { layer: ['models'], suffix: '', kind: 'model', test: true, comment: 'Model：データとルール' },
  ],
  mvvm: [
    { layer: ['views'], suffix: 'view', kind: 'view', test: false, comment: 'View：状態を監視して表示' },
    { layer: ['view_models'], suffix: 'view_model', kind: 'logic', test: true, comment: 'ViewModel：画面の状態とロジック' },
    { layer: ['models'], suffix: '', kind: 'model', test: false, comment: 'Model：データ' },
    { layer: ['repositories'], suffix: 'repository', kind: 'data', test: true, comment: 'Repository：API・DB からの取得をまとめる' },
  ],
  mvi: [
    { layer: ['views'], suffix: 'view', kind: 'view', test: false, comment: 'View：State を表示し Intent を送る' },
    { layer: ['stores'], suffix: 'intent', kind: 'logic', test: false, comment: 'Intent：ユーザー操作の種類' },
    { layer: ['stores'], suffix: 'state', kind: 'model', test: false, comment: 'State：画面の状態（不変）' },
    { layer: ['stores'], suffix: 'store', kind: 'logic', test: true, comment: 'Store / Reducer：Intent → 新しい State' },
    { layer: ['repositories'], suffix: 'repository', kind: 'data', test: true, comment: 'Repository：データ取得' },
  ],
  clean: [
    { layer: ['presentation', 'views'], suffix: 'view', kind: 'view', test: false, comment: 'View' },
    { layer: ['presentation', 'view_models'], suffix: 'view_model', kind: 'logic', test: true, comment: 'ViewModel：UseCase を呼び状態を公開' },
    { layer: ['domain', 'entities'], suffix: '', kind: 'model', test: true, comment: 'Entity：業務データ（他に依存しない）' },
    { layer: ['domain', 'use_cases'], suffix: 'use_case', kind: 'logic', test: true, comment: 'UseCase：1 つの業務処理' },
    { layer: ['domain', 'repositories'], suffix: 'repository', kind: 'logic', test: false, comment: 'Repository インターフェース（Domain が定義）' },
    { layer: ['data', 'repositories'], suffix: 'repository_impl', kind: 'data', test: true, comment: 'Repository 実装' },
    { layer: ['data', 'data_sources'], suffix: 'remote_data_source', kind: 'data', test: false, comment: 'API 呼び出し' },
    { layer: ['data', 'data_sources'], suffix: 'local_data_source', kind: 'data', test: false, comment: '端末内 DB' },
    { layer: ['data', 'models'], suffix: 'dto', kind: 'data', test: false, comment: 'DTO：API・DB の形式 ⇄ Entity 変換' },
  ],
  ddd: [
    { layer: ['presentation', 'views'], suffix: 'view', kind: 'view', test: false, comment: 'View' },
    { layer: ['presentation', 'view_models'], suffix: 'view_model', kind: 'logic', test: true, comment: 'ViewModel' },
    { layer: ['application'], suffix: 'application_service', kind: 'logic', test: true, comment: 'アプリケーションサービス：ユースケースの実行' },
    { layer: ['domain', 'model'], suffix: '', kind: 'model', test: true, comment: 'エンティティ / 集約ルート：業務ルールを持つ' },
    { layer: ['domain', 'model'], suffix: 'id', kind: 'model', test: true, comment: '値オブジェクト：ID・数量・金額など' },
    { layer: ['domain', 'services'], suffix: 'domain_service', kind: 'logic', test: true, comment: 'ドメインサービス：エンティティに置けないルール' },
    { layer: ['domain', 'repositories'], suffix: 'repository', kind: 'logic', test: false, comment: 'リポジトリ（インターフェース）' },
    { layer: ['infrastructure', 'persistence'], suffix: 'repository_impl', kind: 'data', test: true, comment: 'リポジトリ実装（DB）' },
    { layer: ['infrastructure', 'api'], suffix: 'api_client', kind: 'data', test: false, comment: '外部 API' },
  ],
}

const words = (s: string) => s.split('_').filter(Boolean)
const pascal = (s: string) => words(s).map((w) => w[0].toUpperCase() + w.slice(1)).join('')
const camel = (s: string) => {
  const p = pascal(s)
  return p ? p[0].toLowerCase() + p.slice(1) : p
}
const kebab = (s: string) => words(s).join('-')
const lowerJoin = (s: string) => words(s).join('')
const join = (...parts: string[]) => parts.filter(Boolean).join('_')

interface Conv {
  root: string
  featuresDir: string
  folder: (w: string) => string
  files: (feature: string, r: Role) => string[]
  entry: string[]
  core: string[]
  test: (dir: string, file: string) => string | null
}

const viewWord: Record<StateStack, string> = { flutter: 'page', rn: 'screen', swiftui: 'view', compose: 'screen', kmp: 'screen', unity: 'view', godot: 'view', web: 'view' }

function conv(stack: StateStack): Conv {
  const v = (r: Role) => (r.kind === 'view' ? viewWord[stack] : r.suffix)
  switch (stack) {
    case 'flutter':
      return {
        root: 'lib', featuresDir: 'features', folder: (w) => w,
        files: (f, r) => [`${join(f, v(r))}.dart`],
        entry: ['lib/main.dart', 'lib/app.dart'],
        core: ['lib/core/network/api_client.dart', 'lib/core/di/providers.dart'],
        test: (dir, file) => `${dir.replace(/^lib/, 'test')}/${file.replace(/\.dart$/, '_test.dart')}`,
      }
    case 'rn':
      return {
        root: 'src', featuresDir: 'features', folder: kebab,
        files: (f, r) =>
          r.kind === 'view' ? [`${pascal(join(f, 'screen'))}.tsx`] : r.suffix === 'view_model' ? [`use${pascal(join(f, 'view_model'))}.ts`] : [`${camel(join(f, r.suffix))}.ts`],
        entry: ['App.tsx', 'app.json'],
        core: ['src/lib/apiClient.ts', 'src/lib/queryClient.ts'],
        test: (dir, file) => `${dir}/${file.replace(/\.(tsx?)$/, '.test.$1')}`,
      }
    case 'swiftui':
      return {
        root: 'MyApp', featuresDir: 'Features', folder: (w) => (w === 'api' ? 'API' : pascal(w)),
        files: (f, r) => [`${pascal(join(f, v(r)))}.swift`],
        entry: ['MyApp/MyAppApp.swift'],
        core: ['MyApp/Core/Network/APIClient.swift', 'MyApp/Core/DI/Dependencies.swift'],
        test: (_dir, file) => `MyAppTests/${file.replace(/\.swift$/, 'Tests.swift')}`,
      }
    case 'compose':
    case 'kmp': {
      const root = stack === 'compose' ? 'app/src/main/java/com/example/myapp' : 'shared/src/commonMain/kotlin/com/example/myapp'
      const testRoot = stack === 'compose' ? 'app/src/test/java/com/example/myapp' : 'shared/src/commonTest/kotlin/com/example/myapp'
      return {
        root, featuresDir: 'feature', folder: (w) => (w === 'views' ? 'ui' : lowerJoin(w)),
        files: (f, r) => [`${pascal(join(f, v(r)))}.kt`],
        entry: stack === 'compose' ? [`${root}/MainActivity.kt`] : [`${root}/App.kt`, 'composeApp/', 'iosApp/'],
        core: [`${root}/core/network/ApiClient.kt`, `${root}/di/AppModule.kt`],
        test: (dir, file) => `${dir.replace(root, testRoot)}/${file.replace(/\.kt$/, 'Test.kt')}`,
      }
    }
    case 'unity':
      return {
        root: 'Assets/Scripts', featuresDir: 'Features', folder: pascal,
        // C# のインターフェースは I から始める慣習
        files: (f, r) => [r.suffix === 'view_contract' ? `I${pascal(join(f, 'view'))}.cs` : `${pascal(join(f, v(r)))}.cs`],
        entry: ['Assets/Scenes/Main.unity', 'Assets/Prefabs/'],
        core: ['Assets/Scripts/Core/GameLifetimeScope.cs', 'Assets/Scripts/Core/SaveDataService.cs'],
        test: (_dir, file) => `Assets/Tests/EditMode/${file.replace(/\.cs$/, 'Tests.cs')}`,
      }
    case 'godot':
      return {
        root: '', featuresDir: 'features', folder: (w) => w,
        files: (f, r) => (r.kind === 'view' ? [`${join(f, 'view')}.tscn`, `${join(f, 'view')}.gd`] : [`${join(f, r.suffix)}.gd`]),
        entry: ['project.godot', 'main.tscn'],
        core: ['autoload/game_state.gd', 'autoload/save_manager.gd'],
        test: (_dir, file) => (file.endsWith('.gd') ? `test/unit/test_${file}` : null),
      }
    case 'web':
      return {
        root: 'src', featuresDir: 'features', folder: kebab,
        files: (f, r) => [r.kind === 'view' ? `${pascal(join(f, 'view'))}.ts` : `${camel(join(f, r.suffix))}.ts`],
        entry: ['index.html', 'src/main.ts'],
        core: ['src/lib/storage.ts'],
        test: (dir, file) => `${dir}/${file.replace(/\.ts$/, '.test.ts')}`,
      }
  }
}

/** マルチモジュールのときの各モジュールのソースの場所 */
function moduleRoot(stack: StateStack, mod: string): string {
  const [head, ...rest] = words(mod)
  const tail = rest.join('_')
  switch (stack) {
    case 'flutter': return `packages/${mod}/lib/src`
    case 'rn':
    case 'web': return `packages/${kebab(mod)}/src`
    case 'swiftui': return `Packages/${pascal(mod)}/Sources/${pascal(mod)}`
    case 'compose': return `${head}/${tail}/src/main/java/com/example/${head}/${lowerJoin(tail)}`
    case 'kmp': return `${head}/${tail}/src/commonMain/kotlin/com/example/${head}/${lowerJoin(tail)}`
    case 'unity': return `Assets/Modules/${pascal(mod)}/Scripts`
    case 'godot': return `modules/${mod}`
  }
}
const moduleTestDir = (stack: StateStack, dir: string) =>
  stack === 'godot'
    ? `${dir}/tests`
    : dir.replace('/lib/src', '/test').replace('/src/main/', '/src/test/').replace('commonMain', 'commonTest').replace('/Sources/', '/Tests/').replace('/Scripts', '/Tests')
const moduleConfig: Record<StateStack, Entry[]> = {
  flutter: [{ path: 'melos.yaml', comment: 'パッケージをまとめて管理' }],
  rn: [{ path: 'package.json', comment: 'workspaces でパッケージをまとめる' }],
  web: [{ path: 'package.json', comment: 'workspaces でパッケージをまとめる' }],
  swiftui: [{ path: 'Packages/', comment: '機能ごとの Swift Package' }],
  compose: [{ path: 'settings.gradle.kts', comment: 'モジュールの一覧（include）' }],
  kmp: [{ path: 'settings.gradle.kts', comment: 'モジュールの一覧（include）' }],
  unity: [{ path: 'Assets/Modules/', comment: '各フォルダに .asmdef（Assembly Definition）' }],
  godot: [{ path: 'modules/', comment: 'シーン・スクリプトをまとまりごとに' }],
}
/** 画面（プレゼンテーション）側の層か */
const presentationLayer = (r: Role) => r.kind === 'view' || ['views', 'view_models', 'presenters', 'controllers', 'presentation', 'stores'].includes(r.layer[0])
const atomicFile: Record<StateStack, (n: string) => string> = {
  flutter: (n) => `${n}.dart`, rn: (n) => `${pascal(n)}.tsx`, web: (n) => `${pascal(n)}.ts`, swiftui: (n) => `${pascal(n)}.swift`,
  compose: (n) => `${pascal(n)}.kt`, kmp: (n) => `${pascal(n)}.kt`, unity: (n) => `${pascal(n)}.cs`, godot: (n) => `${n}.tscn`,
}
/** main ＋ 本体 1 ファイル：起動ファイルと、切り出した本体ファイル */
const mainPlus: Record<StateStack, { entry: string[]; body: (f: string) => string; test: (f: string) => string }> = {
  flutter: { entry: ['lib/main.dart', 'pubspec.yaml'], body: () => 'lib/app.dart', test: () => 'test/app_test.dart' },
  rn: { entry: ['index.js', 'app.json'], body: () => 'App.tsx', test: () => '__tests__/App.test.tsx' },
  web: { entry: ['index.html', 'src/main.ts'], body: () => 'src/app.ts', test: () => 'src/app.test.ts' },
  swiftui: { entry: ['MyApp/MyAppApp.swift'], body: () => 'MyApp/ContentView.swift', test: () => 'MyAppTests/ContentViewTests.swift' },
  compose: {
    entry: ['app/src/main/java/com/example/myapp/MainActivity.kt', 'app/build.gradle.kts'],
    body: (f) => `app/src/main/java/com/example/myapp/${pascal(join(f, 'app'))}.kt`,
    test: (f) => `app/src/test/java/com/example/myapp/${pascal(join(f, 'app'))}Test.kt`,
  },
  kmp: {
    entry: ['composeApp/src/androidMain/kotlin/MainActivity.kt', 'composeApp/src/iosMain/kotlin/MainViewController.kt', 'iosApp/'],
    body: () => 'composeApp/src/commonMain/kotlin/App.kt',
    test: () => 'composeApp/src/commonTest/kotlin/AppTest.kt',
  },
  unity: { entry: ['Assets/Scenes/Main.unity', 'Assets/Scripts/Bootstrap.cs'], body: () => 'Assets/Scripts/Game.cs', test: () => 'Assets/Tests/EditMode/GameTests.cs' },
  godot: { entry: ['project.godot', 'main.tscn', 'main.gd'], body: () => 'game.gd', test: () => 'test/unit/test_game.gd' },
}

/** BDD のシナリオファイル */
const bddFile: Record<StateStack, (f: string) => string> = {
  flutter: (f) => `test/features/${f}.feature`, rn: (f) => `e2e/features/${kebab(f)}.feature`, web: (f) => `e2e/features/${kebab(f)}.feature`,
  swiftui: (f) => `MyAppTests/Specs/${pascal(f)}Spec.swift`, compose: (f) => `app/src/test/java/com/example/myapp/specs/${pascal(f)}Spec.kt`,
  kmp: (f) => `shared/src/commonTest/kotlin/com/example/myapp/specs/${pascal(f)}Spec.kt`, unity: (f) => `Assets/Tests/Specs/${pascal(f)}Spec.cs`,
  godot: (f) => `test/specs/test_${f}_spec.gd`,
}

/** アプリ案から、構成例に使う機能名（英語・snake_case）を決める */
const featureByIdea: Record<string, string> = {
  todo: 'todo', memo: 'memo', quiz: 'quiz', chat: 'chat', yonkoma: 'comic', 'illust-gen': 'illustration', inventory: 'inventory',
  stock: 'stock_item', reservation: 'reservation', 'ai-secretary': 'assistant_chat', rss: 'article', 'news-ai': 'article',
  kakeibo: 'expense', flashcard: 'flashcard', workout: 'workout', ec: 'product', 'mobile-order': 'order', 'photo-sns': 'post',
}
const featureByType: Record<string, string> = {
  tool: 'note', assistant: 'task', business: 'order', rpa: 'automation', creative: 'artwork', media: 'article',
  social: 'post', commerce: 'product', health: 'record', game: 'stage', ai: 'ai_chat',
  finance: 'transaction', travel: 'trip', food: 'recipe', entertainment: 'track', lifestyle: 'chore', family: 'child_record', sports: 'match', devtools: 'build_job',
}

export function featureName(a: Answers | null): string {
  if (!a) return 'todo'
  return (a.idea && featureByIdea[a.idea]) || featureByType[a.appType] || 'item'
}

interface Entry {
  path: string
  comment?: string
}

/** 1 ファイル構成：画面・状態・処理をすべて書くファイルと、TDD のときのテスト */
const singleFile: Record<StateStack, { main: string; config: string[]; test: string }> = {
  flutter: { main: 'lib/main.dart', config: ['pubspec.yaml'], test: 'test/widget_test.dart' },
  rn: { main: 'App.tsx', config: ['app.json', 'package.json'], test: 'App.test.tsx' },
  swiftui: { main: 'MyApp/MyAppApp.swift', config: [], test: 'MyAppTests/MyAppTests.swift' },
  compose: { main: 'app/src/main/java/com/example/myapp/MainActivity.kt', config: ['app/build.gradle.kts'], test: 'app/src/test/java/com/example/myapp/MainActivityTest.kt' },
  kmp: { main: 'composeApp/src/commonMain/kotlin/App.kt', config: ['iosApp/'], test: 'composeApp/src/commonTest/kotlin/AppTest.kt' },
  unity: { main: 'Assets/Scripts/GameController.cs', config: ['Assets/Scenes/Main.unity'], test: 'Assets/Tests/EditMode/GameControllerTests.cs' },
  godot: { main: 'main.gd', config: ['project.godot', 'main.tscn'], test: 'test/unit/test_main.gd' },
  web: { main: 'src/main.ts', config: ['index.html'], test: 'src/main.test.ts' },
}

export function buildEntries(stack: StateStack, pattern: Pattern, org: Org, process: Process, scale: Scale, feature: string): Entry[] {
  if (org === 'main-plus' && pattern !== 'single') {
    const m = mainPlus[stack]
    const names = [...new Set(roles[pattern].map((r) => r.comment.split('：')[0]))]
    return [
      ...m.entry.map((p) => ({ path: p, comment: p.endsWith('/') || /\.(ya?ml|json|kts|godot|unity|tscn|html)$/.test(p) ? '設定・起動まわり' : 'main：起動処理だけ（本体を呼ぶ）' })),
      { path: m.body(feature), comment: `本体：${names.join('・')} をここにまとめて書く` },
      ...(process !== 'proto' ? [{ path: m.test(feature), comment: 'テスト（本体）' }] : []),
      ...(process === 'bdd' ? [{ path: bddFile[stack](feature), comment: 'シナリオ：Given / When / Then' }] : []),
    ]
  }
  if (pattern === 'single' || org === 'single') {
    const sf = singleFile[stack]
    const names = [...new Set(roles[pattern].map((r) => r.comment.split('：')[0]))]
    return [
      { path: sf.main, comment: pattern === 'single' || !names.length ? 'ここに画面・状態・処理をすべて書く' : `ここに ${names.join('・')} をまとめて書く` },
      ...sf.config.map((f) => ({ path: f, comment: f.endsWith('/') ? '' : '設定・シーンなど' })),
      ...(process !== 'proto' ? [{ path: sf.test, comment: 'テスト（1 ファイル）' }] : []),
    ]
  }
  const tdd = process !== 'proto'
  const c = conv(stack)
  const out: Entry[] = c.entry.map((p) => ({ path: p, comment: 'エントリーポイント' }))
  if (scale !== 'small') out.push(...c.core.map((p) => ({ path: p, comment: '共通処理（通信・DI など）' })))
  if (org === 'module') out.push(...moduleConfig[stack])
  if (org === 'atomic') {
    const ui = [c.root, c.folder('ui')].filter(Boolean).join('/')
    out.push(
      { path: `${ui}/atoms/${atomicFile[stack]('primary_button')}`, comment: 'Atom：ボタンなど最小の部品' },
      { path: `${ui}/molecules/${atomicFile[stack]('search_field')}`, comment: 'Molecule：部品の組み合わせ' },
      { path: `${ui}/organisms/${atomicFile[stack](`${feature}_list`)}`, comment: 'Organism：画面の一区画' },
      { path: `${ui}/templates/${atomicFile[stack]('list_layout')}`, comment: 'Template：画面の骨組み' },
    )
  }

  const features: [string, Role[]][] = [
    [feature, roles[pattern]],
    // 2 つ目の機能（設定画面）で、フォルダの分け方の違いが見えるようにする
    ['settings', roles[pattern].filter((r) => r.kind === 'view' || r.suffix === 'view_model' || r.suffix === 'store' || r.suffix === 'presenter' || r.suffix === 'controller')],
  ]
  const tests: Entry[] = []
  for (const [f, rs] of features) {
    for (const r of rs) {
      const layer = r.layer.map(c.folder)
      let parts: string[] = []
      let mod = ''
      switch (org) {
        case 'feature': parts = [c.root, c.featuresDir, c.folder(f), ...layer]; break
        case 'layer': parts = [c.root, ...layer]; break
        case 'layer-feature': parts = [c.root, ...layer, c.folder(f)]; break
        case 'atomic': parts = r.kind === 'view' ? [c.root, c.folder('ui'), c.folder('pages')] : [c.root, ...layer]; break
        case 'module': {
          // 画面側は機能モジュール、それ以外は層ごとの共通モジュール（Now in Android 型）
          const pres = presentationLayer(r)
          mod = pres ? `feature_${f}` : `core_${r.layer[0]}`
          const rest = pres ? r.layer.filter((x) => x !== 'presentation') : r.layer.slice(1)
          parts = [moduleRoot(stack, mod), ...rest.map(c.folder)]
          break
        }
      }
      const dir = parts.filter(Boolean).join('/')
      // 「実装してからテスト」は ViewModel・UseCase など主なロジックだけ
      const wantTest = tdd && r.test && (process !== 'normal' || r.kind === 'logic')
      for (const file of c.files(f, r)) {
        out.push({ path: `${dir}/${file}`, comment: r.comment })
        if (wantTest) {
          const t = mod ? c.test(`${c.root}/x`, file)?.split('/').pop() : c.test(dir, file)
          if (t) tests.push({ path: mod ? `${moduleTestDir(stack, dir)}/${t}` : t, comment: `テスト：${r.comment.split('：')[0]}` })
        }
      }
    }
  }
  if (process === 'bdd') tests.push({ path: bddFile[stack](feature), comment: 'シナリオ：Given / When / Then' })
  return [...out, ...tests]
}

interface TreeNode {
  children: Map<string, TreeNode>
  comment?: string
  dir: boolean
}

/** パスの一覧を ├── └── 形式のツリー文字列にする */
export function renderTree(rootLabel: string, entries: Entry[]): string {
  const root: TreeNode = { children: new Map(), dir: true }
  for (const e of entries) {
    const parts = e.path.replace(/\/$/, '').split('/')
    let node = root
    parts.forEach((part, i) => {
      if (!node.children.has(part)) node.children.set(part, { children: new Map(), dir: i < parts.length - 1 || e.path.endsWith('/') })
      node = node.children.get(part)!
      if (i === parts.length - 1 && e.comment) node.comment = e.comment
    })
  }
  const lines: string[] = [rootLabel]
  const walk = (node: TreeNode, prefix: string) => {
    // フォルダを先に、同じ種類どうしは追加した順（役割の順）のまま
    const kids = [...node.children.entries()].sort(([, a], [, b]) => (a.dir === b.dir ? 0 : a.dir ? -1 : 1))
    kids.forEach(([name, child], i) => {
      const last = i === kids.length - 1
      const label = `${name}${child.dir ? '/' : ''}`
      lines.push(`${prefix}${last ? '└── ' : '├── '}${label}${child.comment ? `  ‹${child.comment}›` : ''}`)
      walk(child, prefix + (last ? '    ' : '│   '))
    })
  }
  walk(root, '')
  return lines.join('\n')
}

// ---------------- 状態と表示 ----------------

export interface CaState {
  stacks: StateStack[]
  pattern: Pattern
  org: Org
  process: Process
  scale: Scale
}

export function initCa(stacks: StateStack[], scale: Scale, process: Process = 'normal'): CaState {
  return { stacks, pattern: bestPattern(stacks, scale), org: bestOrg(stacks[0], scale), process, scale }
}

export const orgName = (o: Org) => orgInfos.find((x) => x.id === o)!.name
export const processName = (p: Process) => processInfos.find((x) => x.id === p)!.name

export function caSummary(s: CaState): string {
  const p = patterns.find((x) => x.id === s.pattern)!
  if (s.pattern === 'single') return `${p.name} ／ ${processName(s.process)}`
  return `${p.name}（${orgName(s.org)}）／ ${processName(s.process)}`
}

const levelColor = (l: CaLevel) => (l.startsWith('◎') ? 'text-emerald-300' : l.startsWith('○') ? 'text-sky-300' : 'text-amber-300')
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function chip(attr: string, value: string, label: string, on: boolean): string {
  return `<button type="button" ${attr}="${value}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
    on ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
  }">${label}</button>`
}

/**
 * 設計パターン・フォルダの分け方・TDD・規模を選ぶ UI と、ファイル構成ツリー。
 * tabs を渡すとフレームワーク切り替えタブを表示（単独セクション用）。
 * クリックは data-ca-pattern / data-ca-org / data-ca-process / data-ca-scale / data-ca-stack で受け取る。
 */
export interface CaMarks {
  pattern?: Pattern
  org?: Org
  process?: Process
}
const markTag = '<span class="ml-1 rounded-full bg-emerald-400 px-1.5 py-0.5 text-[10px] font-semibold text-slate-900">選択中（ステップ）</span>'

export function caHtml(s: CaState, feature: string, tabs?: StateStack[], lockPattern = false, marks: CaMarks = {}, lockOrg = false): string {
  const p = patterns.find((x) => x.id === s.pattern)!
  const levelFor = (pt: Pattern): CaLevel => {
    const ls = s.stacks.map((st) => patternLevel(pt, st, s.scale))
    return ls.includes('△ 不向き') ? '△ 不向き' : ls.includes('○ 候補') ? '○ 候補' : '◎ おすすめ'
  }

  const tabHtml = tabs
    ? `<div class="flex flex-wrap gap-2">${tabs
        .map(
          (t) => `<button type="button" data-ca-stack="${t}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
            s.stacks.includes(t) ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
          }">${stackLabel[t]}</button>`,
        )
        .join('')}</div>`
    : ''

  const patternChips = patterns
    .map((pt) => {
      const lv = levelFor(pt.id)
      const on = pt.id === s.pattern
      return `<button type="button" data-ca-pattern="${pt.id}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
        on ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }"><span class="${on ? '' : levelColor(lv)}">${lv.slice(0, 1)}</span> ${pt.name}${marks.pattern === pt.id ? markTag : ''}</button>`
    })
    .join('')

  const perStack = s.stacks
    .map((st) => {
      const lv = patternLevel(s.pattern, st, s.scale)
      const official = officialNote[st]?.[s.pattern]
      const pair = pairs[s.pattern][st]
      const tree = renderTree(`my_app/  （${stackLabel[st]}）`, buildEntries(st, s.pattern, s.org, s.process, s.scale, feature))
      return `
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <p class="font-bold text-white">${stackLabel[st]}</p>
          <span class="text-xs font-semibold ${levelColor(lv)}">${lv}</span>
          ${official ? `<span class="rounded-full bg-sky-500/15 px-2 py-0.5 text-xs text-sky-200 ring-1 ring-sky-500/30">${official}</span>` : ''}
        </div>
        ${pair ? `<p class="mt-1 text-xs text-slate-400">相性の良い状態管理：<span class="text-slate-200">${pair}</span></p>` : ''}
        ${s.process !== 'proto' ? `<p class="mt-1 text-xs text-slate-400">テストツール：<span class="text-slate-200">${testTools[st]}</span></p>` : ''}
        <pre class="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 text-xs leading-relaxed text-slate-200">${esc(tree)}</pre>
      </div>`
    })
    .join('')

  return `
    <div class="space-y-5">
      ${tabHtml}
      <div>
        <p class="text-sm font-semibold text-slate-300">アプリの規模</p>
        <div class="mt-2 flex flex-wrap gap-2">${(Object.keys(scaleInfo) as Scale[])
          .map((sc) => chip('data-ca-scale', sc, `${scaleInfo[sc].label}<span class="ml-1 text-[10px] opacity-70">${scaleInfo[sc].desc}</span>`, sc === s.scale))
          .join('')}</div>
      </div>
      <div>
        <p class="text-sm font-semibold text-slate-300">設計パターン <span class="font-normal text-slate-500">${lockPattern ? '（⑩ で選んだもの。変えるときは上の ⑩ から）' : '（印は規模とフレームワークとの相性から判定）'}</span></p>
        ${lockPattern ? '' : `<div class="mt-2 flex flex-wrap gap-2">${patternChips}</div>`}
        <div class="mt-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
          <p class="font-bold text-white">${p.name} <span class="text-xs font-normal text-slate-400">${p.short}</span></p>
          <p class="mt-1 text-slate-300">${p.desc}</p>
          <p class="mt-2 rounded-lg bg-black/30 px-3 py-2 font-mono text-xs text-amber-200">${p.flow}</p>
          <div class="mt-3 grid gap-3 text-xs sm:grid-cols-2">
            <ul class="space-y-1">${p.pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
            <ul class="space-y-1">${p.cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
      ${suitedAppsHtml(s.pattern)}
      ${orgProcessHtml(s, lockOrg, marks)}
      <div class="space-y-6">${perStack}</div>
    </div>`
}

/** フォルダの分け方・開発の進め方。lock のときはステップで決めたものの説明だけ */
function orgProcessHtml(s: CaState, lock: boolean, marks: CaMarks): string {
  const o = orgInfos.find((x) => x.id === s.org)!
  const pr = processInfos.find((x) => x.id === s.process)!
  const st = s.stacks[0]
  const detail = (pros: string[], cons: string[]) => `<div class="mt-2 grid gap-2 text-xs sm:grid-cols-2">
      <ul class="space-y-1">${pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
      <ul class="space-y-1">${cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
    </div>`
  const orgChips = orgInfos
    .map((x) => {
      const lv = orgLevel(x.id, st, s.scale)
      return `<button type="button" data-ca-org="${x.id}" class="rounded-full px-3 py-1.5 text-sm transition ${
        x.id === s.org ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }"><span class="${x.id === s.org ? '' : levelColor(lv)}">${lv.slice(0, 1)}</span> ${x.icon} ${x.name}${marks.org === x.id ? markTag : ''}</button>`
    })
    .join('')
  const procChips = processInfos
    .map((x) => `<button type="button" data-ca-process="${x.id}" class="rounded-full px-3 py-1.5 text-sm transition ${
      x.id === s.process ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
    }">${x.icon} ${x.name}${marks.process === x.id ? markTag : ''}</button>`)
    .join('')
  const note = (step: string) => (lock ? `<span class="font-normal text-slate-500">（${step} で選んだもの。変えるときは上の ${step} から）</span>` : '')
  return `<div class="grid gap-4 lg:grid-cols-2">
      <div>
        <p class="text-sm font-semibold text-slate-300">フォルダの分け方 ${note('⑪')}</p>
        ${lock ? '' : `<div class="mt-2 flex flex-wrap gap-2 ${s.pattern === 'single' ? 'pointer-events-none opacity-40' : ''}">${orgChips}</div>`}
        <div class="mt-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
          ${
            s.pattern === 'single'
              ? '<p class="text-slate-300">1 ファイル構成ではフォルダを分けません。</p>'
              : `<p class="font-bold text-white">${o.icon} ${o.name}${marks.org === o.id ? markTag : ''}</p>
          <p class="mt-1 text-xs text-sky-200">📈 ${o.trend}</p>
          <p class="mt-1 text-slate-300">${o.desc}</p>${detail(o.pros, o.cons)}`
          }
        </div>
      </div>
      <div>
        <p class="text-sm font-semibold text-slate-300">開発の進め方 ${note('⑫')}</p>
        ${lock ? '' : `<div class="mt-2 flex flex-wrap gap-2">${procChips}</div>`}
        <div class="mt-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
          <p class="font-bold text-white">${pr.icon} ${pr.name}${marks.process === pr.id ? markTag : ''}</p>
          <p class="mt-1 text-slate-300">${pr.desc}</p>
          <p class="mt-1 text-xs text-slate-400">🌳 ${pr.tree}</p>${detail(pr.pros, pr.cons)}
        </div>
      </div>
    </div>`
}

/** ステップ用：選んだフォルダの分け方のツリー */
export function orgTreeHtml(st: StateStack, pattern: Pattern, org: Org, process: Process, scale: Scale, feature: string): string {
  return `<pre class="overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 text-xs leading-relaxed text-slate-200">${esc(
    renderTree(`my_app/  （${stackLabel[st]}）`, buildEntries(st, pattern, org, process, scale, feature)),
  )}</pre>`
}

/** ステップ用：選択肢のカード（⭐ おすすめ・相性・選択中） */
export function stepOrgHtml(st: StateStack, scale: Scale, chosen: Org | undefined): string {
  const rec = bestOrg(st, scale)
  const list = [...orgInfos].sort((a, b) => (a.id === rec ? -1 : b.id === rec ? 1 : 0))
  return `<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${list
    .map((o) => {
      const lv = orgLevel(o.id, st, scale)
      return stepChoice('org', o.id, `${o.icon} ${o.name}`, lv, `${o.short}。📈 ${o.trend}`, o.id === chosen, o.id === rec)
    })
    .join('')}</div>`
}
export function stepProcessHtml(scale: Scale, business: boolean, chosen: Process | undefined): string {
  const rec = bestProcess(scale, business)
  return `<div class="grid gap-2 sm:grid-cols-2">${processInfos
    .map((p) => stepChoice('process', p.id, `${p.icon} ${p.name}`, processLevel(p.id, scale, business), `${p.desc} ${p.tree}`, p.id === chosen, p.id === rec))
    .join('')}</div>`
}
function stepChoice(key: string, value: string, name: string, lv: CaLevel, why: string, on: boolean, rec: boolean): string {
  return `<button type="button" data-q="${key}" data-v="${value}" class="relative rounded-xl border p-3 text-left text-sm transition ${
    on ? 'border-amber-300 bg-amber-300/15 ring-1 ring-amber-300' : 'border-white/10 bg-white/5 hover:bg-white/10'
  }">
    <p class="flex items-center justify-between gap-2"><span class="font-semibold text-white">${name}</span><span class="shrink-0 text-xs font-semibold ${levelColor(lv)}">${lv}</span></p>
    ${rec ? '<p class="mt-1 inline-block rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">⭐ おすすめ</p>' : ''}
    <p class="mt-1 text-xs text-slate-400">${why}</p>
  </button>`
}

/** クリックを state に反映。処理したら新しい state、無関係なら null */
export function handleCaClick(target: HTMLElement, s: CaState): CaState | null {
  const get = (attr: string) => target.closest<HTMLElement>(`[${attr}]`)?.getAttribute(attr) ?? null
  const pattern = get('data-ca-pattern')
  if (pattern) return { ...s, pattern: pattern as Pattern }
  const org = get('data-ca-org')
  if (org) return { ...s, org: org as Org }
  const process = get('data-ca-process')
  if (process) return { ...s, process: process as Process }
  const scale = get('data-ca-scale')
  if (scale) return { ...s, scale: scale as Scale, pattern: bestPattern(s.stacks, scale as Scale) }
  const stack = get('data-ca-stack')
  if (stack) return { ...s, stacks: [stack as StateStack] }
  return null
}
