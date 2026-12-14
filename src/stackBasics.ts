// フレームワークごとの基礎：ライフサイクル・画面遷移・非同期処理・依存の注入（DI）・開発環境と配布・多言語とアクセシビリティ
// 「選んだあと、その言語でどう書くか」を迷わないための情報

import { stackLabel, type StateStack } from './stateMgmt'
import { noStandardNote, standardOnly } from './libPref'

interface Choice {
  name: string
  note: string
  /** 第三者の追加ライブラリ（「標準のみ」で隠す）。省略時：標準欄は false、トレンド欄は true */
  lib?: boolean
}

export interface StackBasics {
  lifecycle: {
    /** アプリ全体（前面・背面・終了） */
    app: string
    appFlow: string[]
    /** 画面・部品の生成から破棄まで */
    screen: string
    screenFlow: string[]
    pitfalls: string[]
    /** 状態管理との関係 */
    withState: string
  }
  navigation: { standard: Choice[]; trend: Choice[]; note: string }
  async: { model: string; keywords: string[]; pitfalls: string[] }
  di: { standard: Choice[]; trend: Choice[] }
  dev: { machine: string; ide: string; reload: string; release: string; ota: string; cost: string }
  i18n: string
  a11y: string
}

export const basics: Record<StateStack, StackBasics> = {
  flutter: {
    lifecycle: {
      app: 'AppLifecycleListener（または WidgetsBindingObserver）でアプリの状態を受け取る',
      appFlow: ['resumed（前面）', 'inactive', 'hidden', 'paused（背面）', 'detached（終了）'],
      screen: 'StatefulWidget の State が生成から破棄までを持つ。StatelessWidget はライフサイクルを持たない',
      screenFlow: ['createState', 'initState', 'didChangeDependencies', 'build（何度も呼ばれる）', 'didUpdateWidget', 'dispose'],
      pitfalls: [
        'TextEditingController・AnimationController・StreamSubscription は dispose で必ず破棄する',
        'await の後に context を使う前に mounted（context.mounted）を確認する',
        'build の中で Future を作ると、再描画のたびに通信し直す（initState か状態管理で作る）',
      ],
      withState: 'Riverpod は autoDispose、Bloc は close で、画面が消えたときに状態を捨てる',
    },
    navigation: {
      standard: [{ name: 'Navigator（push / pop）', note: '標準。小さなアプリはこれで十分' }],
      trend: [
        { name: 'go_router', note: 'Flutter チームの公式パッケージ。URL・ディープリンク・Web 対応', lib: false },
        { name: 'auto_route', note: 'コード生成で型安全なルート' },
      ],
      note: 'ディープリンクや Web 版を作るなら最初から go_router にしておくと移行が不要',
    },
    async: {
      model: 'Future（1 回の結果）と Stream（連続した値）。async / await で書く。UI は 1 本のスレッドで動く',
      keywords: ['Future', 'async / await', 'Stream', 'FutureBuilder / StreamBuilder', 'Isolate.run（重い処理を別スレッドへ）'],
      pitfalls: ['JSON の大量変換など重い処理はメインで動かすと画面が固まる → Isolate.run', 'Stream の購読は dispose で cancel'],
    },
    di: {
      standard: [{ name: 'InheritedWidget', note: 'ウィジェットツリーで値を渡す標準の仕組み' }],
      trend: [
        { name: 'Riverpod', note: '状態管理と DI を兼ねる。テストで差し替えやすい' },
        { name: 'get_it + injectable', note: 'サービスロケーター。Bloc と組み合わせることが多い' },
      ],
    },
    dev: {
      machine: 'Android は Windows / Mac / Linux で開発可。iOS 版のビルドには Mac と Xcode が必要',
      ide: 'VS Code または Android Studio（Flutter プラグイン）',
      reload: 'Hot Reload（状態を保ったまま 1 秒程度で反映）',
      release: 'flutter build appbundle（Android）/ flutter build ipa（iOS）',
      ota: 'ストア審査なしの更新は Shorebird（コードプッシュ）',
      cost: 'Flutter は無料。ストア登録料（Apple は年額、Google は初回のみ）が別にかかる',
    },
    i18n: 'flutter_localizations + gen-l10n（ARB ファイル）',
    a11y: 'Semantics ウィジェットで読み上げ用のラベルを付ける。文字サイズ設定（textScaler）に対応する',
  },

  rn: {
    lifecycle: {
      app: 'AppState で active / background（iOS は inactive も）を受け取る',
      appFlow: ['active（前面）', 'inactive（iOS のみ）', 'background（背面）'],
      screen: '関数コンポーネントは useEffect で「表示されたとき」と「消えるとき（クリーンアップ）」を書く',
      screenFlow: ['初回レンダー', 'useEffect（マウント時）', '再レンダー（state・props の変化）', 'useEffect のクリーンアップ（アンマウント時）'],
      pitfalls: [
        'スタック遷移では前の画面がアンマウントされない → 画面に戻ったときの処理は useFocusEffect で書く',
        'イベントリスナー・タイマーは useEffect のクリーンアップで解除する',
        '依存配列の書き漏れで古い値を使い続ける（stale closure）',
      ],
      withState: 'サーバーのデータは TanStack Query がフォーカス復帰時に自動で再取得する。画面の状態は useState、共有は Zustand',
    },
    navigation: {
      standard: [{ name: 'React Navigation', note: '事実上の標準（ただし第三者ライブラリ）。スタック・タブ・ドロワー', lib: true }],
      trend: [{ name: 'Expo Router', note: 'ファイルの置き場所がそのまま画面のパスになる。Expo の新規プロジェクトの標準', lib: true }],
      note: 'Expo Router は React Navigation の上に作られているので、考え方は共通',
    },
    async: {
      model: 'Promise と async / await。JavaScript は 1 本のスレッドで動き、ネイティブ側と非同期でやり取りする',
      keywords: ['Promise', 'async / await', 'TanStack Query（通信・キャッシュ）', 'AbortController（通信の中止）'],
      pitfalls: ['重い計算は JS スレッドを止め、アニメーションもかくつく → ネイティブモジュール・Reanimated のワークレットへ', 'アンマウント後に setState しないよう、通信を中止する'],
    },
    di: {
      standard: [{ name: 'Context API / モジュールの import', note: '多くのアプリはこれで十分' }],
      trend: [
        { name: 'props・関数の引数で渡す', note: 'ライブラリなしでテストしやすくする基本', lib: false },
        { name: 'Zustand のストアに依存を持たせる', note: 'テストではストアを差し替える' },
      ],
    },
    dev: {
      machine: 'どの OS でも開発可。iOS ビルドは EAS Build（クラウド）を使えば Mac なしでもできる',
      ide: 'VS Code など + Expo Go / Development Build',
      reload: 'Fast Refresh（状態を保ったまま反映）',
      release: 'eas build → eas submit でストアへ提出',
      ota: 'EAS Update で JS の部分をストア審査なしで更新できる（ネイティブの変更は審査が必要）',
      cost: 'React Native・Expo は無料。EAS のビルドは無料枠を超えると有料',
    },
    i18n: 'expo-localization + i18next（react-i18next）',
    a11y: 'accessibilityLabel・accessibilityRole・accessible を部品に付ける',
  },

  swiftui: {
    lifecycle: {
      app: '@Environment(\\.scenePhase) で active / inactive / background を受け取る。プッシュ通知などは UIApplicationDelegateAdaptor',
      appFlow: ['active（前面）', 'inactive', 'background（背面）'],
      screen: 'View は値（struct）で、body は何度も作り直される。状態（@State）は画面の「識別子」が同じ間だけ残る',
      screenFlow: ['init（何度も呼ばれる）', 'body', 'onAppear / .task 開始', '状態の変化で body を再計算', 'onDisappear / .task 自動キャンセル'],
      pitfalls: [
        'View の init で通信などの処理をしない（何度も呼ばれる）→ .task に書く',
        '.task は画面が消えると自動でキャンセルされる。onAppear + Task は自分でキャンセルが必要',
        'id が変わると @State がリセットされる',
      ],
      withState: '@State は画面と同じ寿命。画面をまたぐ状態は @Observable のモデルを上の階層で持ち、.environment で渡す',
    },
    navigation: {
      standard: [
        { name: 'NavigationStack + navigationDestination', note: 'iOS 16 以降の標準。パスの配列で遷移を管理' },
        { name: 'TabView / sheet / NavigationSplitView', note: 'タブ・モーダル・iPad の 2 列表示' },
      ],
      trend: [
        { name: 'Router パターン（@Observable のパス配列）', note: '遷移をコードで集中管理。ディープリンク対応が楽', lib: false },
        { name: 'TCA のナビゲーション', note: 'TCA を使うなら状態として遷移を扱う' },
      ],
      note: 'NavigationView は古い書き方。新規なら NavigationStack を使う',
    },
    async: {
      model: 'Swift Concurrency（async / await・Task・actor）。UI の更新は @MainActor で行う',
      keywords: ['async / await', 'Task', '.task 修飾子', 'actor', '@MainActor', 'AsyncStream'],
      pitfalls: ['Swift 6 モードではデータ競合がコンパイルエラーになる（Sendable 対応が必要）', 'Combine は今も動くが、新規は async / await が中心'],
    },
    di: {
      standard: [{ name: 'Environment（.environment / @Environment）', note: 'View の階層に依存を渡す標準の仕組み' }],
      trend: [
        { name: 'swift-dependencies', note: 'Point-Free 製。TCA なしでも使え、テストで差し替えやすい' },
        { name: 'Factory', note: '軽量なコンテナ' },
      ],
    },
    dev: {
      machine: 'Mac と Xcode が必須',
      ide: 'Xcode',
      reload: 'Xcode Previews（#Preview）で画面単位に即確認',
      release: 'Xcode の Archive → App Store Connect へ提出、TestFlight で配布テスト',
      ota: 'なし。コードの変更は必ず App Store 審査を通る',
      cost: 'Apple Developer Program（年額）が必要',
    },
    i18n: 'String Catalog（.xcstrings）。Xcode が文字列を自動で集める',
    a11y: 'accessibilityLabel、Dynamic Type（文字サイズ）、VoiceOver。標準部品は最初から対応している',
  },

  compose: {
    lifecycle: {
      app: 'Activity のライフサイクルと ProcessLifecycleOwner（アプリ全体の前面・背面）',
      appFlow: ['onCreate', 'onStart', 'onResume（前面）', 'onPause', 'onStop（背面）', 'onDestroy'],
      screen: 'Composable は「コンポジションに入る → 再コンポーズ → 出る」。remember の値はコンポジションにいる間だけ残る',
      screenFlow: ['コンポジションに入る', 'LaunchedEffect 開始', '再コンポーズ（状態の変化）', 'DisposableEffect の onDispose', 'コンポジションから出る'],
      pitfalls: [
        '画面回転で Activity が作り直され remember が消える → rememberSaveable か ViewModel',
        'プロセスが OS に終了されると ViewModel も消える → SavedStateHandle で復元',
        'Flow は collectAsStateWithLifecycle で集める（背面で無駄に動かない）',
      ],
      withState: 'ViewModel は画面回転を越えて残り、画面を閉じると破棄される。状態は StateFlow で公開する',
    },
    navigation: {
      standard: [{ name: 'Navigation Compose', note: '公式。@Serializable のクラスで型安全にルートを書ける' }],
      trend: [
        { name: 'Navigation 3', note: '公式の新しいナビゲーション。戻るスタックを自分のリストとして持つ', lib: false },
        { name: 'Voyager / Decompose', note: 'KMP でも使えるサードパーティ' },
      ],
      note: '新規なら公式の Navigation Compose（型安全ルート）か Navigation 3',
    },
    async: {
      model: 'Kotlin Coroutines（suspend 関数）と Flow / StateFlow',
      keywords: ['suspend', 'viewModelScope', 'Dispatchers.IO', 'Flow / StateFlow', 'LaunchedEffect'],
      pitfalls: ['GlobalScope は使わない（画面を閉じても止まらない）', 'DB・通信をメインスレッドで実行しない'],
    },
    di: {
      standard: [{ name: 'Hilt', note: 'Android 公式の DI。ViewModel への注入が簡単' }],
      trend: [
        { name: '手動 DI（コンストラクタで渡す）', note: '小さなアプリはライブラリなしで十分', lib: false },
        { name: 'Koin', note: '設定が少なく KMP でも使える' },
      ],
    },
    dev: {
      machine: 'Windows / Mac / Linux で開発可',
      ide: 'Android Studio',
      reload: 'Compose Preview と Live Edit',
      release: 'App Bundle（.aab）を Play Console に提出。署名は Play App Signing',
      ota: 'なし（アプリ内アップデート API で更新を促せる）',
      cost: 'Google Play の開発者登録（初回のみ）',
    },
    i18n: 'res/values-ja/strings.xml などのリソースで言語ごとに用意',
    a11y: 'contentDescription と Modifier.semantics。TalkBack で確認する',
  },

  kmp: {
    lifecycle: {
      app: '各 OS のライフサイクルをそのまま使う。共通コードでは AndroidX Lifecycle（KMP 対応版）で受け取れる',
      appFlow: ['Android：Activity / Process', 'iOS：scenePhase / UIApplication', '共通：Lifecycle（KMP 版）'],
      screen: 'Compose Multiplatform で UI も共通にする場合は Compose と同じ。UI をネイティブで書く場合は各 OS の仕組み',
      screenFlow: ['共通の ViewModel 作成（KMP 版 ViewModel）', '各 OS の画面が表示', '状態を StateFlow で購読', '画面を閉じて ViewModel を破棄'],
      pitfalls: ['iOS 側で ViewModel の寿命を管理し忘れる（Swift 側から破棄されない）', 'Android 専用ライブラリ（Hilt など）を共通コードで使えない'],
      withState: 'AndroidX の ViewModel・Lifecycle は KMP 対応済み。Decompose を使うと画面単位の寿命も共通化できる',
    },
    navigation: {
      standard: [{ name: 'Navigation Compose（Compose Multiplatform 版）', note: 'JetBrains が移植した公式版' }],
      trend: [
        { name: 'Decompose', note: '画面の寿命・遷移をロジック側で共通化。UI はネイティブでも可' },
        { name: 'Voyager', note: 'シンプルな画面遷移ライブラリ' },
      ],
      note: 'UI を各 OS で書くなら、画面遷移も各 OS（NavigationStack / Navigation Compose）で書く',
    },
    async: {
      model: 'Coroutines と Flow を共通コードで使う',
      keywords: ['suspend', 'Flow / StateFlow', 'SKIE / KMP-NativeCoroutines（Swift から async / AsyncSequence として使う）'],
      pitfalls: ['そのままだと Swift から suspend 関数・Flow が使いにくい → SKIE などを入れる'],
    },
    di: {
      standard: [{ name: '手動（コンストラクタで渡す）', note: '小さなうちはこれで十分' }],
      trend: [
        { name: 'Koin', note: 'KMP で最もよく使われる' },
        { name: 'kotlin-inject / Metro', note: 'コンパイル時に検証する DI' },
      ],
    },
    dev: {
      machine: 'iOS 側のビルドに Mac と Xcode が必要',
      ide: 'Android Studio / IntelliJ IDEA（KMP プラグイン）+ Xcode',
      reload: 'Compose Hot Reload（デスクトップ版で即確認）',
      release: 'Android は .aab、iOS は Xcode から。両ストアの手順がそれぞれ必要',
      ota: 'なし',
      cost: '両ストアの登録料',
    },
    i18n: 'Compose Multiplatform Resources（stringResource）',
    a11y: '共通 UI は Compose の semantics、ネイティブ UI は各 OS の仕組み',
  },

  unity: {
    lifecycle: {
      app: 'OnApplicationPause / OnApplicationFocus / OnApplicationQuit',
      appFlow: ['OnApplicationFocus(true)', 'OnApplicationPause(true)（背面）', 'OnApplicationPause(false)（前面に復帰）', 'OnApplicationQuit（モバイルでは呼ばれないことが多い）'],
      screen: 'MonoBehaviour のイベント関数がエンジンから順番に呼ばれる',
      screenFlow: ['Awake', 'OnEnable', 'Start', 'FixedUpdate / Update / LateUpdate（毎フレーム）', 'OnDisable', 'OnDestroy'],
      pitfalls: [
        'モバイルは OnApplicationQuit が呼ばれないことがある → セーブは OnApplicationPause(true) で行う',
        'Awake 同士・Start 同士の実行順は決まっていない（他のオブジェクトへの参照は Start 以降で）',
        'Update で毎フレーム GetComponent・new をすると重くなる',
      ],
      withState: 'シーンをまたぐ状態は ScriptableObject か DontDestroyOnLoad。VContainer ならスコープで寿命を管理',
    },
    navigation: {
      standard: [
        { name: 'SceneManager.LoadSceneAsync', note: '画面（シーン）の切り替え。Additive で重ねて読み込める' },
        { name: 'UI パネルの表示切り替え', note: 'uGUI / UI Toolkit でメニュー画面を出し分け' },
      ],
      trend: [{ name: 'Addressables', note: 'Unity 公式パッケージ。シーン・素材を必要なときに読み込み、後から配信もできる', lib: false }],
      note: 'メニューなど UI の遷移と、ゲームのシーン遷移を分けて考える',
    },
    async: {
      model: 'コルーチン（IEnumerator）と async / await（Unity 6 の Awaitable）。Unity の API はメインスレッドでしか呼べない',
      keywords: ['StartCoroutine / yield return', 'Awaitable（Unity 6）', 'UniTask（定番ライブラリ）', 'destroyCancellationToken'],
      pitfalls: ['オブジェクトが破棄された後も await が続く → destroyCancellationToken でキャンセル', '別スレッドから Unity の API を呼ぶとエラー'],
    },
    di: {
      standard: [{ name: 'インスペクターで参照を設定 / シングルトン', note: '小さなゲームはこれで十分' }],
      trend: [
        { name: 'VContainer', note: '高速で軽量。現在の主流' },
        { name: 'Zenject（Extenject）', note: '以前の定番。新規は VContainer が多い' },
      ],
    },
    dev: {
      machine: 'Windows / Mac で開発可。iOS 版は Xcode プロジェクトを出力して Mac でビルド',
      ide: 'Unity Editor + Rider / Visual Studio / VS Code',
      reload: 'Play モードですぐ動作確認（スクリプト変更時は再コンパイル）',
      release: 'Build Settings から .aab / Xcode プロジェクトを出力',
      ota: 'コードは不可。素材・データは Addressables で後から配信できる',
      cost: '収益規模によって有料プランが必要。最新のライセンス条件を確認',
    },
    i18n: 'Localization パッケージ（文字列・画像の差し替え）',
    a11y: 'Unity 6 でスクリーンリーダー向けのアクセシビリティ API が追加された',
  },

  godot: {
    lifecycle: {
      app: '通知（Notification）で受け取る：NOTIFICATION_APPLICATION_PAUSED / RESUMED、NOTIFICATION_WM_CLOSE_REQUEST',
      appFlow: ['APPLICATION_RESUMED（前面）', 'APPLICATION_PAUSED（背面）', 'WM_CLOSE_REQUEST（終了）'],
      screen: 'ノードがシーンツリーに入ってから出るまで',
      screenFlow: ['_init', '_enter_tree', '_ready（子ノードの準備完了後）', '_process / _physics_process（毎フレーム）', '_exit_tree'],
      pitfalls: ['モバイルではセーブを APPLICATION_PAUSED で行う', '_ready は子から親の順に呼ばれる', 'queue_free 後のノードを参照しない（is_instance_valid で確認）'],
      withState: 'シーンをまたぐ状態は Autoload、データは Resource で保存',
    },
    navigation: {
      standard: [{ name: 'get_tree().change_scene_to_file / to_packed', note: 'シーンの切り替え' }],
      trend: [{ name: 'Autoload のシーン管理ノード', note: 'フェード・読み込み画面付きの遷移を自作して使い回す', lib: false }],
      note: 'メニューはシーンを重ねず、CanvasLayer の表示切り替えで作ることも多い',
    },
    async: {
      model: 'GDScript の await（シグナルや関数の完了を待つ）。重い処理は Thread / WorkerThreadPool',
      keywords: ['await シグナル', 'await get_tree().create_timer(秒).timeout', 'WorkerThreadPool'],
      pitfalls: ['別スレッドからシーンツリーを触らない（call_deferred で戻す）'],
    },
    di: {
      standard: [{ name: 'Autoload（シングルトン）', note: '標準の仕組み' }],
      trend: [{ name: 'export 変数で依存を渡す', note: 'エディタで差し替えられ、テストもしやすい', lib: false }],
    },
    dev: {
      machine: 'Windows / Mac / Linux で開発可。iOS 書き出しには Mac と Xcode が必要',
      ide: 'Godot エディタ（GDScript）/ C# なら Rider・VS Code',
      reload: 'エディタ上で実行中のシーンを変更して確認できる',
      release: 'エクスポートテンプレートで .aab / Xcode プロジェクトを出力',
      ota: 'なし（PCK ファイルの追加読み込みで素材は配信可能）',
      cost: '無料（MIT ライセンス）',
    },
    i18n: 'TranslationServer + CSV / PO ファイル',
    a11y: 'Godot 4.5 以降でスクリーンリーダー対応（AccessKit）が入った',
  },

  web: {
    lifecycle: {
      app: 'visibilitychange（表示・非表示）、pagehide / pageshow（戻る・進むのキャッシュ）、Service Worker のライフサイクル',
      appFlow: ['visible（表示中）', 'hidden（別タブ・背面）', 'frozen / discarded（ブラウザが止める・捨てる）'],
      screen: 'ページ（またはルート）の表示と破棄。Service Worker は install → activate → fetch',
      screenFlow: ['DOMContentLoaded', 'load', 'visibilitychange', 'pagehide'],
      pitfalls: ['iOS の Safari は背面のページをすぐ止める → 非表示になった時点で保存する', 'Service Worker の更新は次回の読み込みまで反映されない'],
      withState: '状態は localStorage / IndexedDB に保存し、ページが捨てられても復元できるようにする',
    },
    navigation: {
      standard: [{ name: 'History API / URL', note: 'ブラウザ標準の戻る・進む' }],
      trend: [
        { name: 'TanStack Router / React Router', note: 'フレームワークを使う場合' },
        { name: 'Phaser の Scene Manager', note: 'ゲームのシーン切り替え' },
      ],
      note: 'URL で画面を表すと、共有・ブックマーク・戻るボタンが自然に動く',
    },
    async: {
      model: 'Promise と async / await。重い処理は Web Worker',
      keywords: ['Promise', 'async / await', 'fetch', 'Web Worker'],
      pitfalls: ['重い処理はメインスレッドを止める → Web Worker'],
    },
    di: {
      standard: [{ name: 'モジュールの import', note: '多くの場合これで十分' }],
      trend: [{ name: '関数の引数で依存を渡す', note: 'テストで差し替えやすい', lib: false }],
    },
    dev: {
      machine: 'どの OS でも可',
      ide: 'VS Code など + ブラウザの開発者ツール',
      reload: 'Vite の HMR（保存すると即反映）',
      release: '静的ホスティング（Vercel・Netlify・Cloudflare Pages など）に置く',
      ota: '常に最新（URL を開けば更新済み）',
      cost: 'ストア登録料は不要。iOS でプッシュ通知を受けるにはホーム画面への追加が必要',
    },
    i18n: 'Intl API（日付・数値）+ i18next',
    a11y: '意味のある HTML 要素と ARIA 属性。キーボード操作にも対応する',
  },
}

// ---------------- 表示 ----------------

export const basicsTopics = [
  { id: 'lifecycle', label: '🔄 ライフサイクル' },
  { id: 'navigation', label: '🧭 画面遷移' },
  { id: 'async', label: '⏳ 非同期処理' },
  { id: 'di', label: '🔌 依存の注入（DI）' },
  { id: 'dev', label: '🛠️ 開発環境・配布' },
  { id: 'i18n', label: '🌐 多言語・アクセシビリティ' },
] as const
export type Topic = (typeof basicsTopics)[number]['id']

const flow = (steps: string[]) =>
  `<div class="mt-2 flex flex-wrap items-center gap-1 text-xs">${steps
    .map((s, k) => `${k ? '<span class="text-slate-500">→</span>' : ''}<span class="rounded-md bg-black/30 px-2 py-1 font-mono text-amber-100 ring-1 ring-white/10">${s}</span>`)
    .join('')}</div>`
const bullets = (items: string[], mark = '・', color = 'text-slate-400') =>
  `<ul class="mt-2 space-y-1 text-sm text-slate-200">${items.map((t) => `<li class="flex gap-1.5"><span class="${color}">${mark}</span><span>${t}</span></li>`).join('')}</ul>`
const isLib = (c: Choice, inTrend: boolean) => c.lib ?? inTrend
/** 「標準のみ」のときは第三者ライブラリを隠す */
const visibleChoices = (cs: Choice[], inTrend: boolean) => (standardOnly() ? cs.filter((c) => !isLib(c, inTrend)) : cs)
const choicePair = (what: string, std: Choice[], trend: Choice[]) => {
  const a = visibleChoices(std, false)
  const b = visibleChoices(trend, true)
  if (!a.length && !b.length) return noStandardNote(what)
  return `<div class="grid gap-4 md:grid-cols-2">${a.length ? choices('🧱 標準', a) : ''}${b.length ? choices(standardOnly() ? '🧱 標準（公式）の発展形' : '🔥 トレンド', b) : ''}</div>`
}
const choiceNames = (std: Choice[], trend: Choice[]) =>
  [...visibleChoices(std, false), ...visibleChoices(trend, true)].map((c) => c.name).join(' / ') || '標準の仕組みなし（追加ライブラリが必要）'
const choices = (title: string, cs: Choice[]) =>
  `<div><p class="text-xs font-semibold text-slate-400">${title}</p><ul class="mt-1 space-y-1 text-sm">${cs
    .map((c) => `<li><b class="text-white">${c.name}</b><span class="text-slate-400"> — ${c.note}</span></li>`)
    .join('')}</ul></div>`

function topicHtml(st: StateStack, t: Topic): string {
  const b = basics[st]
  switch (t) {
    case 'lifecycle':
      return `
        <div class="grid gap-4 md:grid-cols-2">
          <div class="rounded-xl border border-white/10 bg-white/5 p-4"><p class="text-sm font-semibold text-white">アプリ全体</p><p class="mt-1 text-sm text-slate-300">${b.lifecycle.app}</p>${flow(b.lifecycle.appFlow)}</div>
          <div class="rounded-xl border border-white/10 bg-white/5 p-4"><p class="text-sm font-semibold text-white">画面・部品</p><p class="mt-1 text-sm text-slate-300">${b.lifecycle.screen}</p>${flow(b.lifecycle.screenFlow)}</div>
        </div>
        <div class="mt-4 grid gap-4 md:grid-cols-2">
          <div class="rounded-xl border border-rose-400/25 bg-rose-400/5 p-4"><p class="text-sm font-semibold text-rose-200">つまずきやすい点</p>${bullets(b.lifecycle.pitfalls, '!', 'text-rose-300')}</div>
          <div class="rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-4"><p class="text-sm font-semibold text-emerald-200">状態管理との関係</p><p class="mt-2 text-sm text-slate-200">${b.lifecycle.withState}</p></div>
        </div>`
    case 'navigation':
      return `${choicePair('画面遷移', b.navigation.standard, b.navigation.trend)}<p class="mt-3 text-sm text-sky-200/90">💡 ${b.navigation.note}</p>`
    case 'async':
      return `<p class="text-sm text-slate-300">${b.async.model}</p><div class="mt-2 flex flex-wrap gap-1.5">${b.async.keywords
        .map((k) => `<span class="rounded-md bg-black/30 px-2 py-1 font-mono text-xs text-amber-100 ring-1 ring-white/10">${k}</span>`)
        .join('')}</div><div class="mt-3 rounded-xl border border-rose-400/25 bg-rose-400/5 p-3"><p class="text-sm font-semibold text-rose-200">つまずきやすい点</p>${bullets(b.async.pitfalls, '!', 'text-rose-300')}</div>`
    case 'di':
      return `${choicePair('依存の注入', b.di.standard, b.di.trend)}<p class="mt-3 text-xs text-slate-500">DI：画面やロジックが使う部品（API 通信・DB など）を外から渡す仕組み。テストで偽物に差し替えられる。</p>`
    case 'dev':
      return `<dl class="grid gap-3 text-sm sm:grid-cols-2">${(
        [
          ['必要なパソコン', b.dev.machine],
          ['開発ツール', b.dev.ide],
          ['変更の即時反映', b.dev.reload],
          ['リリース', b.dev.release],
          ['審査なしの更新（OTA）', b.dev.ota],
          ['費用', b.dev.cost],
        ] as const
      )
        .map(([k, v]) => `<div class="rounded-xl border border-white/10 bg-white/5 p-3"><dt class="text-xs text-slate-400">${k}</dt><dd class="mt-1 text-slate-200">${v}</dd></div>`)
        .join('')}</dl>`
    case 'i18n':
      return `<dl class="grid gap-3 text-sm sm:grid-cols-2"><div class="rounded-xl border border-white/10 bg-white/5 p-3"><dt class="text-xs text-slate-400">🌐 多言語対応</dt><dd class="mt-1 text-slate-200">${b.i18n}</dd></div><div class="rounded-xl border border-white/10 bg-white/5 p-3"><dt class="text-xs text-slate-400">♿ アクセシビリティ</dt><dd class="mt-1 text-slate-200">${b.a11y}</dd></div></dl>`
  }
}

export interface BasicsState {
  stack: StateStack
  topic: Topic
}

/** tabs を渡すとフレームワーク切り替えタブを出す。クリックは data-bs-stack / data-bs-topic */
export function basicsHtml(s: BasicsState, tabs?: StateStack[]): string {
  return `
    <div class="space-y-4">
      ${
        tabs
          ? `<div class="flex flex-wrap gap-2">${tabs
              .map(
                (t) => `<button type="button" data-bs-stack="${t}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
                  t === s.stack ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
                }">${stackLabel[t]}</button>`,
              )
              .join('')}</div>`
          : ''
      }
      <div class="flex flex-wrap gap-2">${basicsTopics
        .map(
          (t) => `<button type="button" data-bs-topic="${t.id}" class="rounded-full px-3 py-1 text-xs transition ${
            t.id === s.topic ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
          }">${t.label}</button>`,
        )
        .join('')}</div>
      <div>${topicHtml(s.stack, s.topic)}</div>
    </div>`
}

export function handleBasicsClick(target: HTMLElement, s: BasicsState): BasicsState | null {
  const btn = target.closest<HTMLButtonElement>('[data-bs-stack],[data-bs-topic]')
  if (!btn) return null
  if (btn.dataset.bsStack) return { ...s, stack: btn.dataset.bsStack as StateStack }
  if (btn.dataset.bsTopic) return { ...s, topic: btn.dataset.bsTopic as Topic }
  return null
}

/** シミュレーターの結果に出す、選んだ言語の基礎の要約（開閉式） */
export function basicsSummaryHtml(st: StateStack): string {
  const b = basics[st]
  const row = (k: string, v: string) => `<div><dt class="text-xs text-slate-500">${k}</dt><dd class="mt-0.5 text-slate-200">${v}</dd></div>`
  return `
    <details class="mt-5 rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
      <summary class="cursor-pointer font-semibold text-white">${stackLabel[st]} の基礎（ライフサイクル・画面遷移・非同期・DI・開発環境）</summary>
      <dl class="mt-3 grid gap-3 md:grid-cols-2">
        ${row('🔄 画面のライフサイクル', b.lifecycle.screenFlow.join(' → '))}
        ${row('🔄 アプリのライフサイクル', b.lifecycle.appFlow.join(' → '))}
        ${row('⚠️ つまずきやすい点', b.lifecycle.pitfalls[0])}
        ${row('🔗 状態管理との関係', b.lifecycle.withState)}
        ${row('🧭 画面遷移', choiceNames(b.navigation.standard, b.navigation.trend))}
        ${row('⏳ 非同期処理', b.async.keywords.slice(0, 4).join(' / '))}
        ${row('🔌 依存の注入', choiceNames(b.di.standard, b.di.trend))}
        ${row('🛠️ 必要なパソコン・費用', `${b.dev.machine}。${b.dev.cost}`)}
      </dl>
      <a href="#basics" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ 詳しくは「言語ごとの基礎」</a>
    </details>`
}
