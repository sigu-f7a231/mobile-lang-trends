// テストコード（ユニットテスト）とアプリテスト（UI・E2E）の道具。標準（公式）とライブラリに分ける

import type { StateStack } from './stateMgmt'

export type TestKind = 'unit' | 'app'
export type TestSrc = 'std' | 'lib' | 'device'

export interface TestTool {
  id: string
  name: string
  desc: string
}

export const testKindInfo: Record<TestKind, { title: string; desc: string }> = {
  unit: { title: 'テストコード', desc: 'ViewModel・UseCase などのロジックを、画面を動かさずに確かめるテスト（ユニットテスト）です。' },
  app: { title: 'アプリテスト', desc: 'アプリを実際に起動して、画面の操作や表示を確かめるテスト（UI テスト・E2E・スクリーンショット比較）です。' },
}
export const srcLabel: Record<TestSrc, string> = { std: '標準（公式）', lib: 'ライブラリ', device: '実機' }
/** その種類で選べるチェック（実機はアプリテストだけ） */
export const srcsOf = (kind: TestKind): TestSrc[] => (kind === 'app' ? ['std', 'lib', 'device'] : ['std', 'lib'])

const iosOnly = (st: StateStack) => st === 'swiftui'
const androidOnly = (st: StateStack) => st === 'compose'
/** 実機での確認方法（OS に合うものだけ） */
function deviceTools(st: StateStack): TestTool[] {
  const run: Record<StateStack, TestTool> = {
    swiftui: t('dev-run', 'Xcode から実機で実行', 'iPhone を Mac につないで直接インストールして確認'),
    compose: t('dev-run', 'Android Studio から実機で実行', 'USB / Wi-Fi デバッグでつないだ Android 端末に直接インストール'),
    flutter: t('dev-run', 'flutter run で実機実行', 'つないだ iPhone・Android 端末で動かし、ホットリロードで確認'),
    rn: t('dev-run', 'Expo Go / 開発ビルドで実機実行', 'QR コードを読み込むだけで手元の端末で確認できる'),
    kmp: t('dev-run', 'Android Studio・Xcode から実機で実行', 'Android は Android Studio、iOS は Xcode から端末にインストール'),
    unity: t('dev-run', 'Build And Run で実機実行', 'Unity から端末にビルドして直接起動'),
    godot: t('dev-run', 'ワンクリックデプロイで実機実行', 'Godot エディターから Android / iOS 端末に送って起動'),
    web: t('dev-run', 'スマホのブラウザで確認', '同じネットワークの端末から開発サーバーを開く'),
  }
  const list = [run[st]]
  if (!androidOnly(st)) list.push(t('testflight', 'TestFlight で配布', 'iOS のテスト版を最大 1 万人に配って実機で試してもらう'))
  if (!iosOnly(st)) list.push(t('play-internal', 'Google Play 内部テスト / Firebase App Distribution', 'Android のテスト版をテスターの端末に配る'))
  if (!iosOnly(st)) list.push(t('test-lab', 'Firebase Test Lab', 'Google のデータセンターにある多数の実機で自動テスト'))
  list.push(t('device-farm', 'AWS Device Farm / BrowserStack', 'クラウド上の多数の実機（iOS・Android）で手動・自動テスト'))
  return list
}
/** 種類・フレームワーク・チェックごとの候補 */
export const toolsOf = (kind: TestKind, st: StateStack, src: TestSrc): TestTool[] => (src === 'device' ? (kind === 'app' ? deviceTools(st) : []) : testTools[kind][st][src])

const t = (id: string, name: string, desc: string): TestTool => ({ id, name, desc })

export const testTools: Record<TestKind, Record<StateStack, Record<'std' | 'lib', TestTool[]>>> = {
  unit: {
    flutter: {
      std: [t('flutter_test', 'flutter_test', 'Flutter SDK 同梱。ロジックと Widget のテストが書ける')],
      lib: [
        t('mocktail', 'mocktail', 'コード生成なしでモックを作れる。Flutter で定番'),
        t('mockito-dart', 'mockito', 'build_runner でモックを生成する古くからの定番'),
        t('bloc_test', 'bloc_test', 'BLoC / Cubit の状態の流れを簡潔にテスト'),
      ],
    },
    rn: {
      std: [t('jest-rn', 'Jest（RN テンプレート同梱）', 'React Native の新規プロジェクトに最初から入っている')],
      lib: [
        t('rntl', 'React Native Testing Library', 'コンポーネントを利用者の目線でテストする定番'),
        t('msw', 'MSW', 'API 通信をモックしてテストする'),
      ],
    },
    swiftui: {
      std: [
        t('swift-testing', 'Swift Testing', 'Xcode 16 からの新しい公式。@Test と #expect で書ける'),
        t('xctest', 'XCTest', '従来からの公式。既存プロジェクトで多い'),
      ],
      lib: [
        t('quick-nimble', 'Quick / Nimble', 'BDD 風に describe / it で書ける'),
        t('snapshot-swift', 'swift-snapshot-testing', 'View や値をスナップショットで比較'),
        t('viewinspector', 'ViewInspector', 'SwiftUI の View の中身を検査'),
      ],
    },
    compose: {
      std: [
        t('junit4', 'JUnit 4 + kotlinx-coroutines-test', 'Android のテンプレート標準。コルーチンも公式ライブラリで扱える'),
      ],
      lib: [
        t('mockk', 'MockK', 'Kotlin 向けのモック。Android で定番'),
        t('turbine', 'Turbine', 'Flow の値の流れを簡潔にテスト'),
        t('kotest', 'Kotest', 'BDD など多様な書き方ができるテストフレームワーク'),
        t('robolectric', 'Robolectric', 'エミュレーターなしで Android の API を使うテスト'),
      ],
    },
    kmp: {
      std: [t('kotlin-test', 'kotlin.test', 'Kotlin 公式。共通コード（commonTest）で両 OS 分を書ける')],
      lib: [
        t('kotest-kmp', 'Kotest', 'マルチプラットフォーム対応のテストフレームワーク'),
        t('mokkery', 'Mokkery', 'KMP の共通コードで使えるモック'),
        t('turbine-kmp', 'Turbine', 'Flow のテスト（KMP 対応）'),
      ],
    },
    unity: {
      std: [t('utf-edit', 'Unity Test Framework（EditMode）', 'Unity 公式。NUnit で C# のロジックをテスト')],
      lib: [
        t('nsubstitute', 'NSubstitute', 'C# のモックライブラリ'),
        t('moq', 'Moq', 'C# の定番モックライブラリ'),
      ],
    },
    godot: {
      std: [],
      lib: [
        t('gut', 'GUT', 'GDScript 用のテストフレームワークで最も使われている'),
        t('gdunit4', 'gdUnit4', 'GDScript / C# 対応。エディター内で実行できる'),
      ],
    },
    web: {
      std: [t('node-test', 'node:test', 'Node.js 標準のテストランナー')],
      lib: [t('vitest', 'Vitest', 'Vite と相性が良い高速なテスト'), t('jest', 'Jest', '定番のテストフレームワーク')],
    },
  },
  app: {
    flutter: {
      std: [
        t('integration_test', 'integration_test', 'Flutter 公式。実機・エミュレーターでアプリを動かしてテスト'),
        t('golden', 'Golden テスト（flutter_test）', '画面の見た目を画像で比較（公式機能）'),
      ],
      lib: [
        t('patrol', 'Patrol', '権限ダイアログなど OS の画面も操作できる'),
        t('maestro-f', 'Maestro', 'YAML で操作手順を書く。どのフレームワークでも使える'),
        t('alchemist', 'Alchemist', 'Golden テストを扱いやすくする'),
      ],
    },
    rn: {
      std: [],
      lib: [
        t('detox', 'Detox', 'React Native 向けの E2E テストの定番'),
        t('maestro-rn', 'Maestro', 'YAML で操作手順を書く。Expo でも使いやすい'),
        t('appium-rn', 'Appium', '多くの言語から操作できる老舗の E2E'),
      ],
    },
    swiftui: {
      std: [t('xcuitest', 'XCUITest', 'Xcode 公式の UI テスト')],
      lib: [
        t('maestro-s', 'Maestro', 'YAML で操作手順を書く'),
        t('snapshot-ui', 'swift-snapshot-testing', '画面のスクリーンショット比較'),
        t('appium-s', 'Appium', '多くの言語から操作できる老舗の E2E'),
      ],
    },
    compose: {
      std: [
        t('compose-ui-test', 'Compose UI Test', 'Jetpack 公式。createComposeRule で画面をテスト'),
        t('espresso', 'Espresso', 'Android 公式の UI テスト（View 時代から）'),
      ],
      lib: [
        t('roborazzi', 'Roborazzi', 'エミュレーターなしでスクリーンショット比較'),
        t('paparazzi', 'Paparazzi', 'JVM 上でスクリーンショット比較'),
        t('kaspresso', 'Kaspresso', 'Espresso を読みやすく安定させる'),
        t('maestro-c', 'Maestro', 'YAML で操作手順を書く'),
      ],
    },
    kmp: {
      std: [
        t('cmp-ui-test', 'Compose Multiplatform UI テスト', 'runComposeUiTest で共通コードから画面をテスト'),
        t('xcuitest-kmp', 'XCUITest（iOS 側）', 'iOS アプリとしての動作を Xcode でテスト'),
      ],
      lib: [t('maestro-k', 'Maestro', '両 OS 同じ手順で E2E を書ける'), t('appium-k', 'Appium', '多くの言語から操作できる老舗の E2E')],
    },
    unity: {
      std: [t('utf-play', 'Unity Test Framework（PlayMode）', 'シーンを実際に動かしてテスト')],
      lib: [t('alttester', 'AltTester', 'ビルドしたゲームを外から操作して E2E'), t('airtest', 'Airtest / Poco', '画像認識でゲーム画面を操作')],
    },
    godot: {
      std: [],
      lib: [t('gut-scene', 'GUT（シーンテスト）', 'シーンを読み込んで操作をシミュレート'), t('gdunit4-scene', 'gdUnit4 Scene Runner', '入力を送ってシーンをテスト')],
    },
    web: {
      std: [],
      lib: [t('playwright', 'Playwright', 'ブラウザを操作する E2E の主流'), t('cypress', 'Cypress', 'ブラウザで動かす E2E')],
    },
  },
}

export interface TestSel {
  on: Record<TestSrc, boolean>
  pick: Record<TestSrc, string | null>
}
export const emptyTestSel = (): TestSel => ({ on: { std: false, lib: false, device: false }, pick: { std: null, lib: null, device: null } })

const nameOf = (kind: TestKind, st: StateStack, src: TestSrc, id: string | null) => toolsOf(kind, st, src).find((x) => x.id === id)?.name

/** 一行まとめ */
export function testText(kind: TestKind, st: StateStack, s: TestSel): string {
  const parts = srcsOf(kind)
    .map((src) => s.on[src] && nameOf(kind, st, src, s.pick[src]) && `${src === 'std' ? '標準' : srcLabel[src]}：${nameOf(kind, st, src, s.pick[src])}`)
    .filter(Boolean)
  return parts.length ? parts.join(' ＋ ') : '使わない'
}

/** チェックと候補を整える（チェックした種類で候補が未選択なら先頭を選ぶ） */
export function prepareTestSel(kind: TestKind, st: StateStack, s: TestSel): void {
  for (const src of ['std', 'lib', 'device'] as const) {
    const list = toolsOf(kind, st, src)
    if (!list.length) s.on[src] = false
    if (!s.on[src]) s.pick[src] = null
    else if (!list.some((x) => x.id === s.pick[src])) s.pick[src] = list[0].id
  }
}

/** ステップ用：標準／ライブラリのチェックと、チェックしたものの候補 */
export function testStepHtml(kind: TestKind, st: StateStack, stackName: string, s: TestSel): string {
  const box = (src: TestSrc) => {
    const list = toolsOf(kind, st, src)
    const off = !list.length
    const on = s.on[src]
    return `<button type="button" data-test-kind="${kind}" data-test-src="${src}" ${off ? 'disabled' : ''} class="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ring-1 transition ${
      on ? 'bg-sky-500/20 font-semibold text-white ring-sky-400' : off ? 'cursor-not-allowed bg-black/20 text-slate-500 ring-white/5' : 'bg-white/5 ring-white/10 hover:bg-white/10'
    }"><span class="inline-flex h-4 w-4 items-center justify-center rounded border ${on ? 'border-sky-300 bg-sky-300 text-slate-900' : 'border-white/40'} text-[11px]">${on ? '✓' : ''}</span>${srcLabel[src]}${src === 'device' ? 'で確認する' : 'を使う'}${
      off ? `<span class="text-xs font-normal">（${stackName} には${src === 'std' ? '公式のものがありません' : '候補がありません'}）</span>` : ''
    }</button>`
  }
  const picks = (src: TestSrc) => {
    if (!s.on[src]) return ''
    const sel = s.pick[src]
    return `<div><p class="text-sm font-semibold text-slate-300">${src === 'device' ? '実機での確認方法を選ぶ' : `${srcLabel[src]}から選ぶ`}</p><div class="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${toolsOf(kind, st, src)
      .map((x) => {
        const on = x.id === sel
        return `<button type="button" data-test-pick="${kind}" data-test-src="${src}" data-v="${x.id}" class="rounded-xl border p-3 text-left text-sm transition ${
          on ? 'border-amber-300 bg-amber-300/15 ring-1 ring-amber-300' : 'border-white/10 bg-white/5 hover:bg-white/10'
        }"><p class="font-semibold text-white"><span class="mr-2 inline-block h-3 w-3 rounded-full border ${on ? 'border-amber-300 bg-amber-300' : 'border-white/40'}"></span>${x.name}</p><p class="mt-1 text-xs text-slate-400">${x.desc}</p></button>`
      })
      .join('')}</div></div>`
  }
  return `<div class="space-y-4">
    <div class="flex flex-wrap gap-2">${srcsOf(kind).map(box).join('')}</div>
    ${srcsOf(kind).some((x) => s.on[x]) ? srcsOf(kind).map(picks).join('') : `<p class="rounded-xl border border-dashed border-white/15 p-3 text-sm text-slate-500">チェックなし：${testKindInfo[kind].title}は使いません（あとから追加できます）。</p>`}
  </div>`
}
