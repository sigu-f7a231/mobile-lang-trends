// 言語・フレームワークごとの状態管理の候補（標準機能とトレンドのライブラリ）と、静的／動的アプリでの向き不向き

import { findIdea } from './appIdeas'
import { standardOnly } from './libPref'
import { usesAi, type Answers, type Stack } from './appTypes'

export type StateStack = 'flutter' | 'rn' | 'swiftui' | 'compose' | 'kmp' | 'unity' | 'godot' | 'web'
export type Complexity = 'static' | 'dynamic'
export type Origin = 'standard' | 'library'
export type Trend = '主流' | '上昇中' | '定番' | '安定' | '縮小・注意'
/** 0: 不向き / 1: 使える / 2: 最適 */
type Fit = 0 | 1 | 2

export interface StateOption {
  id: string
  stack: StateStack
  name: string
  origin: Origin
  trend: Trend
  fit: Record<Complexity, Fit>
  /** 状態を持たない表示用の部品（状態の置き場所ではないので、自動のおすすめ選択からは外す） */
  presentational?: boolean
  desc: string
  pros: string[]
  cons: string[]
}

export const stackLabel: Record<StateStack, string> = {
  flutter: 'Flutter（Dart）',
  rn: 'React Native（TypeScript）',
  swiftui: 'SwiftUI（iOS）',
  compose: 'Jetpack Compose（Android）',
  kmp: 'Kotlin Multiplatform',
  unity: 'Unity（C#）',
  godot: 'Godot',
  web: 'Web / PWA（TypeScript）',
}

/** フレームワークごとの補足説明（候補一覧の上に表示） */
export const stackNote: Partial<Record<StateStack, string>> = {
  rn: 'React では、useState などで値を持つコンポーネントと、props を表示するだけの「純粋な」コンポーネントに分けて考えます。状態は必要な所（親かストア）にだけ置き、表示部品は props だけで作るのが公式の考え方です（昔の「クラス = 状態あり / 関数 = 状態なし」という区分は、フックの登場で関数コンポーネントに統一されました）。',
  swiftui: 'SwiftUI の View は構造体で、@State などのプロパティラッパーを持つ View が状態を持ち、let プロパティだけの View は状態を持ちません。状態は「信頼できる唯一の情報源（source of truth）」に 1 か所だけ置き、子には値か @Binding で渡すのが Apple の基本方針です。',
  compose: 'Compose 公式ドキュメントでは Composable を「ステートフル」と「ステートレス」に分け、状態を呼び出し元に引き上げる「状態ホイスティング」でステートレスにするのを推奨しています。',
  kmp: 'Compose Multiplatform で UI も共有する場合は Compose と同じくステートフル／ステートレスに分かれます。UI を SwiftUI にする場合は SwiftUI 側の区分（@State を持つ View / 持たない View）に従います。',
  unity: 'Unity には「状態を持つ／持たない」という公式の区分はありません。状態はコンポーネント（MonoBehaviour）や ScriptableObject に持たせます。',
  godot: 'Godot には「状態を持つ／持たない」という公式の区分はありません。状態はノードのプロパティや Autoload に持たせます。',
  flutter:
    'Flutter 公式では Widget が「StatelessWidget（状態を持たない）」と「StatefulWidget（状態を持つ）」の 2 種類に分かれます。見た目の部品は Stateless で作り、変化する値だけを Stateful や状態管理ライブラリに持たせるのが基本です。ライブラリを使う場合も、Riverpod は ConsumerWidget / ConsumerStatefulWidget、Bloc は BlocBuilder のように、この 2 種類と組み合わせて使います。',
}

/** おすすめ技術（Stack）から、状態管理を選ぶ対象のフレームワーク */
export const stateStacksOf: Record<Stack, StateStack[]> = {
  flutter: ['flutter'],
  rn: ['rn'],
  swift: ['swiftui'],
  kotlin: ['compose'],
  native2: ['swiftui', 'compose'],
  kmp: ['kmp', 'swiftui'],
  unity: ['unity'],
  godot: ['godot'],
  web: ['web'],
}

export const complexityInfo: Record<Complexity, { label: string; desc: string; examples: string }> = {
  static: {
    label: '静的なアプリ',
    desc: '表示や入力が中心で、画面ごとの状態が小さい。サーバーとのやり取りが少ない',
    examples: 'メモ、計算機、タイマー、クイズ、単語帳、チェックリスト',
  },
  dynamic: {
    label: '動的なアプリ',
    desc: 'ログイン・サーバー通信・リアルタイム更新があり、複数の画面で同じ状態を共有する',
    examples: 'SNS、チャット、EC、予約、AI チャット、在庫管理、ニュース配信',
  },
}

export const stateOptions: StateOption[] = [
  // ---------------- Flutter ----------------
  {
    id: 'fl-setstate', stack: 'flutter', name: 'StatefulWidget + setState', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 0 },
    desc: '【状態を持つ Widget】State クラスに値を持ち、setState で画面を描き直す。入力欄・チェック・アニメーションなど',
    pros: ['追加ライブラリ不要', 'その画面だけで使う状態ならこれで十分', 'initState / dispose でコントローラーの準備・後片付けができる'],
    cons: ['画面をまたいだ共有や非同期処理が増えると破綻しやすい'],
  },
  {
    id: 'fl-stateless', presentational: true, stack: 'flutter', name: 'StatelessWidget（状態を持たない）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: '【状態を持たない Widget】親から受け取った値を表示するだけ。見た目の部品はできるだけこちらで作るのが公式の基本',
    pros: ['最もシンプルで軽く、テストしやすい', 'Riverpod（ConsumerWidget）や Bloc（BlocBuilder）と組み合わせれば動的アプリでも中心になる'],
    cons: ['単独では値を変えられない（状態は親・StatefulWidget・状態管理ライブラリに持たせる）'],
  },
  {
    id: 'fl-valuenotifier', stack: 'flutter', name: 'ValueNotifier + ValueListenableBuilder', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: '1 つの値の変化だけを監視して、その部分だけ描き直す標準の仕組み',
    pros: ['StatelessWidget のままでも値の変化に反応できる', '再描画の範囲を小さくできる'],
    cons: ['値が増えると管理が散らばる'],
  },
  {
    id: 'fl-inherited', stack: 'flutter', name: 'InheritedWidget', origin: 'standard', trend: '安定',
    fit: { static: 1, dynamic: 1 },
    desc: 'ツリーの下の Widget にデータを配る Flutter の基礎の仕組み（Theme や MediaQuery もこれ）',
    pros: ['追加ライブラリなしで画面をまたいで共有できる', 'Provider / Riverpod の仕組みを理解する土台'],
    cons: ['直接書くと記述が多く、実務では Provider / Riverpod 経由で使うことが多い'],
  },
  {
    id: 'fl-changenotifier', stack: 'flutter', name: 'ChangeNotifier + ListenableBuilder（公式 MVVM）', origin: 'standard', trend: '主流',
    fit: { static: 2, dynamic: 1 },
    desc: 'Flutter 公式のアーキテクチャガイドが勧める、ViewModel を ChangeNotifier で作る方法',
    pros: ['標準機能だけで MVVM が組める', '公式ドキュメントのサンプルと同じ構成'],
    cons: ['依存関係の受け渡し（DI）は自分で工夫が必要'],
  },
  {
    id: 'fl-riverpod', stack: 'flutter', name: 'Riverpod', origin: 'library', trend: '主流',
    fit: { static: 1, dynamic: 2 },
    desc: 'Provider の作者による後継。非同期データ・キャッシュ・依存関係をまとめて管理',
    pros: ['API 通信の読み込み中・エラー状態を簡単に扱える', 'テストしやすく、コード生成で型安全', '新規 Flutter で最も選ばれている'],
    cons: ['概念（Provider の種類）を覚える必要がある'],
  },
  {
    id: 'fl-bloc', stack: 'flutter', name: 'Bloc / Cubit', origin: 'library', trend: '主流',
    fit: { static: 0, dynamic: 2 },
    desc: 'イベント → 状態の流れを厳密に分ける。大規模・チーム開発で定番',
    pros: ['状態の変化が追いやすく、大人数でも書き方が揃う', 'Cubit なら簡潔に書ける'],
    cons: ['記述量が多く、小さなアプリには重い'],
  },
  {
    id: 'fl-provider', stack: 'flutter', name: 'Provider', origin: 'library', trend: '安定',
    fit: { static: 1, dynamic: 1 },
    desc: 'かつての定番。InheritedWidget を使いやすくしたもの',
    pros: ['シンプルで情報量が多い'],
    cons: ['作者自身が新規には Riverpod を推奨'],
  },
  {
    id: 'fl-getx', stack: 'flutter', name: 'GetX', origin: 'library', trend: '縮小・注意',
    fit: { static: 1, dynamic: 0 },
    desc: '状態管理・画面遷移・DI を 1 つにまとめた全部入りライブラリ',
    pros: ['書く量が非常に少ない'],
    cons: ['独自の作法が多く、保守性・メンテナンス状況に懸念があり新規では避けられがち'],
  },

  // ---------------- React Native ----------------
  {
    id: 'rn-usestate', stack: 'rn', name: 'useState / useReducer を持つコンポーネント（+ Context）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: '【状態を持つコンポーネント】React 標準のフックで値を持ち、Context で画面をまたいで共有',
    pros: ['追加ライブラリ不要', 'React の基本だけで書ける'],
    cons: ['Context の値が変わると配下が全部再描画され、大きくなると遅くなる'],
  },
  {
    id: 'rn-props', presentational: true, stack: 'rn', name: 'props だけの関数コンポーネント（状態を持たない）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: '【状態を持たないコンポーネント】受け取った props を表示するだけ。React 公式が勧める「純粋なコンポーネント」',
    pros: ['同じ props なら同じ表示になり、テスト・再利用しやすい', 'React.memo で再描画を省ける', 'Zustand / TanStack Query を使う画面でも部品の大半はこれ'],
    cons: ['単独では値を変えられない（状態は親かストアに持たせる）'],
  },
  {
    id: 'rn-zustand', stack: 'rn', name: 'Zustand', origin: 'library', trend: '主流',
    fit: { static: 2, dynamic: 2 },
    desc: '数行でグローバルな状態を作れる軽量ライブラリ',
    pros: ['学習コストがほぼゼロ', '必要な値だけ購読するので再描画が少ない', '永続化（MMKV）も簡単'],
    cons: ['大規模では書き方のルールをチームで決める必要'],
  },
  {
    id: 'rn-tanstack', stack: 'rn', name: 'TanStack Query', origin: 'library', trend: '主流',
    fit: { static: 0, dynamic: 2 },
    desc: 'サーバーから取ってくるデータ（サーバー状態）のキャッシュ・再取得を自動化',
    pros: ['読み込み中・エラー・再取得・オフラインを自動で扱う', 'Zustand（画面の状態）と組み合わせるのが定番'],
    cons: ['サーバー通信がないアプリには不要'],
  },
  {
    id: 'rn-rtk', stack: 'rn', name: 'Redux Toolkit（+ RTK Query）', origin: 'library', trend: '定番',
    fit: { static: 0, dynamic: 2 },
    desc: 'Redux の公式推奨ツールキット。状態の変化を一元管理',
    pros: ['大規模・長期運用の実績', '開発ツールで状態の履歴を追える'],
    cons: ['Zustand より記述量が多い'],
  },
  {
    id: 'rn-jotai', stack: 'rn', name: 'Jotai', origin: 'library', trend: '上昇中',
    fit: { static: 2, dynamic: 1 },
    desc: '小さな状態（atom）を組み合わせるボトムアップ型',
    pros: ['useState に近い感覚で共有状態を作れる', '細かい再描画の最適化が自動'],
    cons: ['状態が散らばりやすい'],
  },

  // ---------------- SwiftUI ----------------
  {
    id: 'sw-state', stack: 'swiftui', name: '@State / @Binding を持つ View', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 0 },
    desc: '【状態を持つ View】@State で View が値を持ち、@Binding で子 View に書き換えを許す',
    pros: ['追加ライブラリ不要', '小さな画面ならこれだけで完結'],
    cons: ['ロジックが View に混ざりやすい'],
  },
  {
    id: 'sw-plain', presentational: true, stack: 'swiftui', name: 'let プロパティだけの View（状態を持たない）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: '【状態を持たない View】受け取った値を表示するだけの View。値が変わると親が作り直す',
    pros: ['最もシンプルでプレビュー・テストしやすい', '@Observable の ViewModel を使う画面でも部品の大半はこれ'],
    cons: ['単独では値を変えられない（親の @State や ViewModel に持たせる）'],
  },
  {
    id: 'sw-observable', stack: 'swiftui', name: '@Observable + @Environment（MVVM）', origin: 'standard', trend: '主流',
    fit: { static: 2, dynamic: 2 },
    desc: 'iOS 17 からの Observation。ViewModel クラスに @Observable を付けるだけ',
    pros: ['Apple 公式の最新の書き方', '使っているプロパティだけ再描画され効率的', '静的・動的どちらにも使える'],
    cons: ['iOS 16 以前は ObservableObject を使う必要'],
  },
  {
    id: 'sw-observableobject', stack: 'swiftui', name: 'ObservableObject + @StateObject', origin: 'standard', trend: '安定',
    fit: { static: 1, dynamic: 1 },
    desc: 'iOS 13〜16 向けの従来の方法（Combine の @Published）',
    pros: ['古い iOS もサポートできる', '既存コード・情報が多い'],
    cons: ['新規なら @Observable の方が簡潔'],
  },
  {
    id: 'sw-tca', stack: 'swiftui', name: 'TCA（The Composable Architecture）', origin: 'library', trend: '上昇中',
    fit: { static: 0, dynamic: 2 },
    desc: 'Point-Free 製。状態・アクション・副作用を厳密に分ける Redux 型アーキテクチャ',
    pros: ['テストしやすく大規模でも破綻しにくい', '画面遷移も状態として管理できる'],
    cons: ['学習コストが高く、小さなアプリには過剰'],
  },

  // ---------------- Jetpack Compose ----------------
  {
    id: 'cp-remember', stack: 'compose', name: 'Stateful Composable（remember + mutableStateOf）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 0 },
    desc: '【状態を持つ Composable】remember で値を持つ。公式ドキュメントでいう「ステートフル」',
    pros: ['追加ライブラリ不要', '小さな画面ならこれで十分'],
    cons: ['画面回転などで消えないよう rememberSaveable や ViewModel が必要になる', '再利用・テストがしにくい'],
  },
  {
    id: 'cp-stateless', presentational: true, stack: 'compose', name: 'Stateless Composable（状態ホイスティング）', origin: 'standard', trend: '主流',
    fit: { static: 2, dynamic: 2 },
    desc: '【状態を持たない Composable】値と変更イベント（value / onValueChange）を引数で受け取り、状態は呼び出し元に「巻き上げる」。公式推奨のパターン',
    pros: ['再利用・プレビュー・テストがしやすい', 'ViewModel + StateFlow と組み合わせる公式の基本形'],
    cons: ['引数が増えやすい'],
  },
  {
    id: 'cp-viewmodel', stack: 'compose', name: 'ViewModel + StateFlow（公式推奨）', origin: 'standard', trend: '主流',
    fit: { static: 2, dynamic: 2 },
    desc: 'Android 公式アーキテクチャガイドの構成。UI 状態を StateFlow で公開',
    pros: ['公式ドキュメント・サンプルがこの形', 'Room・Retrofit の Flow とそのままつながる', 'Hilt で DI も公式に'],
    cons: ['状態の更新ルールは自分で決める'],
  },
  {
    id: 'cp-orbit', stack: 'compose', name: 'Orbit MVI', origin: 'library', trend: '上昇中',
    fit: { static: 0, dynamic: 2 },
    desc: 'ViewModel の上で MVI（状態と一度きりのイベント）を簡潔に書くライブラリ',
    pros: ['状態とイベントの扱いが統一される', 'KMP にも対応'],
    cons: ['小さなアプリには過剰'],
  },
  {
    id: 'cp-circuit', stack: 'compose', name: 'Circuit', origin: 'library', trend: '上昇中',
    fit: { static: 1, dynamic: 2 },
    desc: 'Slack 製。Presenter と UI を分ける Compose 向けアーキテクチャ（KMP 対応）',
    pros: ['画面遷移と状態管理をまとめて設計できる', 'テストしやすい'],
    cons: ['採用事例はまだ限られる'],
  },

  // ---------------- Kotlin Multiplatform ----------------
  {
    id: 'kmp-remember', stack: 'kmp', name: 'Stateful Composable（Compose Multiplatform）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 0 },
    desc: '【状態を持つ Composable】共通 UI の中で remember を使って値を持つ',
    pros: ['Android の Compose と同じ書き方で iOS も動く'],
    cons: ['画面をまたぐ状態や通信には ViewModel が必要'],
  },
  {
    id: 'kmp-stateless', presentational: true, stack: 'kmp', name: 'Stateless Composable（Compose Multiplatform・状態ホイスティング）', origin: 'standard', trend: '主流',
    fit: { static: 2, dynamic: 2 },
    desc: '【状態を持たない Composable】値とイベントを引数で受け取り、状態は共通の ViewModel に持たせる',
    pros: ['iOS / Android で同じ UI 部品を再利用できる', 'KMP の ViewModel と組み合わせる基本形'],
    cons: ['UI をネイティブ（SwiftUI）にする場合は SwiftUI 側の区分に従う'],
  },
  {
    id: 'kmp-viewmodel', stack: 'kmp', name: 'AndroidX ViewModel（KMP）+ StateFlow', origin: 'standard', trend: '主流',
    fit: { static: 2, dynamic: 2 },
    desc: 'Android の ViewModel が KMP 対応。共通コードで ViewModel を書き iOS でも使う',
    pros: ['Android 開発者がそのまま書ける', 'Compose Multiplatform と自然に連携'],
    cons: ['SwiftUI から StateFlow を購読するには SKIE などの橋渡しがあると楽'],
  },
  {
    id: 'kmp-decompose', stack: 'kmp', name: 'Decompose', origin: 'library', trend: '定番',
    fit: { static: 0, dynamic: 2 },
    desc: 'ライフサイクル対応のコンポーネントと画面遷移を共通コードで管理',
    pros: ['画面遷移まで共通化できる', 'SwiftUI・Compose どちらの UI にも対応'],
    cons: ['概念が多く学習コスト高め'],
  },
  {
    id: 'kmp-orbit', stack: 'kmp', name: 'Orbit MVI（KMP）', origin: 'library', trend: '上昇中',
    fit: { static: 0, dynamic: 2 },
    desc: 'Orbit の MVI を共通コードで使う',
    pros: ['Android と同じ MVI の書き方を iOS にも共有'],
    cons: ['小さなアプリには過剰'],
  },

  // ---------------- Unity ----------------
  {
    id: 'un-mono', stack: 'unity', name: 'MonoBehaviour のフィールド + ScriptableObject', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: 'Unity 標準。ScriptableObject で状態や設定をシーン間で共有',
    pros: ['追加ライブラリ不要', 'エディタ上で値を確認・調整できる'],
    cons: ['規模が大きくなると依存関係が絡まりやすい'],
  },
  {
    id: 'un-binding', stack: 'unity', name: 'UI Toolkit のデータバインディング', origin: 'standard', trend: '上昇中',
    fit: { static: 2, dynamic: 1 },
    desc: 'Unity 6 の実行時データバインディング。データを UI に自動反映',
    pros: ['UI 更新のコードを減らせる', '公式機能'],
    cons: ['新しい機能で情報はまだ少なめ'],
  },
  {
    id: 'un-r3', stack: 'unity', name: 'R3（リアクティブ）', origin: 'library', trend: '上昇中',
    fit: { static: 0, dynamic: 2 },
    desc: 'UniRx の後継。値の変化をストリームとして購読（ReactiveProperty）',
    pros: ['HP・スコアなどの変化に UI が自動で追従', '日本の開発者コミュニティで定番'],
    cons: ['リアクティブの考え方に慣れが必要'],
  },
  {
    id: 'un-vcontainer', stack: 'unity', name: 'VContainer（DI）+ MessagePipe', origin: 'library', trend: '定番',
    fit: { static: 0, dynamic: 2 },
    desc: '依存関係の注入とメッセージ通知で、大きなゲームのコードを整理',
    pros: ['クラス同士の結びつきを弱くでき、テストしやすい'],
    cons: ['小規模ゲームには過剰'],
  },

  // ---------------- Godot ----------------
  {
    id: 'gd-signal', stack: 'godot', name: 'ノードのプロパティ + シグナル', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: 'Godot 標準。状態変化をシグナルで通知',
    pros: ['エンジン標準で簡単', 'エディタからシグナルを接続できる'],
    cons: ['シグナルの接続が増えると追いにくい'],
  },
  {
    id: 'gd-autoload', stack: 'godot', name: 'Autoload（シングルトン）+ Resource', origin: 'standard', trend: '定番',
    fit: { static: 1, dynamic: 2 },
    desc: 'ゲーム全体の状態を Autoload に置き、データは Resource で保存',
    pros: ['シーンをまたいでスコア・所持品などを共有', 'セーブデータとも相性が良い'],
    cons: ['何でも Autoload に入れると肥大化する'],
  },
  {
    id: 'gd-resource', stack: 'godot', name: 'カスタム Resource（データと状態の分離）', origin: 'standard', trend: '定番',
    fit: { static: 1, dynamic: 2 },
    desc: 'ステータス・所持品などを Resource クラスに分け、changed シグナルで画面に通知',
    pros: ['エディタで値を編集でき、そのまま保存できる', 'ノードから状態を切り離せるのでテストしやすい'],
    cons: ['共有した Resource を書き換えると、同じものを使う全ノードに影響する（duplicate が必要な場合あり）'],
  },
  {
    id: 'gd-statechart', stack: 'godot', name: 'ステートマシン / State Charts', origin: 'library', trend: '上昇中',
    fit: { static: 0, dynamic: 1 },
    desc: 'キャラの状態（待機・移動・攻撃）や画面の状態を、状態ごとのノードで管理。アドオンの Godot State Charts が人気',
    pros: ['if 文の分岐地獄を防げる', '状態の遷移をエディタで見える化できる'],
    cons: ['小さなゲームには過剰'],
  },

  // ---------------- Web / PWA ----------------
  {
    id: 'web-registry', stack: 'web', name: 'フレームワーク標準（Phaser の Registry / DOM の状態）', origin: 'standard', trend: '定番',
    fit: { static: 2, dynamic: 1 },
    desc: 'Phaser の Data Manager や素の TypeScript の変数で状態を持つ',
    pros: ['追加ライブラリ不要'],
    cons: ['UI が増えると管理が大変'],
  },
  {
    id: 'web-zustand', stack: 'web', name: 'Zustand（vanilla）', origin: 'library', trend: '主流',
    fit: { static: 1, dynamic: 2 },
    desc: 'React なしでも使える軽量なストア',
    pros: ['ゲームの状態と UI を疎結合にできる'],
    cons: ['小さなゲームには不要'],
  },
  {
    id: 'web-observable', stack: 'web', name: '監視できるクラス（EventTarget で通知）', origin: 'standard', trend: '定番',
    fit: { static: 1, dynamic: 1 },
    desc: 'ブラウザ標準の EventTarget を継承した状態クラスを作り、変更をイベントで UI に通知',
    pros: ['ライブラリ不要で仕組みが分かりやすい', 'どの UI からも購読できる'],
    cons: ['購読の解除を忘れやすい'],
  },
  {
    id: 'web-signals', stack: 'web', name: 'Signals（@preact/signals-core など）', origin: 'library', trend: '上昇中',
    fit: { static: 1, dynamic: 2 },
    desc: '値が変わると、その値を使う処理だけが自動で再実行されるリアクティブな状態',
    pros: ['必要な部分だけ更新されて速い', 'TC39 で標準化の提案が進んでいる'],
    cons: ['仕組みに慣れが必要'],
  },
]

export type StateLevel = '◎ おすすめ' | '○ 使える' | '△ 不向き'
export const fitLevel = (f: Fit): StateLevel => (f === 2 ? '◎ おすすめ' : f === 1 ? '○ 使える' : '△ 不向き')

/** 診断の回答から、静的／動的のどちらに近いかを推定 */
export function guessComplexity(a: Answers): Complexity {
  const idea = findIdea(a.idea)
  if (a.api === 'yes' || usesAi(a)) return 'dynamic'
  if (['social', 'commerce', 'business', 'media'].includes(a.appType)) return 'dynamic'
  if (idea && idea.scale !== '小規模' && idea.scale !== 'お試し') return 'dynamic'
  return 'static'
}

const trendRank: Record<Trend, number> = { 主流: 0, 上昇中: 1, 定番: 2, 安定: 3, '縮小・注意': 4 }

/**
 * 指定フレームワーク・複雑さで最も向いている候補。
 * 静的：向き不向き → 標準機能を優先 → シンプルな順。
 * 動的：向き不向き → トレンド（主流を優先。公式標準が主流ならそれを選ぶ）。
 */
export function bestState(stack: StateStack, cx: Complexity): StateOption {
  const list = stateOptions.filter((o) => o.stack === stack && !o.presentational && (!standardOnly() || o.origin === 'standard'))
  return [...list].sort((x, y) => {
    if (y.fit[cx] !== x.fit[cx]) return y.fit[cx] - x.fit[cx]
    if (cx === 'static') return (x.origin === 'standard' ? 0 : 1) - (y.origin === 'standard' ? 0 : 1)
    return trendRank[x.trend] - trendRank[y.trend]
  })[0]
}

export interface StateState {
  complexity: Complexity
  /** 表示しているフレームワーク（単独セクションではタブで切り替え） */
  stacks: StateStack[]
  selected: Partial<Record<StateStack, string>>
}

export function initState(stacks: StateStack[], cx: Complexity): StateState {
  return { complexity: cx, stacks, selected: Object.fromEntries(stacks.map((s) => [s, bestState(s, cx).id])) }
}

export function stateSummary(s: StateState): string {
  return s.stacks.map((st) => stateOptions.find((o) => o.id === s.selected[st])?.name ?? '—').join(' / ')
}

// ---------------- 表示 ----------------

const trendStyle: Record<Trend, string> = {
  主流: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  上昇中: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  定番: 'bg-violet-500/15 text-violet-300 ring-violet-500/30',
  安定: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
  '縮小・注意': 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
}
const levelColor = (l: StateLevel) => (l.startsWith('◎') ? 'text-emerald-300' : l.startsWith('○') ? 'text-sky-300' : 'text-amber-300')

function optionCard(o: StateOption, s: StateState): string {
  const on = s.selected[o.stack] === o.id
  const lv = fitLevel(o.fit[s.complexity])
  return `
    <button type="button" data-sm-id="${o.id}" class="block w-full rounded-xl p-4 text-left ring-1 transition ${
      on ? 'bg-fuchsia-400/10 ring-fuchsia-400' : 'bg-white/5 ring-white/10 hover:bg-white/10'
    }">
      <div class="flex items-start justify-between gap-2">
        <p class="font-semibold text-white"><span class="mr-2 inline-block h-3 w-3 rounded-full border ${on ? 'border-fuchsia-400 bg-fuchsia-400' : 'border-white/40'}"></span>${o.name}</p>
        <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[o.trend]}">${o.trend}</span>
      </div>
      <p class="mt-1 text-xs text-slate-400">${o.desc}</p>
      <p class="mt-2 text-xs">${complexityInfo[s.complexity].label}：<span class="${levelColor(lv)} font-semibold">${lv}</span>
        <span class="ml-2 text-slate-500">（静的 ${fitLevel(o.fit.static).slice(0, 1)} ／ 動的 ${fitLevel(o.fit.dynamic).slice(0, 1)}）</span></p>
      ${
        on
          ? `<div class="mt-3 grid gap-3 rounded-lg bg-black/20 p-3 text-xs sm:grid-cols-2">
        <ul class="space-y-1">${o.pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
        <ul class="space-y-1">${o.cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
      </div>`
          : ''
      }
    </button>`
}

/**
 * 静的／動的の切り替えと、フレームワークごとの「標準」「トレンド（ライブラリ）」候補。
 * tabs を渡すとフレームワーク切り替えタブを表示（単独セクション用）。
 * クリックは data-sm-cx / data-sm-stack / data-sm-id で受け取る。
 */
export function stateHtml(s: StateState, tabs?: StateStack[]): string {
  const cxButtons = (Object.keys(complexityInfo) as Complexity[])
    .map((cx) => {
      const on = cx === s.complexity
      return `<button type="button" data-sm-cx="${cx}" class="rounded-xl p-3 text-left ring-1 transition ${
        on ? 'bg-fuchsia-400/15 ring-fuchsia-400' : 'bg-white/5 ring-white/10 hover:bg-white/10'
      }">
        <p class="text-sm font-semibold text-white">${cx === 'static' ? '📄' : '⚡'} ${complexityInfo[cx].label}</p>
        <p class="mt-1 text-xs text-slate-400">${complexityInfo[cx].desc}</p>
        <p class="mt-1 text-xs text-slate-500">例：${complexityInfo[cx].examples}</p>
      </button>`
    })
    .join('')

  const tabHtml = tabs
    ? `<div class="flex flex-wrap gap-2">${tabs
        .map(
          (t) => `<button type="button" data-sm-stack="${t}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
            s.stacks.includes(t) ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
          }">${stackLabel[t]}</button>`,
        )
        .join('')}</div>`
    : ''

  const groups = s.stacks
    .map((st) => {
      const list = stateOptions.filter((o) => o.stack === st)
      const sortFn = (x: StateOption, y: StateOption) => y.fit[s.complexity] - x.fit[s.complexity]
      const std = list.filter((o) => o.origin === 'standard').sort(sortFn)
      const lib = list.filter((o) => o.origin === 'library').sort(sortFn)
      const note = stackNote[st]
      return `
      <div>
        ${s.stacks.length > 1 || !tabs ? `<p class="text-base font-bold text-white">${stackLabel[st]}</p>` : ''}
        ${note ? `<p class="mt-2 rounded-xl border border-sky-400/30 bg-sky-500/10 p-3 text-xs text-sky-100">ℹ️ ${note}</p>` : ''}
        <div class="mt-3 grid gap-5 ${standardOnly() ? '' : 'lg:grid-cols-2'}">
          <div>
            <p class="text-sm font-semibold text-slate-300">標準（追加ライブラリなし）</p>
            <div class="mt-2 space-y-3">${std.map((o) => optionCard(o, s)).join('')}</div>
          </div>
          ${standardOnly() ? '' : `<div>
            <p class="text-sm font-semibold text-slate-300">トレンド（ライブラリ）</p>
            <div class="mt-2 space-y-3">${lib.length ? lib.map((o) => optionCard(o, s)).join('') : '<p class="rounded-xl bg-white/5 p-4 text-sm text-slate-400">標準機能で十分なことが多い環境です。</p>'}</div>
          </div>`}
        </div>
      </div>`
    })
    .join('<hr class="my-6 border-white/10" />')

  return `
    <div class="space-y-5">
      <div class="grid gap-3 sm:grid-cols-2">${cxButtons}</div>
      ${tabHtml}
      ${groups}
    </div>`
}

/**
 * 資料用：フレームワークごとの状態管理をすべて説明だけで並べる（選ぶ場所はない）。
 * chosen を渡すと、⑮ で選んだフレームワークを先頭で開き、選んだ候補に印を付ける
 */
export function stateReferenceHtml(stacks: StateStack[], chosen: StateState | null): string {
  const chosenStack = chosen?.stacks[0]
  const chosenId = chosenStack ? chosen!.selected[chosenStack] : undefined
  const order = chosenStack && stacks.includes(chosenStack) ? [chosenStack, ...stacks.filter((s) => s !== chosenStack)] : stacks
  const cx = (Object.keys(complexityInfo) as Complexity[])
    .map(
      (c) => `<div class="rounded-xl p-3 ring-1 ${chosen?.complexity === c ? 'bg-fuchsia-400/10 ring-fuchsia-400/60' : 'bg-white/5 ring-white/10'}">
        <p class="text-sm font-semibold text-white">${c === 'static' ? '📄' : '⚡'} ${complexityInfo[c].label}${chosen?.complexity === c ? '<span class="ml-2 rounded-full bg-fuchsia-400 px-2 py-0.5 text-[10px] text-slate-900">⑮ の判定</span>' : ''}</p>
        <p class="mt-1 text-xs text-slate-400">${complexityInfo[c].desc}</p>
        <p class="mt-1 text-xs text-slate-500">例：${complexityInfo[c].examples}</p>
      </div>`,
    )
    .join('')
  const card = (o: StateOption) => {
    const on = o.id === chosenId
    return `<div class="rounded-xl p-4 ring-1 ${on ? 'bg-fuchsia-400/10 ring-2 ring-fuchsia-400' : 'bg-white/5 ring-white/10'}">
      <div class="flex items-start justify-between gap-2">
        <p class="font-semibold text-white">${o.name}${on ? '<span class="ml-2 rounded-full bg-fuchsia-400 px-2 py-0.5 text-[10px] font-semibold text-slate-900">⑮ で選択中</span>' : ''}</p>
        <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[o.trend]}">${o.trend}</span>
      </div>
      <p class="mt-1 text-xs text-slate-400">${o.desc}</p>
      <p class="mt-2 text-xs">静的：<span class="${levelColor(fitLevel(o.fit.static))} font-semibold">${fitLevel(o.fit.static)}</span>　動的：<span class="${levelColor(fitLevel(o.fit.dynamic))} font-semibold">${fitLevel(o.fit.dynamic)}</span></p>
      <div class="mt-3 grid gap-3 rounded-lg bg-black/20 p-3 text-xs sm:grid-cols-2">
        <ul class="space-y-1">${o.pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
        <ul class="space-y-1">${o.cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
      </div>
    </div>`
  }
  const groups = order
    .map((st) => {
      const list = stateOptions.filter((o) => o.stack === st)
      const std = list.filter((o) => o.origin === 'standard')
      const lib = list.filter((o) => o.origin === 'library')
      const pick = st === chosenStack ? stateOptions.find((o) => o.id === chosenId) : undefined
      const note = stackNote[st]
      return `<details class="rounded-2xl border ${st === chosenStack ? 'border-fuchsia-400/60' : 'border-white/10'} p-4" ${st === chosenStack || (!chosenStack && st === order[0]) ? 'open' : ''}>
        <summary class="cursor-pointer text-base font-bold text-white">${stackLabel[st]}<span class="ml-2 text-xs font-normal text-slate-400">標準 ${std.length}・ライブラリ ${lib.length}</span>${pick ? `<span class="ml-2 rounded-full bg-fuchsia-400 px-2 py-0.5 text-xs font-semibold text-slate-900">⑮ で選択中：${pick.name}</span>` : ''}</summary>
        ${note ? `<p class="mt-3 rounded-xl border border-sky-400/30 bg-sky-500/10 p-3 text-xs text-sky-100">ℹ️ ${note}</p>` : ''}
        <div class="mt-3 grid gap-5 lg:grid-cols-2">
          <div>
            <p class="text-sm font-semibold text-slate-300">標準（追加ライブラリなし）</p>
            <div class="mt-2 space-y-3">${std.map(card).join('')}</div>
          </div>
          <div>
            <p class="text-sm font-semibold text-slate-300">トレンド（ライブラリ）</p>
            <div class="mt-2 space-y-3">${lib.length ? lib.map(card).join('') : '<p class="rounded-xl bg-white/5 p-4 text-sm text-slate-400">標準機能で十分なことが多い環境です。</p>'}</div>
          </div>
        </div>
      </details>`
    })
    .join('')
  return `<div class="space-y-5">
    <p class="text-sm text-slate-400">${
      chosen && chosenStack
        ? `上の ⑮ で選んだ <b class="text-white">${stackLabel[chosenStack]}</b> の <b class="text-white">${stateOptions.find((o) => o.id === chosenId)?.name ?? '—'}</b> に印を付けています。ここでは選べません。変えるときは ⑮ から。`
        : 'ここは説明だけの一覧です。選ぶときは上の「ステップで決める」の ⑮ から。'
    }</p>
    <div class="grid gap-3 sm:grid-cols-2">${cx}</div>
    ${groups}
  </div>`
}

/** 結果用：選んだ状態管理の説明だけ（ここでは選び直さない） */
export function stateChosenHtml(s: StateState): string {
  return s.stacks
    .map((st) => {
      const o = stateOptions.find((x) => x.id === s.selected[st])
      if (!o) return ''
      const lv = fitLevel(o.fit[s.complexity])
      return `
      <div class="rounded-xl bg-fuchsia-400/10 p-4 ring-1 ring-fuchsia-400/60">
        <div class="flex items-start justify-between gap-2">
          <p class="font-semibold text-white">${o.name} <span class="ml-1 text-xs font-normal text-slate-400">${o.origin === 'standard' ? '標準（追加ライブラリなし）' : 'ライブラリ'}</span></p>
          <span class="shrink-0 rounded-full px-2 py-0.5 text-xs ring-1 ${trendStyle[o.trend]}">${o.trend}</span>
        </div>
        <p class="mt-1 text-xs text-slate-400">${o.desc}</p>
        <p class="mt-2 text-xs">${complexityInfo[s.complexity].label}：<span class="${levelColor(lv)} font-semibold">${lv}</span></p>
        <div class="mt-3 grid gap-3 rounded-lg bg-black/20 p-3 text-xs sm:grid-cols-2">
          <ul class="space-y-1">${o.pros.map((t) => `<li class="flex gap-1.5"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
          <ul class="space-y-1">${o.cons.map((t) => `<li class="flex gap-1.5"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
        </div>
      </div>`
    })
    .join('')
}

/** クリックを state に反映。処理したら新しい state、無関係なら null */
export function handleStateClick(target: HTMLElement, s: StateState): StateState | null {
  const get = (attr: string) => target.closest<HTMLElement>(`[${attr}]`)?.getAttribute(attr) ?? null
  const cx = get('data-sm-cx') as Complexity | null
  if (cx) return initState(s.stacks, cx) // 静的／動的を変えたらおすすめを選び直す
  const stack = get('data-sm-stack') as StateStack | null
  if (stack) return initState([stack], s.complexity)
  const id = get('data-sm-id')
  if (id) {
    const o = stateOptions.find((x) => x.id === id)!
    return { ...s, selected: { ...s.selected, [o.stack]: id } }
  }
  return null
}
