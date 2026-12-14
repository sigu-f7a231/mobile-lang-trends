// 「はじめの一歩」：ステップの答え（⑥ の UI・開発環境など）から、最初にやることを具体的に出す
// はじめてモード：必要なもの・最初の 1 時間・公式チュートリアル
// 上級者モード：プロジェクト作成・パッケージ・Lint・CI・開発と本番の分け方・配布

import type { Target } from './appTypes'
import { uiOf, type UiId } from './platform'

interface Link {
  name: string
  url: string
}

interface Setup {
  /** 用意するもの（パソコン・アプリ） */
  needs: string[]
  /** プロジェクトの作り方（コマンドがあれば cmd） */
  create: string
  cmd?: string
  /** 動かし方 */
  run: string
  tutorials: Link[]
}

/** 開発環境ごとの始め方（Playgrounds・DartPad・Snack などは UI の既定より優先） */
const envSetup: Record<string, Setup> = {
  playgrounds: {
    needs: ['iPad または Mac', 'Swift Playgrounds（App Store から無料）'],
    create: 'Swift Playgrounds を開き、「App」を選んで新しい App プレイグラウンドを作る',
    run: '右側のプレビューに、書いたコードの画面がその場で表示される',
    tutorials: [
      { name: 'Swift Playgrounds（App Store）', url: 'https://apps.apple.com/app/swift-playground/id908519492' },
      { name: 'Apple：SwiftUI チュートリアル', url: 'https://developer.apple.com/tutorials/swiftui' },
    ],
  },
  dartpad: {
    needs: ['ブラウザだけ（インストール不要）'],
    create: 'DartPad を開き、上のメニューから Flutter のサンプルを選ぶ',
    run: '「Run」を押すと、右側に画面が表示される',
    tutorials: [
      { name: 'DartPad', url: 'https://dartpad.dev' },
      { name: 'Flutter：学習パスウェイ（公式）', url: 'https://docs.flutter.dev/learn/pathway' },
    ],
  },
  snack: {
    needs: ['ブラウザ', 'スマホに Expo Go アプリ（無料）'],
    create: 'Expo Snack を開くと、そのまま編集できるサンプルが表示される',
    run: '画面の QR コードをスマホの Expo Go で読み取ると、実機で動く',
    tutorials: [
      { name: 'Expo Snack', url: 'https://snack.expo.dev' },
      { name: 'Expo：チュートリアル', url: 'https://docs.expo.dev/tutorial/introduction/' },
    ],
  },
}

const xcode: Setup = {
  needs: ['Mac', 'Xcode（Mac App Store から無料）'],
  create: 'Xcode で File → New → Project → iOS の「App」を選ぶ',
  run: '上の ▶（⌘R）を押すと、シミュレーターで動く',
  tutorials: [
    { name: 'Apple：Develop in Swift チュートリアル', url: 'https://developer.apple.com/tutorials/develop-in-swift' },
    { name: 'Apple：SwiftUI チュートリアル', url: 'https://developer.apple.com/tutorials/swiftui' },
  ],
}
const studio = (tpl: string): Setup => ({
  needs: ['Windows・Mac・Linux のパソコン', 'Android Studio（無料）'],
  create: `Android Studio で New Project → 「${tpl}」を選ぶ`,
  run: '上の ▶ Run を押すと、エミュレーター（仮想の Android 端末）で動く',
  tutorials: [
    { name: 'Android Studio のダウンロード', url: 'https://developer.android.com/studio' },
    { name: 'Android Basics with Compose（公式コース）', url: 'https://developer.android.com/courses/android-basics-compose/course' },
  ],
})

const uiSetup: Record<UiId, Setup> = {
  swiftui: xcode,
  uikit: { ...xcode, create: 'Xcode で File → New → Project → iOS の「App」を選び、Interface を「Storyboard」にする', tutorials: [{ name: 'Apple：UIKit ドキュメント', url: 'https://developer.apple.com/documentation/uikit' }, xcode.tutorials[0]] },
  compose: studio('Empty Activity'),
  views: {
    ...studio('Empty Views Activity'),
    tutorials: [
      { name: 'Android Studio のダウンロード', url: 'https://developer.android.com/studio' },
      { name: 'Android：XML レイアウトの基本', url: 'https://developer.android.com/develop/ui/views/layout/declaring-layout' },
    ],
  },
  kmp: {
    needs: ['パソコン（iOS 版も作るなら Mac）', 'Android Studio（Kotlin Multiplatform プラグイン）', 'iOS 版には Xcode'],
    create: 'Kotlin Multiplatform ウィザード（kmp.jetbrains.com）で Android と iOS を選んでプロジェクトを作り、Android Studio で開く',
    run: '実行構成で Android か iOS を選んで ▶ を押す',
    tutorials: [
      { name: 'Kotlin Multiplatform ウィザード', url: 'https://kmp.jetbrains.com' },
      { name: 'Kotlin Multiplatform：はじめに（公式）', url: 'https://kotlinlang.org/docs/multiplatform/get-started.html' },
    ],
  },
  flutter: {
    needs: ['パソコン（iOS 版も作るなら Mac）', 'Flutter SDK', 'VS Code か Android Studio', 'Android Studio（エミュレーター用）・iOS 版には Xcode'],
    create: 'ターミナルでプロジェクトを作る（flutter doctor で足りないものを確認できる）',
    cmd: 'flutter doctor\nflutter create my_app\ncd my_app\nflutter run',
    run: 'flutter run で、つないだ端末かエミュレーターで動く。保存するとホットリロードで画面がすぐ変わる',
    tutorials: [
      { name: 'Flutter：インストールとセットアップ', url: 'https://docs.flutter.dev/install' },
      { name: 'Flutter：学習パスウェイ（公式）', url: 'https://docs.flutter.dev/learn/pathway' },
    ],
  },
  rn: {
    needs: ['パソコン（Node.js）', 'スマホに Expo Go アプリ（無料。Mac がなくても iPhone で試せる）'],
    create: 'ターミナルでプロジェクトを作る',
    cmd: 'npx create-expo-app@latest my-app\ncd my-app\nnpx expo start',
    run: '表示された QR コードをスマホの Expo Go で読み取ると、実機で動く',
    tutorials: [
      { name: 'Expo：チュートリアル', url: 'https://docs.expo.dev/tutorial/introduction/' },
      { name: 'React Native：公式ドキュメント', url: 'https://reactnative.dev/docs/getting-started' },
    ],
  },
  unity: {
    needs: ['パソコン（iOS 版を書き出すには Mac と Xcode）', 'Unity Hub と Unity エディター（個人・小規模なら無料の Personal）', 'iOS / Android Build Support モジュール'],
    create: 'Unity Hub で「New project」→ 2D か 3D のテンプレートを選ぶ',
    run: 'エディター上部の ▶ で、ゲーム画面がその場で動く',
    tutorials: [
      { name: 'Unity Hub（インストール方法）', url: 'https://docs.unity.com/en-us/hub' },
      { name: 'Unity Learn（公式の学習サイト）', url: 'https://learn.unity.com' },
    ],
  },
  godot: {
    needs: ['パソコン（iOS 版を書き出すには Mac と Xcode）', 'Godot エディター（無料・オープンソース）', '書き出し用のエクスポートテンプレート'],
    create: 'Godot を開き、プロジェクトマネージャーで「新規作成」',
    run: '右上の ▶（F5）で、ゲームがその場で動く',
    tutorials: [
      { name: 'Godot のダウンロード', url: 'https://godotengine.org/download' },
      { name: 'Godot：ステップ・バイ・ステップ', url: 'https://docs.godotengine.org/en/stable/getting_started/step_by_step/' },
    ],
  },
}

/** 上級者向け：Lint・テストの実行・開発と本番の分け方・配布 */
interface Pro {
  lint: string
  test: string
  flavors: string
  /** 配布（iOS / Android。片方の OS だけのときはそちらだけ出す） */
  ship: string | { ios: string; android: string }
}
const appleShip = 'Xcode の Archive → App Store Connect にアップロード → TestFlight でテスト配信'
const playShip = './gradlew bundleRelease で AAB を作り、Play Console の内部テストに出す'
const pro: Record<UiId, Pro> = {
  swiftui: { lint: 'SwiftLint ・ swift-format', test: "xcodebuild test -scheme MyApp -destination 'platform=iOS Simulator,name=iPhone 16'", flavors: 'Build Configuration（Debug / Release）と Scheme を開発用・本番用に分け、xcconfig で接続先を切り替える', ship: appleShip },
  uikit: { lint: 'SwiftLint ・ swift-format', test: "xcodebuild test -scheme MyApp -destination 'platform=iOS Simulator,name=iPhone 16'", flavors: 'Build Configuration と Scheme を分け、xcconfig で接続先を切り替える', ship: appleShip },
  compose: { lint: 'ktlint ・ detekt ・ Android Lint', test: './gradlew test（UI テストは ./gradlew connectedAndroidTest）', flavors: 'Gradle の productFlavors で dev / prod を分け、BuildConfig に接続先を入れる', ship: playShip },
  views: { lint: 'ktlint ・ Android Lint', test: './gradlew test（UI テストは ./gradlew connectedAndroidTest）', flavors: 'Gradle の productFlavors で dev / prod を分ける', ship: playShip },
  kmp: { lint: 'ktlint ・ detekt', test: './gradlew check（共通コードのテストもまとめて実行）', flavors: 'Android は productFlavors、iOS は Xcode の Scheme で分け、接続先は共通コードの設定で切り替える', ship: { android: playShip, ios: appleShip } },
  flutter: { lint: 'flutter analyze（flutter_lints）・ dart format', test: 'flutter test（結合テストは flutter test integration_test）', flavors: '--flavor と --dart-define-from-file で dev / prod の設定ファイルを切り替える', ship: { android: 'flutter build appbundle → Play Console の内部テスト', ios: 'flutter build ipa → App Store Connect → TestFlight' } },
  rn: { lint: 'ESLint ・ Prettier ・ TypeScript（tsc --noEmit）', test: 'npx jest', flavors: 'app.config.ts と eas.json のビルドプロファイル（development / preview / production）で切り替える', ship: { android: 'eas build -p android でビルドし、eas submit で Google Play の内部テストに出す', ios: 'eas build -p ios でビルドし、eas submit で TestFlight に出す（Mac がなくてもよい）' } },
  unity: { lint: 'エディターの Roslyn アナライザー・ .editorconfig', test: 'Unity Test Runner（CI では -batchmode -runTests）', flavors: 'Scripting Define Symbols とビルドプロファイルで開発・本番を分ける', ship: { android: 'Build Settings で Android（AAB）を書き出し、Play Console の内部テストに出す', ios: 'Build Settings で Xcode プロジェクトを書き出し、Xcode から TestFlight に出す' } },
  godot: { lint: 'gdtoolkit（gdlint・gdformat）', test: 'GUT か gdUnit4 でテストを書き、CI ではヘッドレス実行', flavors: 'エクスポートプリセットと Feature Tag で開発・本番を分ける', ship: { android: 'エクスポートで Android（AAB）を書き出し、Play Console の内部テストに出す', ios: 'エクスポートで Xcode プロジェクトを書き出し、Xcode から TestFlight に出す' } },
}

export interface FirstStepInput {
  ui: UiId
  env: string | null
  target: Target
  ideaName: string
  ideaHint: string
  /** 公開・収益化が目的か */
  publish: boolean
  /** 公開せず、ポートフォリオが目的か */
  portfolio: boolean
  stateName: string
  folder: string
  devData: string
  prodData: string
  unitTest: string
  appTest: string
  usesServer: boolean
  feats: string[]
}

const shipFor = (p: Pro, t: Target) =>
  typeof p.ship === 'string' ? p.ship : t === 'both' ? `Android：${p.ship.android}／iOS：${p.ship.ios}` : p.ship[t]
const setupFor = (ui: UiId, env: string | null) => (env && envSetup[env]) || uiSetup[ui]
/** Android だけなら iOS 用の準備（Mac・Xcode）は出さない */
const needsFor = (s: Setup, t: Target) =>
  t === 'android'
    ? s.needs.filter((n) => !/^iOS/.test(n)).map((n) => n.replace(/（iOS 版[^）]*）/, '').replace(/・iOS 版には Xcode/, ''))
    : s.needs

const linkList = (ls: Link[]) =>
  `<ul class="mt-1 space-y-1">${ls.map((l) => `<li>🔗 <a href="${l.url}" target="_blank" rel="noopener" class="text-sky-300 underline hover:text-sky-200">${l.name}</a></li>`).join('')}</ul>`
const codeBlock = (cmd: string) =>
  `<pre class="mt-2 overflow-x-auto rounded-lg bg-black/40 p-3 text-xs text-slate-200"><code>${cmd}</code></pre>`
const box = (title: string, body: string) =>
  `<div class="rounded-xl border border-white/10 bg-white/5 p-4"><p class="text-sm font-semibold text-white">${title}</p><div class="mt-1 text-sm text-slate-300">${body}</div></div>`
const ol = (items: string[]) =>
  `<ol class="mt-1 space-y-1.5">${items.map((t, k) => `<li class="flex gap-2"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-300 text-xs font-bold text-slate-900">${k + 1}</span><span>${t}</span></li>`).join('')}</ol>`

/** ストアに出すときの費用（作って試すだけなら無料） */
function costs(t: Target): string[] {
  return [
    t !== 'android' && 'App Store：Apple Developer Program（年 99 米ドル）。自分の iPhone で試すだけなら無料の Apple アカウントでよい（入れたアプリは 7 日で期限切れ・1 台に 3 本まで）',
    t !== 'ios' && 'Google Play：デベロッパー登録（最初に 1 回 25 米ドル）。個人のアカウントは、公開前にテスターに使ってもらうテスト期間が必要',
  ].filter(Boolean) as string[]
}

/** はじめてモード：必要なもの・今日やること・公式チュートリアル */
export function beginnerFirstStepHtml(x: FirstStepInput): string {
  const u = uiOf(x.ui)!
  const s = setupFor(x.ui, x.env)
  const envName = u.envs.find((e) => e.id === x.env)?.name ?? u.envs[0].name
  const today = [
    s.needs.length > 1 ? '上の「用意するもの」をインストールする（どれも無料）' : `${s.needs[0]}を用意する`,
    s.create,
    s.run,
    '最初から入っている「Hello, world!」などの文字を書き換えて、画面が変わるのを確かめる',
    `「${x.ideaName}」のいちばん大事な画面を 1 つだけ作る（${x.ideaHint}）`,
  ]
  return `
    <div id="first-step" class="rounded-2xl border-2 border-emerald-400/50 bg-emerald-400/10 p-6">
      <p class="text-xs font-semibold text-emerald-300">🌱 はじめてモード</p>
      <h3 class="mt-1 text-xl font-bold text-white">はじめの一歩：${u.name}（${envName}）で今日 1 画面動かす</h3>
      <p class="mt-1 text-sm text-slate-400">⑩〜⑲（設計・テスト・データの置き場所など）はおすすめで決めてあります。まずは下の順番で、1 画面が動くところまで進めましょう。慣れたら上級者モードで見直せます。</p>
      <div class="mt-4 grid gap-3 md:grid-cols-2">
        ${box('🧰 用意するもの', `<ul class="space-y-0.5">${needsFor(s, x.target).map((n) => `<li>・${n}</li>`).join('')}</ul>`)}
        ${box('💴 お金がかかるのは公開するときだけ', `<ul class="space-y-0.5">${costs(x.target).map((n) => `<li>・${n}</li>`).join('')}</ul>${x.publish ? '' : '<p class="mt-1 text-xs text-slate-500">自分用・ポートフォリオなら、登録しなくても作って試せます。</p>'}`)}
      </div>
      <div class="mt-3 rounded-xl border border-white/10 bg-white/5 p-4">
        <p class="text-sm font-semibold text-white">✅ 今日やること（1 時間くらい）</p>
        <div class="mt-1 text-sm text-slate-200">${ol(today)}</div>
        ${s.cmd ? `<p class="mt-3 text-xs text-slate-400">ターミナルに 1 行ずつ入力します：</p>${codeBlock(s.cmd)}` : ''}
      </div>
      <div class="mt-3 grid gap-3 md:grid-cols-2">
        ${box('📚 公式のチュートリアル（無料）', linkList(s.tutorials))}
        ${box('🧭 慣れてきたら', `<ul class="space-y-0.5"><li>・画面を 2 つに増やして、行き来できるようにする</li><li>・入力した内容を保存する（${x.devData}）</li>${x.feats.length ? `<li>・⑦ の機能（${x.feats.join('・')}）を 1 つ入れる</li>` : ''}<li>・上級者モードに切り替えて、⑩〜⑲ を自分で選び直す</li></ul>`)}
      </div>
    </div>`
}

/** 上級者モード：プロジェクトの土台を作るところまで */
export function expertFirstStepHtml(x: FirstStepInput): string {
  const u = uiOf(x.ui)!
  const s = setupFor(x.ui, x.env)
  const p = pro[x.ui]
  const proto = x.env === 'playgrounds' || x.env === 'dartpad' || x.env === 'snack'
  const steps = [
    proto ? `${s.create}（試作が固まったら ${u.envs[0].name} のプロジェクトに移す）` : s.create,
    'Git リポジトリを作り、.gitignore と README（①〜⑲ で決めた構成）を置く',
    x.folder === '1 ファイル構成'
      ? `⑩ の 1 ファイル構成で、⑮ の ${x.stateName} を使って最初の画面を動かす（画面が増えたら ⑩ を見直す）`
      : `⑪ のフォルダ構成（${x.folder}）の骨組みを作り、⑮ の ${x.stateName} で最初の画面を動かす`,
    `Lint・フォーマッターを入れる：${p.lint}`,
    x.unitTest !== '使わない' ? `⑬ のテスト（${x.unitTest}）を 1 本書き、CI（GitHub Actions など）で実行する：<code class="text-xs">${p.test}</code>` : `テストは ⑬ で選んでいません。最低限 CI でビルドとテストを回す：<code class="text-xs">${p.test}</code>`,
    x.usesServer || x.devData !== x.prodData ? `開発と本番を分ける：${p.flavors}（${x.devData === x.prodData ? `開発・本番とも ${x.devData}` : `開発：${x.devData} ／ 本番：${x.prodData}`}）` : `データの置き場所：${x.devData}`,
    x.appTest !== '使わない' ? `⑭ のアプリテスト（${x.appTest}）を CI に足す` : '',
    x.publish ? `早めにテスト配信の流れを作る：${shipFor(p, x.target)}` : x.portfolio ? 'GitHub に公開し、README に構成図と設計の理由を書く' : '',
  ].filter(Boolean)
  return `
    <div id="first-step" class="rounded-2xl border-2 border-sky-400/50 bg-sky-400/10 p-6">
      <p class="text-xs font-semibold text-sky-300">🛠️ 上級者モード</p>
      <h3 class="mt-1 text-xl font-bold text-white">はじめの一歩：${u.name} のプロジェクトの土台を作る</h3>
      <p class="mt-1 text-sm text-slate-400">①〜⑲ で決めた構成で、最初の 1 日〜数日で用意しておきたいことです。機能を作り始める前に、テスト・CI・開発と本番の切り替えまで通しておくと後が楽になります。</p>
      <div class="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <p class="text-sm font-semibold text-white">✅ やること</p>
        <div class="mt-1 text-sm text-slate-200">${ol(steps)}</div>
        ${s.cmd ? codeBlock(s.cmd) : ''}
      </div>
      <div class="mt-3 grid gap-3 md:grid-cols-3">
        ${box('🧰 用意するもの', `<ul class="space-y-0.5">${needsFor(s, x.target).map((n) => `<li>・${n}</li>`).join('')}</ul>`)}
        ${box('🚀 配布', `${shipFor(p, x.target)}<ul class="mt-1 space-y-0.5 text-xs text-slate-400">${costs(x.target).map((n) => `<li>・${n}</li>`).join('')}</ul>`)}
        ${box('📚 公式ドキュメント', linkList(s.tutorials))}
      </div>
    </div>`
}
