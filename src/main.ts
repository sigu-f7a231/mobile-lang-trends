import './style.css'
import {
  approaches,
  dualShare,
  frameworks,
  ratingLabel,
  languages,
  eras,
  milestones,
  platformLabel,
  type Language,
  type Framework,
  type Platform,
  type Rating,
  type Status,
} from './data'
import {
  appTypes,
  needs,
  purposes,
  recommend,
  type AppType,
  type Answers,
  type Purpose,
  type Skill,
  type Stack,
  type Target,
} from './appTypes'
import { appIdeas, findIdea, ideasOf, levelInfo, scaleNote, scaleStyle, type AppIdea, type IdeaLevel, type Scale } from './appIdeas'
import { libToggleHtml, setLibMode, standardOnly, type LibMode } from './libPref'
import { basicsHtml, handleBasicsClick, type BasicsState } from './stackBasics'
import { apiChosenHtml, apiReferenceHtml } from './apiStack'
import { bestPat, comboFacts, comboFor, comboResultHtml, handleComboClick, patternOk, stackOk, stepPatternHtml, type ComboState } from './combo'
import { buildSummary, type Summary } from './summary'
import { appleDeviceInfo, featPlan, featUse, featuresFor, genreFits, misfits, shortName, langInfo, langsFor, osFeatures, recommendUi, supportOf, uiOf, uisFor, type AppleDevice, type Lang, type OsFeature, type UiId } from './platform'
import { emptyTestSel, prepareTestSel, testKindInfo, testStepHtml, testText, testTools, type TestKind, type TestSel, type TestSrc } from './testTools'
import {
  candidatesFor,
  emptyProfile,
  featureInfo,
  featureOrder,
  goalInfo,
  goalsLabel,
  hasGoal,
  handleProfileClick,
  ideaBadges,
  isActive,
  type Feature,
  metaOf,
  planFor,
  planHtml,
  portfolioScore,
  profileHtml,
  variantName,
  type Candidate,
  type Goal,
  judgeIdea,
  beginnerExtraHtml,
  BEGINNER_AI_SKILLS,
  BEGINNER_GOAL_DETAILS,
  detailLabels,
  detailRow,
  detailUses,
  type Profile,
} from './ideaFilter'
import {
  caHtml,
  caSummary,
  featureName,
  guessScale,
  handleCaClick,
  initCa,
  orgName,
  patterns,
  processName,
  scaleInfo,
  bestOrg,
  bestProcess,
  orgTreeHtml,
  stepOrgHtml,
  stepProcessHtml,
  suitedPatterns,
  type CaMarks,
  type CaState,
  type Org,
  type Pattern,
  type Process,
  type Scale as CaScale,
  stackFit,
} from './codeArch'
import {
  guessComplexity,
  handleStateClick,
  initState,
  stackLabel,
  stateChosenHtml,
  stateHtml,
  stateReferenceHtml,
  stateStacksOf,
  stateSummary,
  type StateStack,
  type StateState,
} from './stateMgmt'
import { apiHtml, apiSummary, handleApiClick, initialApi, type ApiState } from './apiStack'
import { archHtml, archPatterns, archReferenceHtml, bestPattern, type ArchState, type Cloud } from './cloudArch'
import {
  archEntry,
  dbOptions,
  providerStyle,
  recommendDb,
  thirdPartyLocal,
  trendStyle,
  type DbCandidate,
  type DbKind,
  type DbOption,
  type Provider,
} from './databases'
import { beginnerFirstStepHtml, expertFirstStepHtml } from './firstStep'

/** ステップのモード：はじめて（①〜⑨ だけ聞き、⑩〜⑲ はおすすめで決める）／上級者（すべて自分で選ぶ） */
type Mode = 'beginner' | 'expert'
let mode: Mode = localStorage.getItem('finder-mode') === 'expert' ? 'expert' : 'beginner'
/** はじめてモードで聞くステップ（②〜⑨）。① は「はじめて」に固定し、⑩〜⑲ はおすすめで自動で決める */
const BEGINNER_STEPS = [4, 5, 6, 18, 7, 19, 2, 3]
const INTRO_EXPERT =
  '「誰が使うか → OS → 何で作るか → 入れたい機能 → 何を作るか → 設計 → データの置き場所」の順に答えると、言語・設計パターン・状態管理・DB・API までまとめて決まります。言語・フレームワーク（⑥）、設計パターン（⑩）、状態管理（⑮）もここで一度だけ選び、結果ではそれをそのまま使います。1 問ずつ答えると次の質問に進みます。上の番号を押せば、前の答えに戻って変えられます。'
const INTRO_BEGINNER =
  '「何のために作る？ → どの OS？ → 何で作る？ → 何を作る？」の 8 問くらいに答えるだけです。むずかしい設計やテストの決めごとはおすすめで決めておくので、分からないところは ⭐ おすすめを選べば大丈夫です。最後に「今日 1 画面動かす」までの手順が出ます。'
const FEAT_NOTE_EXPERT =
  '共通の機能は押すたびに「入れる → 入れない → どちらでも」と切り替わります。下の OS ごとの機能は、⑥ で選んだ UI で使えるかを ◎ そのまま / ○ プラグインで / △ ネイティブコードが必要 で示します。'
const FEAT_NOTE_BEGINNER =
  '入れてみたい機能があれば押してください（もう一度押すと外れます）。なければ何も選ばずに「次へ」で大丈夫です。下の OS の機能の ◎ はそのまま使える、○ は追加の部品（プラグイン）で使える、△ は少しむずかしい、という目安です。'
/** はじめてモードで出す OS の機能（名前を聞いて何をするか分かるもの） */
const BEGINNER_FEATS = ['corelocation', 'fusedloc', 'apns', 'fcm', 'avfoundation', 'camerax', 'widgetkit', 'glance', 'healthkit', 'healthconnect', 'arkit', 'arcore', 'pencilkit', 'watch', 'wear', 'applepay', 'gpay']

type Filter = Platform | 'all'

const statusStyle: Record<Status, string> = {
  主流: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  成長中: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  '保守・縮小': 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
  限定的: 'bg-slate-500/15 text-slate-300 ring-slate-500/30',
}

const platformDot: Record<Platform, string> = {
  android: 'bg-green-400',
  ios: 'bg-slate-100',
  cross: 'bg-sky-400',
}

const app = document.querySelector<HTMLDivElement>('#app')!

// ---------- 目次（ヘッダーとハンバーガーメニューで共通） ----------
const tocLinks: [string, string][] = [
  ['finder', 'ステップで決める'], ['order', '何から決める？'], ['ideas', 'アプリのアイデア集'], ['apptypes', 'アプリの種類・目的別'],
  ['conclusion', '結論を見る'], ['dual', 'ネイティブ vs デュアル'], ['languages', '言語一覧'],
  ['codearch', '設計・ファイル構成'], ['state', '状態管理'], ['basics', 'ライフサイクル・基礎'],
  ['db', 'DB・バックエンド'], ['api', 'API の言語'], ['timeline', '年表'],
]
const tocLabel = Object.fromEntries(tocLinks)
const tocGroups = [
  { label: 'まず決める', ids: ['finder', 'order', 'ideas', 'apptypes'] },
  { label: '言語を選ぶ', ids: ['conclusion', 'dual', 'languages'] },
  { label: '作り方', ids: ['codearch', 'state', 'basics'] },
  { label: 'データ・サーバー', ids: ['db', 'api'] },
  { label: '歴史', ids: ['timeline'] },
]

app.innerHTML = /* html */ `
  <div id="topbar" class="sticky top-0 z-40 border-b border-white/10 bg-slate-900/95 backdrop-blur">
    <div class="mx-auto flex h-12 max-w-6xl items-center gap-3 px-4 md:px-6">
      <a href="#" class="shrink-0 font-semibold text-white" style="font-family: var(--font-serif, serif)">モバイル技術選び</a>
      <span id="toc-current" class="hidden min-w-0 truncate text-xs text-slate-500 sm:inline"></span>
      <a href="#finder" class="ml-auto hidden shrink-0 rounded-full bg-amber-300 px-3 py-1 text-xs font-semibold text-slate-900 hover:bg-amber-400 sm:inline-block">ステップで決める</a>
      <button type="button" id="toc-toggle" aria-label="目次を開く" aria-expanded="false" aria-controls="toc-panel" class="ml-auto flex shrink-0 items-center gap-2 rounded-md border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10 sm:ml-0">
        <span class="relative block h-3 w-4" aria-hidden="true">
          <span class="toc-bar absolute left-0 top-0 h-0.5 w-4 bg-white transition"></span>
          <span class="toc-bar absolute left-0 top-[5px] h-0.5 w-4 bg-white transition"></span>
          <span class="toc-bar absolute left-0 top-[10px] h-0.5 w-4 bg-white transition"></span>
        </span>
        <span>目次</span>
      </button>
    </div>
    <nav id="toc-panel" aria-label="目次" hidden class="max-h-[calc(100dvh-3rem)] overflow-y-auto border-t border-white/10 bg-slate-900">
      <div class="mx-auto grid max-w-6xl gap-x-8 gap-y-5 px-4 py-5 sm:grid-cols-2 md:px-6 lg:grid-cols-5">
        ${tocGroups
          .map(
            (g) => `<div>
          <p class="text-xs text-slate-500">${g.label}</p>
          <ul class="mt-1.5">${g.ids
            .map((id) => `<li><a href="#${id}" data-toc="${id}" class="-mx-2 block rounded-md px-2 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white">${tocLabel[id]}</a></li>`)
            .join('')}</ul>
        </div>`,
          )
          .join('')}
      </div>
    </nav>
  </div>
  <header class="relative overflow-hidden border-b border-white/10">
    <div class="relative mx-auto max-w-6xl px-6 pb-10 pt-16">
      <p class="text-sm text-slate-500">2026 年版　モバイルアプリ開発の技術選び</p>
      <h1 class="mt-3 text-4xl font-bold leading-tight text-white md:text-5xl">
        iOS / Android アプリは<br class="md:hidden" />何の言語で作られている？
      </h1>
      <p class="mt-5 max-w-2xl text-slate-300">
        何を作りたいかから順に答えていくと、言語・設計・データの置き場所までひと通り決まるようにまとめました。迷ったら、まずは下の「ステップで決める」から。
      </p>
      <nav aria-label="目次" class="mt-8 hidden flex-wrap items-center gap-x-5 gap-y-2 text-sm md:flex">
        <span class="text-xs text-slate-500">目次</span>
        ${tocLinks
          .map(([id, label], k) =>
            k === 0
              ? `<a href="#${id}" class="rounded-full bg-amber-300 px-4 py-1.5 font-semibold text-slate-900 hover:bg-amber-400">${label}</a>`
              : `<a href="#${id}" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">${label}</a>`,
          )
          .join('')}
      </nav>
      <a href="#finder" class="mt-6 inline-block rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-900 md:hidden">ステップで決める →</a>
    </div>
  </header>

  <main class="mx-auto max-w-6xl space-y-24 px-6 py-16">
    <section id="finder" class="rounded-2xl border border-white/15 bg-slate-950 p-6 shadow-sm md:p-10">
      <h2 class="mt-1 text-2xl font-bold text-white">ステップで決める</h2>
      <p id="finder-intro" class="mt-2 text-slate-400">「誰が使うか → OS → 何で作るか → 入れたい機能 → 何を作るか → 設計 → データの置き場所」の順に答えると、言語・設計パターン・状態管理・DB・API までまとめて決まります。言語・フレームワーク（⑥）、設計パターン（⑩）、状態管理（⑮）もここで一度だけ選び、結果ではそれをそのまま使います。1 問ずつ答えると次の質問に進みます。上の番号を押せば、前の答えに戻って変えられます。</p>
      <div id="mode-switch" class="mt-5"></div>
      <ol id="step-nav" class="mt-6 grid scroll-mt-16 grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-7"></ol>
      <div id="step-body" class="mt-6 min-h-[12rem] rounded-2xl border border-white/10 bg-white/5 p-5 md:p-6">
        <div data-step="1">
          <p class="mb-1 text-sm font-semibold text-slate-300">① あなたの条件 <span class="font-normal text-slate-500">（任意）</span></p>
          <p class="mb-3 text-xs text-slate-500">開発レベル・AI の知識・作り方・規模で、⑨ のアプリ案が変わります（入れたい機能は ⑦ で選びます）。分からなければ、そのまま「次へ」で大丈夫です。下の「アイデア集」と共通です。</p>
          <div data-profile data-profile-nogoal data-profile-nofeat></div>
        </div>
        <div data-step="2">${question('appType', '⑧ どんなジャンルのアプリ？', appTypes.map((t) => [t.id, `${t.icon} ${t.label}<span data-genre-badge="${t.id}"></span>`]))}
          <p id="genre-note" class="mt-3 text-xs text-slate-500"></p></div>
        <div data-step="3"><div id="idea-options"></div></div>
        <div data-step="4"><fieldset id="q-purpose">
          <legend class="mb-3 text-sm font-semibold text-slate-300">② 誰が使う？ 何のために作る？ <span class="font-normal text-slate-500">（複数選べます。アイデア集の「目的」と共通）</span></legend>
          <div class="flex flex-wrap gap-2">${(Object.keys(goalInfo) as Exclude<Goal, 'any'>[])
            .map(
              (g) => `<button type="button" data-goal="${g}" title="${goalInfo[g].desc}" class="choice rounded-full border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10">${goalInfo[g].label}<span class="ml-1 text-[10px] opacity-60">${g === 'hobby' || g === 'portfolio' ? '自分・身近な人' : 'ストア公開'}</span></button>`,
            )
            .join('')}</div>
          <div data-profile data-profile-goalextra class="mt-4"></div>
          <p class="mt-3 text-xs text-slate-500">例えば「就活・ポートフォリオ」と「多くの人に公開」の両方も選べます。公開・収益化が 1 つでも入っていれば、ストア公開を前提に判定します。選び終えたら「次へ」で進みます。</p>
        </fieldset></div>
        <div data-step="5">${question('target', '③ 対象の OS', [['android', 'Android'], ['ios', 'iOS（Apple）'], ['both', 'iOS と Android の両方']])}
          <div id="apple-devices" class="mt-4"></div></div>
        <div data-step="18">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑤ 何の言語で作る？</p>
          <p id="lang-note" class="mb-3 text-xs text-slate-500"></p>
          <div id="lang-options"></div>
        </div>
        <div data-step="19">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑦ 入れたい機能 <span class="font-normal text-slate-500">（任意・複数可。選んだ機能で ⑧ ジャンル・⑨ アプリ案の候補が変わります）</span></p>
          <p id="feat-note" class="mb-3 text-xs text-slate-500"></p>
          <p class="mb-2 text-sm font-semibold text-slate-300">共通の機能</p>
          <div data-profile data-profile-featonly></div>
          <div id="osfeat-options" class="mt-5"></div>
        </div>
        <div data-step="6">${question('priority', '④ 両 OS に出すとき、何を重視する？', [['speed', 'コストと開発スピード'], ['native', 'ネイティブの操作感・性能'], ['design', 'OS 間でデザインを統一']])}
          <p class="mt-3 text-xs text-slate-500">⑥ でおすすめする言語・フレームワークが、これで変わります。</p></div>
        <div data-step="7">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑥ UI フレームワークと開発環境 <span class="font-normal text-slate-500">（どの画面の作り方で、どの環境で作るか）</span></p>
          <p id="stack-note" class="mb-3 text-xs text-slate-500"></p>
          <div id="stack-options"></div>
          <div id="env-options" class="mt-5"></div>
        </div>
        <div data-step="8">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑩ 設計パターン</p>
          <p id="pattern-note" class="mb-3 text-xs text-slate-500"></p>
          <div id="pattern-options"></div>
        </div>
        <div data-step="14">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑪ フォルダの分け方 <span class="font-normal text-slate-500">（主流の開発パターンから）</span></p>
          <p id="org-note" class="mb-3 text-xs text-slate-500"></p>
          <div id="org-options"></div>
          <div id="org-tree" class="mt-4"></div>
        </div>
        <div data-step="15">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑫ 開発の進め方 <span class="font-normal text-slate-500">（テストをいつ・どう書くか）</span></p>
          <p id="process-note" class="mb-3 text-xs text-slate-500"></p>
          <div id="process-options"></div>
        </div>
        <div data-step="16">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑬ テストコード <span class="font-normal text-slate-500">（標準・ライブラリのどちらか、または両方にチェック。なしでも可）</span></p>
          <p class="mb-3 text-xs text-slate-500">${testKindInfo.unit.desc}チェックしたものから、使うものを選びます。</p>
          <div id="test-unit"></div>
        </div>
        <div data-step="17">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑭ アプリテスト <span class="font-normal text-slate-500">（標準・ライブラリ・実機から使うものにチェック。複数可・なしでも可）</span></p>
          <p class="mb-3 text-xs text-slate-500">${testKindInfo.app.desc}チェックしたものから、使うものを選びます。</p>
          <div id="test-app"></div>
        </div>
        <div data-step="9">
          <p class="mb-1 text-sm font-semibold text-slate-300">⑮ 状態管理 <span class="font-normal text-slate-500">（画面に出すデータをどこで持ち、どう更新を伝えるか）</span></p>
          <p id="state-note" class="mb-3 text-xs text-slate-500"></p>
          <div data-lib-slot class="mb-4"></div>
          <div id="state-step"></div>
        </div>
        <div data-step="10"><fieldset id="q-backend">
          <legend class="mb-1 text-sm font-semibold text-slate-300">⑯ データの保存とサーバー <span class="font-normal text-slate-500">（開発と本番それぞれで使うものにチェック。複数可・なしでも可）</span></legend>
          <p class="mb-3 text-xs text-slate-500">例えば「開発中は端末内 DB だけで作り、本番は独自 API + クラウドの DB」のように分けられます。チェックしたものは、下で開発・本番それぞれの候補を選べます。</p>
          <div class="space-y-3">
            ${(['dev', 'prod'] as const)
              .map(
                (e) => `<div class="flex flex-wrap items-center gap-3">
              <span class="w-16 shrink-0 text-sm font-semibold text-white">${e === 'dev' ? '開発' : '本番'}</span>
              ${bkButtonsHtml(e)}
            </div>`,
              )
              .join('')}
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" data-bk-same class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">開発も本番と同じにする</button>
          </div>
          <p class="bk-note mt-2 text-xs text-slate-500"></p>
        </fieldset>
        </div>
        ${(
          [
            [11, 'local', '⑰ 端末内 DB', '端末の中にデータを保存する DB です。'],
            [12, 'cloud', '⑱ クラウド', 'データを置くクラウド・バックエンドと、AWS / Azure / GCP を使う場合の構成です。'],
            [13, 'api', '⑲ 独自 API', '自分で作るサーバー（API）の方式・言語・フレームワークです。'],
          ] as const
        )
          .map(
            ([n, k, title, desc]) => `<div data-step="${n}">
          <p class="mb-1 text-sm font-semibold text-slate-300">${title} <span class="font-normal text-slate-500">（開発・本番それぞれで選ぶ。使わないも選べます）</span></p>
          <p class="mb-3 text-xs text-slate-500">${desc}⑯ でチェックしていない環境は選べません。開発・本番の欄は見出しを押すと閉じられます。</p>
          <div id="env-${k}" class="space-y-4"></div>
        </div>`,
          )
          .join('')}
        <div id="step-ctl" class="mt-6 flex items-center gap-3 border-t border-white/10 pt-4"></div>
      </div>
      <div id="result" class="mt-8 scroll-mt-16"></div>
    </section>

    <div class="border-t border-white/10 pt-10">
      <h2 class="mt-1 text-xl font-bold text-white">資料</h2>
      <p class="mt-2 text-sm text-slate-400">ここから下は、上のステップの判断の根拠です。決める順番の考え方、アプリ案の一覧、言語・DB・状態管理・設計・API の詳しい比較をまとめています。</p>
    </div>

    <section id="order">
      <h2 class="text-2xl font-bold text-white">何から決める？ 決める順番</h2>
      <p class="mt-2 text-slate-400">このページでは<b class="text-amber-200">「誰が使うか・どの OS か → 何で作るか → 入れたい機能 → 何を作るか」</b>の順に決めます。OS と UI フレームワークで使える機能（Metal・ARKit・ウィジェット・Apple Pencil など）が決まり、入れたい機能から作れるアプリ案が決まるためです。作りたいものが先にはっきりしている場合は、<a href="#ideas" class="text-sky-300 hover:underline">アイデア集</a>で案を見てから OS と言語を選んでも構いません。</p>
      <ol class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        ${(
          [
            ['誰が使うか', [['①', 'あなたの条件'], ['②', '目的']], '開発レベル・AI の知識などの条件と、趣味・就活・公開・収益化のどれか（複数可）。', '#apptypes', 'アプリの種類・目的別'],
            ['どの OS か', [['③', '対象 OS・Apple 端末'], ['④', '重視すること']], 'Android・iOS・両方のどれか。Apple なら iPhone・iPad・Mac のどれに出すか。両 OS なら何を重視するか。', '#dual', 'ネイティブ vs デュアル'],
            ['何で作るか', [['⑤', '言語'], ['⑥', 'UI・開発環境']], 'Swift なら SwiftUI か UIKit、Kotlin なら Compose か XML ビューか KMP。Xcode か Swift Playgrounds かなどの開発環境も。', '#languages', '言語別の比較'],
            ['何を入れて何を作るか', [['⑦', '入れたい機能'], ['⑧', 'ジャンル'], ['⑨', 'アプリ案']], 'OS ごとの機能（Metal・ARKit・HealthKit・ウィジェットなど）と共通の機能を選ぶと、合うジャンルと作れるアプリ案に絞られる。', '#ideas', 'アプリのアイデア集'],
            ['設計とフォルダ', [['⑩', '設計パターン'], ['⑪', 'フォルダの分け方']], 'UI と規模から決まる。MV / MVVM / クリーンアーキテクチャと、1 ファイル・機能ごと・マルチモジュールなど。', '#codearch', '設計・ファイル構成'],
            ['進め方とテスト', [['⑫', '開発の進め方'], ['⑬', 'テストコード'], ['⑭', 'アプリテスト']], '試作優先・TDD・BDD と、テストに標準・ライブラリ・実機のどれを使うか。', '#codearch', '設計・ファイル構成'],
            ['状態管理', [['⑮', '状態管理']], 'UI と、アプリが静的か動的かで決まる。小さく始めて、育ったら分割する。', '#state', '状態管理'],
            ['データとサーバー', [['⑯', '使うもの'], ['⑰', '端末内 DB'], ['⑱', 'クラウド'], ['⑲', '独自 API']], '開発・本番それぞれで、端末内 DB・クラウド・独自 API のどれを使うか。チェックしたものだけ候補を選ぶ。', '#db', 'DB・バックエンド'],
          ] as const
        )
          .map(
            ([title, steps, desc, href, link], k) => `<li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">${k + 1}</span>
            <p class="mt-3 font-bold text-white">${title}</p>
            <p class="mt-2 flex flex-wrap gap-1.5">${steps.map(([no, label]) => `<span class="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-200">${no} ${label}</span>`).join('')}</p>
            <p class="mt-2 text-sm text-slate-300">${desc}</p>
            <a href="${href}" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ ${link}</a>
          </li>`,
          )
          .join('')}
      </ol>
      <p class="mt-3 text-xs text-slate-500">上から順に、前で決めたことが後の選択肢を絞る。ページ先頭の「<a href="#finder" class="text-sky-300 hover:underline">ステップで決める</a>」も同じ ①〜⑲ の順番で質問する（④ は両 OS のとき、⑪ は 1 ファイル構成でないとき、⑰〜⑲ は ⑯ でチェックしたときだけ）。</p>

      <div class="mt-6 grid gap-4 md:grid-cols-2">
        <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p class="font-semibold text-white">例：先に決めたことが後を決める</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-300">
            <li>・iOS だけ・SwiftUI に決める → Metal・ARKit・ウィジェット・Apple Pencil がそのまま使え、Mac 版も同じコードで出せる</li>
            <li>・両 OS・Flutter に決める → カメラや課金はプラグインで使えるが、ウィジェットや Live Activities はネイティブコードが必要</li>
            <li>・「AI でイラスト生成」を入れる → API とクラウドがほぼ必須、サーバー側は Python が有力</li>
          </ul>
        </div>
        <div class="rounded-2xl border border-amber-300/30 bg-amber-300/5 p-5">
          <p class="font-semibold text-white">例外：作るものを先に決めてよい場合</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-300">
            <li>・<b>作りたいアプリがはっきりしている</b>：アイデア集で「この内容で診断」を押すと、その案に合う OS・言語から選べる</li>
            <li>・<b>依頼・業務で要件が決まっている</b>：必要な機能（NFC・決済など）から OS と UI を選ぶ</li>
            <li>・<b>言語を学ぶのが目的</b>：言語を先に決め、その言語で作りやすい小さなアプリを選ぶ</li>
          </ul>
        </div>
      </div>
      <p class="mt-4 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300">💡 最初から全部を決め切らない。設計は MV か MVVM で小さく始め、機能が増えたらクリーンアーキテクチャへ。DB も端末内や Firebase・Supabase で動かし、必要になったら移行する。</p>
    </section>

    <section id="ideas">
      <h2 class="text-2xl font-bold text-white">どんなアプリを作る？ アイデア集</h2>
      <p class="mt-2 text-slate-400">ジャンルだけではイメージしにくいので、具体的なアプリ案を ${appIdeas.length} 個並べました。気になるものの「この内容で診断」を押すと、下の診断にそのまま反映されます。</p>
      <div class="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
        ${(['お試し', '小規模', '中規模', '拡張'] as Scale[]).map((sc) => `<span class="flex items-center gap-1.5"><span class="rounded-full px-2 py-0.5 ring-1 ${scaleStyle[sc]}">${sc}</span>${scaleNote[sc]}</span>`).join('')}
      </div>
      <div class="mt-6 rounded-2xl border border-amber-300/30 bg-amber-300/5 p-4">
        <p class="text-sm font-semibold text-amber-100">自分の条件で絞り込む</p>
        <p class="mt-0.5 text-xs text-slate-400">開発者レベル・AI の知識・作り方・目的・規模・入れる機能・設計パターンで、作るアプリの候補が切り替わります。条件はすべて同時に効きます（たとえば「経験あり × MVVM」）。</p>
        <div data-profile class="mt-3"></div>
        <div class="mt-3 flex flex-col gap-1.5 border-t border-white/10 pt-3 sm:flex-row sm:items-start">
          <p class="w-32 shrink-0 pt-1 text-xs font-semibold text-slate-300">🏗️ 設計パターン<span class="block font-normal text-slate-500">その設計に向く案だけ</span></p>
          <div id="idea-patterns" class="flex flex-wrap gap-1.5"></div>
        </div>
        <p class="mt-3 text-[11px] text-slate-500">🌱 初心者向け・🌿 ちょっと経験あり向け・💼 ポートフォリオ向けのラベルは、開発者レベルと目的（就活・ポートフォリオ）に合わせて先頭に並びます。</p>
      </div>
      <div id="idea-link" class="mt-4"></div>
      <div id="idea-tabs" class="mt-6 flex flex-wrap gap-2"></div>
      <div class="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-400">ジャンルの欄は見出しを押すと開閉できます。
        <button type="button" data-idea-fold="open" class="rounded-full border border-white/15 px-3 py-1 hover:bg-white/10">すべて開く</button>
        <button type="button" data-idea-fold="close" class="rounded-full border border-white/15 px-3 py-1 hover:bg-white/10">すべて閉じる</button>
      </div>
      <div id="idea-grid" class="mt-3 space-y-4"></div>
    </section>

    <section id="apptypes">
      <h2 class="text-2xl font-bold text-white">作るアプリの種類・目的で選ぶ</h2>
      <p class="mt-2 text-slate-400">言語の流行より、「何を作るか」「誰が使うか」で最適解は大きく変わります。</p>
      <p id="type-link" class="mt-2 text-xs text-slate-500"></p>

      <div class="mt-8 grid gap-5 md:grid-cols-2">
        ${purposes
          .map(
            (p) => `
          <div class="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 class="text-lg font-bold text-white">${p.id === 'personal' ? '👤' : '🌏'} ${p.label}</h3>
            <p class="mt-2 text-sm text-sky-200">${p.summary}</p>
            <ul class="mt-4 space-y-2 text-sm text-slate-300">
              ${p.points.map((t) => `<li class="flex gap-2"><span class="text-slate-500">・</span>${t}</li>`).join('')}
            </ul>
          </div>`,
          )
          .join('')}
      </div>

      <h3 class="mt-14 text-xl font-bold text-white">種類 × 目的 のおすすめ早見表</h3>
      <p class="mt-2 text-sm text-slate-400">「ステップで決める」と同じ判定で、⑧ ジャンル × ② 目的ごとに ⑥ 何で作る・⑩ 設計パターン・⑯ データの置き場所のおすすめを出しています（③ は「両方」、各ジャンルの代表的なアプリ案で判定）。</p>
      <div id="matrix" class="mt-6"></div>

      <h3 class="mt-14 text-xl font-bold text-white">種類ごとの詳しい分析</h3>
      <div id="type-tabs" class="mt-6 flex flex-wrap gap-2"></div>
      <div id="type-detail" class="mt-6"></div>
    </section>

    <section id="conclusion">
      <h2 class="text-2xl font-bold text-white">結論：選択肢は実質 4 つ</h2>
      <p class="mt-2 text-slate-400">まず「OS ごとにネイティブで作るか」「1 つのコードで両 OS を作るか（デュアルプラットフォーム）」を決め、その中で選びます。</p>
      <div class="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        ${conclusionCard('Android ネイティブ', 'Kotlin', 'Jetpack Compose', 'from-violet-500 to-fuchsia-500')}
        ${conclusionCard('iOS ネイティブ', 'Swift', 'SwiftUI', 'from-orange-400 to-amber-400')}
        ${conclusionCard('クロス（最有力）', 'Dart', 'Flutter', 'from-sky-400 to-cyan-400')}
        ${conclusionCard('クロス（Web 出身向け）', 'TypeScript', 'React Native', 'from-blue-500 to-indigo-500')}
      </div>
      <div class="mt-6 rounded-2xl border border-sky-400/40 border-l-4 border-l-sky-400 bg-sky-400/5 p-5 text-sm leading-relaxed text-sky-100">
        <span class="font-semibold text-white">注目株：</span>Kotlin Multiplatform（KMP）。ロジックを Kotlin で共有しつつ UI はネイティブにできるため、Android チームが iOS に広げる手段として採用が増えています。
      </div>
    </section>

    <section id="dual">
      <h2 class="text-2xl font-bold text-white">ネイティブ vs デュアルプラットフォーム</h2>
      <p class="mt-2 text-slate-400">iOS と Android の両方を出すなら、最初に決めるべきはこの 2 択です。</p>
      <div class="mt-8 grid gap-5 md:grid-cols-2">
        ${approaches
          .map(
            (a) => `
          <div class="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 class="text-xl font-bold text-white">${a.title}</h3>
            <p class="text-sm text-slate-400">${a.stack}</p>
            <p class="mt-3 inline-block rounded-lg bg-white/10 px-3 py-1 text-xs text-slate-300">${a.cost}</p>
            <ul class="mt-4 space-y-2 text-sm">
              ${a.points.map((p) => `<li class="flex gap-2"><span class="${p.good ? 'text-emerald-400' : 'text-rose-400'}">${p.good ? '＋' : '−'}</span>${p.text}</li>`).join('')}
            </ul>
          </div>`,
          )
          .join('')}
      </div>

      <h3 class="mt-14 text-xl font-bold text-white">デュアルプラットフォーム フレームワーク比較</h3>
      <div id="dual-compare"></div>
    </section>

    <section id="languages">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-white">言語別の比較</h2>
          <p class="mt-2 text-slate-400">プラットフォームで絞り込めます。バーは新規採用・求人・エコシステムの勢いを総合した目安です。</p>
        </div>
        <div id="filters" class="flex flex-wrap gap-2"></div>
      </div>
      <div id="chart" class="mt-8 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6"></div>
      <div id="cards" class="mt-8 grid gap-5 md:grid-cols-2"></div>
      <div class="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h3 class="text-lg font-bold text-white">参考：説明だけ載せる言語</h3>
        <p class="mt-1 text-sm text-slate-400">新規開発では選ばないため、比較・評価・おすすめの対象から外しています。既存アプリの保守や古い資料で出会うことはあります。</p>
        <div class="mt-4 grid gap-4 md:grid-cols-2">${languages
          .filter((l) => l.legacy)
          .map(
            (l) => `<div class="rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
            <p class="font-bold text-white">${l.name} <span class="ml-1 text-xs font-normal text-slate-400">${l.platform === 'ios' ? 'iOS' : 'Android'}・${l.ui}</span></p>
            <dl class="mt-2 space-y-2 text-slate-300">
              <div><dt class="text-xs text-slate-500">どんな言語か</dt><dd>${l.legacy!.role}</dd></div>
              <div><dt class="text-xs text-slate-500">どこで出会うか</dt><dd>${l.legacy!.meet}</dd></div>
              <div><dt class="text-xs text-slate-500">出会ったら</dt><dd>${l.legacy!.migrate}</dd></div>
            </dl>
          </div>`,
          )
          .join('')}</div>
      </div>
    </section>

    <section id="codearch">
      <h2 class="text-2xl font-bold text-white">設計パターンとファイル構成</h2>
      <p class="mt-2 text-slate-400">MV・MVC・MVP・MVVM・MVI・クリーンアーキテクチャ・ドメイン駆動設計（DDD）から選ぶと、フレームワークの命名規則に合わせたフォルダ・ファイル構成を表示します。テスト駆動（TDD）を選ぶとテストファイルの配置も出ます。</p>
      <div class="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
        <p class="font-semibold text-white">設計のトレンド</p>
        <ul class="mt-2 space-y-1.5">
          <li>・宣言的 UI（Flutter / SwiftUI / Compose）では <b>MVVM</b> が標準。Flutter と Android は公式ガイドが MVVM ベース。</li>
          <li>・状態の流れを厳密にしたいチームは <b>MVI</b>（Bloc / TCA / Orbit / Redux）。</li>
          <li>・中〜大規模は MVVM の外側を <b>クリーンアーキテクチャ</b>で層に分け、業務ルールが複雑なら <b>DDD</b> を組み合わせる。</li>
          <li>・フォルダは役割ごと（layer-first）より <b>機能ごと（feature-first）</b> が主流。</li>
          <li>・<b>TDD</b> は設計パターンではなく開発の進め方。ViewModel・UseCase などロジックを分ける設計ほど効果が大きい。</li>
        </ul>
      </div>
      <div id="codearch-standalone" class="mt-6"></div>
    </section>

    <section id="state">
      <h2 class="text-2xl font-bold text-white">言語・フレームワーク別の状態管理</h2>
      <p class="mt-2 text-slate-400">「画面に表示するデータをどこで持ち、どう更新を伝えるか」が状態管理です。フレームワークごとに標準の仕組みとトレンドのライブラリがあり、<b class="text-slate-200">静的なアプリか動的なアプリか</b>で向き不向きが変わります。</p>
      <div class="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
        <p class="font-semibold text-white">状態管理のトレンド</p>
        <ul class="mt-2 space-y-1.5">
          <li>・まずは<b>標準機能</b>（setState / useState / @State / remember）で始め、画面をまたぐ共有や通信が増えたらライブラリへ。</li>
          <li>・Flutter は <b>Riverpod</b> と <b>Bloc</b> が 2 強。公式ガイドは ChangeNotifier による MVVM を推奨。</li>
          <li>・React Native は「画面の状態 = <b>Zustand</b>」「サーバーのデータ = <b>TanStack Query</b>」と分けるのが定番。</li>
          <li>・SwiftUI は <b>@Observable</b>、Compose は <b>ViewModel + StateFlow</b> という公式の標準がそのまま主流。</li>
        </ul>
      </div>
      <div id="state-standalone" class="mt-6"></div>
    </section>

    <section id="basics">
      <h2 class="text-2xl font-bold text-white">言語ごとの基礎：ライフサイクル・画面遷移・非同期処理</h2>
      <p class="mt-2 text-slate-400">フレームワークを選んだあと「どう書くか」で迷わないための基礎です。状態管理と直結するライフサイクル（状態をいつ作り、いつ捨てるか）、画面遷移、非同期処理、依存の注入、開発環境と配布、多言語・アクセシビリティをまとめました。</p>
      <div data-lib-slot class="mt-6"></div>
      <div id="basics-standalone" class="mt-4 rounded-2xl border border-white/10 bg-slate-900/60 p-5"></div>
    </section>

    <section id="db">
      <h2 class="text-2xl font-bold text-white">DB・バックエンドのトレンド</h2>
      <p class="mt-2 text-slate-400">言語を決めたら、次は「端末内にどう保存するか」と「クラウドに何を使うか」。提供元で絞り込めます。</p>
      <div class="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
        <p class="font-semibold text-white">いまの流れ</p>
        <ul class="mt-2 space-y-1.5">
          <li>・端末内は <b>SwiftData（iOS）</b>・<b>Room（Android / KMP）</b>・<b>drift（Flutter）</b>・<b>expo-sqlite（React Native）</b> が各陣営の標準に。</li>
          <li>・クラウドは <b>Firebase</b> が定番のまま、SQL が使える <b>Supabase</b> が急伸。Firebase も SQL 対応（Data Connect）を追加。</li>
          <li>・AI 機能は「API キーをアプリに入れない」が鉄則。<b>Firebase AI Logic</b> や自前サーバー（Cloud Run / Lambda）経由で呼ぶ。</li>
          <li>・<b>Realm</b> は提供元がクラウド同期と SDK を非推奨化したため、新規採用は減少。</li>
        </ul>
      </div>
      <p class="mt-6 text-xs text-slate-500">「ステップで決める」の ⑯ で、開発・本番のどちらかに「端末内 DB」「クラウド」のチェックがあると候補を表示します。</p>
      <div data-bk-show="local cloud">
        <div id="db-filters" class="mt-6 flex flex-wrap gap-2"></div>
        <div id="db-catalog" class="mt-6 grid gap-8 lg:grid-cols-2"></div>
      </div>
      <p data-bk-hide="local cloud" class="mt-6 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-500">💾 ⑯ で「端末内 DB を使う」か「クラウドを使う」にチェックすると、DB・バックエンドの候補を表示します。</p>

      <div data-bk-show="cloud">
      <h3 class="mt-14 text-xl font-bold text-white">AWS / Azure / GCP で構築する場合の構成パターン</h3>
      <p class="mt-2 text-sm text-slate-400">3 大クラウドで自前構築するときのトレンドの構成です。各パターンの構成と良い点・注意点を並べています。</p>
      <div class="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
        <p class="font-semibold text-white">構成のトレンド</p>
        <ul class="mt-2 space-y-1.5">
          <li>・小さく始めるなら <b>サーバーレス</b>（Lambda / Functions / Cloud Functions）。アクセスが少ないうちはほぼ無料。</li>
          <li>・API サーバーは「ゼロまで縮小できるコンテナ」（<b>Cloud Run</b> / <b>Azure Container Apps</b> / ECS Fargate）が主流に。</li>
          <li>・DB は NoSQL（DynamoDB / Cosmos DB / Firestore）か <b>PostgreSQL</b>。PostgreSQL は pgvector で AI 検索にも使える。</li>
          <li>・生成 AI は各社のマネージド AI（<b>Bedrock</b> / <b>Azure OpenAI</b> / <b>Vertex AI</b>）をサーバー側から呼ぶ。</li>
          <li>・構築はコンソール操作ではなく <b>IaC</b>（CDK / Bicep / Terraform）でコード化するのが標準。</li>
        </ul>
      </div>
      <div id="arch-standalone" class="mt-6"></div>
      </div>
    </section>

    <section id="api">
      <h2 class="text-2xl font-bold text-white">独自 API を作る場合の言語・フレームワーク</h2>
      <p class="mt-2 text-slate-400">アプリから自分の API（サーバー）を呼ぶ構成にすると、データはサーバー側の DB に置くので<b class="text-slate-200">DB は必然的にクラウド</b>になります。API は方式と AI 機能の有無で最適な言語が変わります。</p>
      <p class="mt-6 text-xs text-slate-500">「ステップで決める」の ⑯ で、開発・本番のどちらかに「独自 API を作る」のチェックがあると表示します。</p>
      <p data-bk-hide="api" class="mt-6 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-500">🔌 ⑯ で「独自 API（サーバー）を作る」にチェックすると、API の言語・フレームワークを表示します。BaaS（Firebase など）や端末内だけで作るなら、独自 API は不要です。</p>
      <div data-bk-show="api">
      <div class="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
        <p class="font-semibold text-white">API 開発のトレンド</p>
        <ul class="mt-2 space-y-1.5">
          <li>・<b>Python + FastAPI</b>：AI 機能（LangChain / LangGraph）と組み合わせる構成で一気に主流に。</li>
          <li>・<b>TypeScript + Hono / NestJS</b>：アプリ・Web と型を共有でき、サーバーレスやエッジでも動く。</li>
          <li>・<b>Go</b>：コンテナ・gRPC 時代の定番。標準ライブラリ中心の構成が人気。</li>
          <li>・<b>Rails / Laravel</b>：CRUD と管理画面を最速で作れる。日本では今も求人が多い。</li>
          <li>・Laravel / Rails 風の「全部入り」は他言語にも広がり、Go に <b>Goravel</b>（Laravel 風）、Rust に <b>Loco</b>（Rails 風）がある。</li>
          <li>・方式は <b>REST（OpenAPI）</b> が基本。複雑な画面なら GraphQL、型と速度重視なら gRPC / Connect。</li>
        </ul>
      </div>
      <div id="api-standalone" class="mt-6"></div>
      </div>
    </section>

    <section id="timeline">
      <h2 class="text-2xl font-bold text-white">流れを決めた出来事（2008〜2026 年）</h2>
      <p class="mt-2 text-slate-400">iOS・Android アプリ開発の言語・UI・ツール・配布ルールの主な変化です。今の「おすすめ」が、どの変化から来ているかが分かります（2026 年 12 月時点）。</p>
      <div id="timeline-filters" class="mt-6 flex flex-wrap gap-2"></div>
      <div id="timeline-list" class="mt-6 space-y-10"></div>
    </section>

  </main>

  <footer class="border-t border-white/10 py-8 text-center text-xs text-slate-500">
    評価スコアは公開情報（Google / Apple 公式発表、Stack Overflow 開発者調査など）をもとにした編集上の目安です。
  </footer>

  <dialog id="summary-dialog" class="m-auto w-[min(48rem,94vw)] max-h-[88vh] overflow-hidden rounded-2xl border border-white/15 bg-slate-950 p-0 text-slate-200 shadow-2xl">
    <div class="flex max-h-[88vh] flex-col">
      <div class="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div>
          <p class="text-xs text-slate-500">ステップで決めた内容</p>
          <h2 id="summary-title" class="!border-0 !pb-0 text-xl font-bold text-white">構成メモ</h2>
        </div>
        <div class="flex shrink-0 gap-2">
          <button type="button" data-copy-summary class="rounded-full border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10">テキストでコピー</button>
          <button type="button" data-close-summary aria-label="閉じる" class="rounded-full border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10">閉じる</button>
        </div>
      </div>
      <div id="summary-body" class="overflow-y-auto px-6 py-5"></div>
    </div>
  </dialog>
`

function conclusionCard(label: string, lang: string, ui: string, accent: string): string {
  return `
    <div class="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5">
      <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}"></div>
      <p class="text-xs text-slate-400">${label}</p>
      <p class="mt-2 text-2xl font-bold text-white">${lang}</p>
      <p class="text-sm text-slate-300">+ ${ui}</p>
    </div>`
}

function dots(n: Rating): string {
  return `<span class="tracking-widest" aria-label="5 段階中 ${n}">${'<span class="text-sky-400">●</span>'.repeat(n)}${'<span class="text-white/15">●</span>'.repeat(5 - n)}</span>`
}


/** ③ のチェック。診断・DB・API セクションで同じものを使い、どこで押しても全体に反映 */
function bkButtonsHtml(env: 'dev' | 'prod'): string {
  return `
    <div class="flex flex-wrap gap-2">
      ${[
        ['local', '📱 端末内 DB を使う', 'オフラインで使う・端末に保存する'],
        ['cloud', '☁️ クラウドを使う', 'Firebase などの BaaS や AWS / Azure / GCP。端末間で同期・共有'],
        ['api', '🔌 独自 API（サーバー）を作る', '自分でサーバーのコードを書く。データはクラウドの DB に置く'],
      ]
        .map(
          ([k, label, desc]) => `<button type="button" data-bk="${k}" data-bk-env="${env}" title="${desc}" class="bk flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10"><span class="bk-box inline-flex h-4 w-4 items-center justify-center rounded border border-white/40 text-[10px]"></span>${label}<span class="bk-rec rounded-full bg-emerald-400/20 px-1.5 text-[10px] text-emerald-200" hidden>⭐ おすすめ</span></button>`,
        )
        .join('')}
    </div>`
}

function question(key: keyof Answers, label: string, options: string[][]): string {
  return `
    <fieldset id="q-${key}" class="transition-opacity">
      <legend class="mb-3 text-sm font-semibold text-slate-300">${label}</legend>
      <div class="flex flex-wrap gap-2">${options.map(([v, l]) => choice(key, v, l)).join('')}</div>
    </fieldset>`
}

function choice(group: string, value: string, label: string): string {
  return `<button type="button" data-q="${group}" data-v="${value}"
    class="choice rounded-full border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10">${label}</button>`
}

// ---------- 言語比較（フィルター付き） ----------

let current: Filter = 'all'
const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'android', label: 'Android' },
  { value: 'ios', label: 'iOS' },
  { value: 'cross', label: 'クロス' },
]

const filtersEl = document.querySelector<HTMLDivElement>('#filters')!
const chartEl = document.querySelector<HTMLDivElement>('#chart')!
const cardsEl = document.querySelector<HTMLDivElement>('#cards')!

function renderFilters(): void {
  filtersEl.innerHTML = filters
    .map(
      (f) => `<button type="button" data-filter="${f.value}" class="rounded-full px-4 py-1.5 text-sm transition ${
        f.value === current ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }">${f.label}</button>`,
    )
    .join('')
}

function visible(): Language[] {
  return languages
    .filter((l) => !l.legacy && (current === 'all' || l.platform === current))
    .sort((a, b) => b.score - a.score)
}

function renderChart(): void {
  chartEl.innerHTML = visible()
    .map(
      (l) => `
      <div class="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-3 text-sm">
        <span class="truncate text-slate-200">${l.name}</span>
        <div class="h-3 overflow-hidden rounded-full bg-white/10">
          <div class="bar h-full rounded-full bg-gradient-to-r ${l.accent} transition-[width] duration-700" style="width:0" data-w="${l.score}"></div>
        </div>
        <span class="text-right tabular-nums text-slate-400">${l.score}</span>
      </div>`,
    )
    .join('')
  requestAnimationFrame(() =>
    chartEl.querySelectorAll<HTMLDivElement>('.bar').forEach((b) => (b.style.width = `${b.dataset.w}%`)),
  )
}

function renderCards(): void {
  cardsEl.innerHTML = visible()
    .map(
      (l) => `
      <article class="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-xl font-bold text-white">${l.name}</h3>
            <p class="text-sm text-slate-400">${platformLabel[l.platform]} ・ ${l.ui}</p>
          </div>
          <span class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusStyle[l.status]}">${l.status}</span>
        </div>
        <p class="mt-4 text-slate-300">${l.summary}</p>
        <div class="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <ul class="space-y-1.5">${l.pros.map((p) => `<li class="flex gap-2"><span class="text-emerald-400">＋</span>${p}</li>`).join('')}</ul>
          <ul class="space-y-1.5">${l.cons.map((c) => `<li class="flex gap-2"><span class="text-rose-400">−</span>${c}</li>`).join('')}</ul>
        </div>
      </article>`,
    )
    .join('')
}

function renderLanguages(): void {
  renderFilters()
  renderChart()
  renderCards()
}

filtersEl.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]')
  if (!btn) return
  current = btn.dataset.filter as Filter
  renderLanguages()
})

renderLanguages()

// ---------- 年表 ----------

let timelineFilter: Platform | 'all' = 'all'
const timelineFiltersEl = document.querySelector<HTMLDivElement>('#timeline-filters')!
const timelineListEl = document.querySelector<HTMLDivElement>('#timeline-list')!
const platformName: Record<Platform, string> = { ios: 'iOS', android: 'Android', cross: 'クロス' }

function renderTimeline(): void {
  timelineFiltersEl.innerHTML = (['all', 'ios', 'android', 'cross'] as const)
    .map(
      (f) => `<button type="button" data-tl="${f}" class="rounded-full px-3.5 py-1 text-sm transition ${
        f === timelineFilter ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }">${f === 'all' ? 'すべて' : platformName[f]}</button>`,
    )
    .join('')
  timelineListEl.innerHTML = eras
    .map((era) => {
      const list = milestones.filter((m) => m.year >= era.from && m.year <= era.to && (timelineFilter === 'all' || m.platform === timelineFilter))
      if (!list.length) return ''
      return `
      <div class="grid gap-4 md:grid-cols-[13rem_1fr]">
        <div>
          <p class="text-sm text-slate-500">${era.from}〜${era.to}</p>
          <h3 class="text-lg font-bold text-white">${era.title}</h3>
          <p class="mt-1 text-sm text-slate-400">${era.desc}</p>
        </div>
        <ol class="border-l border-white/15 pl-6">
          ${list
            .map(
              (m) => `
          <li class="relative pb-5 last:pb-0">
            <span class="absolute -left-[30px] top-2 h-2.5 w-2.5 rounded-full ${platformDot[m.platform]}"></span>
            <p class="text-sm"><span class="font-semibold text-slate-300">${m.year} 年 ${m.month} 月</span><span class="ml-2 text-xs text-slate-500">${platformName[m.platform]}</span></p>
            <p class="font-semibold text-white">${m.title}</p>
            <p class="text-sm text-slate-400">${m.note}</p>
          </li>`,
            )
            .join('')}
        </ol>
      </div>`
    })
    .join('')
}
timelineFiltersEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tl]')
  if (!b) return
  timelineFilter = b.dataset.tl as Platform | 'all'
  renderTimeline()
})
renderTimeline()

// ---------- アプリのアイデア集 ----------


let profile: Profile = emptyProfile()
/** ジャンルごとの候補（条件にぴったりの案 + 10 件に満たなければ調整して作れる案） */
/** ステップの案の候補：① ⑦ の条件で絞り、⑥ の UI で作れるものだけ */
const ideaPool = (t: AppType): AppIdea[] => {
  const all = candidatesFor(t, profile).map((c) => c.idea)
  const st = answers.stack as StateStack | undefined
  const tg = answers.target as Target | undefined
  return st && tg ? all.filter((i) => stackOk(i, tg, st)) : all
}

/** ステップの ③ OS・⑥ UI で使えない機能は、アイデア集でも選べないようにする */
let platformReady = false
const platformOk = (f: OsFeature): string | null => {
  // 最初の描画はステップの状態ができる前なので、まだ判定しない
  if (!platformReady) return null
  const t = answers.target as Target | undefined
  if (f.os === 'fw' && ui && !f.ui?.includes(ui)) return `ステップの ⑥ で ${uiOf(ui)?.name} を選んでいるので使えません`
  if (f.os !== 'fw' && ui && supportOf(f, ui) === '△') return `ステップの ⑥ の ${uiOf(ui)?.name} では △（${f.os === 'ios' ? 'Swift' : 'Kotlin'} のコードを別に書く）。⑦ の折りたたみから選べます`
  if (!t) return null
  if (f.os === 'ios' && t === 'android') return 'ステップの ③ で Android を選んでいるので使えません'
  if (f.os === 'android' && t === 'ios') return 'ステップの ③ で iOS を選んでいるので使えません'
  return null
}
function renderProfiles(): void {
  document.querySelectorAll<HTMLDivElement>('[data-profile]').forEach((el) => {
    // ② の追加の質問：はじめてモードは 2 行だけ、上級者モードは目的のくわしい条件すべて
    if (el.hasAttribute('data-profile-goalextra')) {
      el.innerHTML = mode === 'beginner' ? beginnerExtraHtml(profile) : detailRow(profile, 'goal')
      return
    }
    el.innerHTML = profileHtml(profile, { platformOk, noGoal: el.hasAttribute('data-profile-nogoal'), noFeat: el.hasAttribute('data-profile-nofeat'), featOnly: el.hasAttribute('data-profile-featonly'), simple: mode === 'beginner' && el.hasAttribute('data-profile-featonly') })
  })
}
document.querySelectorAll<HTMLDivElement>('[data-profile]').forEach((el) =>
  el.addEventListener('click', (e) => {
    // はじめてモードの ⑦ では「押すと入れる・もう一度押すと外す」の 2 段階
    const next = handleProfileClick(e.target as HTMLElement, profile, { twoState: mode === 'beginner' && el.hasAttribute('data-profile-featonly') })
    if (!next) return
    profile = next
    // アイデア集で選んだ OS・ライブラリーの機能を ⑦ にも反映
    const want = new Set(profile.platform)
    for (const id of [...osFeat]) if (!want.has(id)) toggleOsFeat(id, false)
    for (const id of want) if (!osFeat.has(id)) toggleOsFeat(id, true)
    renderProfiles()
    renderIdeas()
    // アイデア集で「目的」を変えたら ② にも反映
    answers.purpose = purposeOf(profile.goals)
    if (!answers.purpose) delete answers.purpose
    // 条件でアプリ案の候補が変わる。選んでいた案が候補から外れたら選び直してもらう
    if (answers.idea && answers.appType && !ideaPool(answers.appType as AppType).some((i) => i.id === answers.idea)) delete answers.idea
    renderFinder()
  }),
)

/** 「ステップで決める」の答え（アイデア集・種類別の表示に使う）。renderFinder が更新する */
interface StepLink {
  appType?: AppType
  idea?: string
  purpose?: Purpose
  target?: Target
  stack?: StateStack
  priority?: Answers['priority']
  /** ⑤ 言語・⑥ UI と開発環境・③ Apple 端末・⑦ OS の機能 */
  lang?: Lang
  ui?: UiId
  env?: string
  devices?: AppleDevice[]
  feats?: string[]
}
let step: StepLink = {}
/** アイデア集をステップの ⑥ UI で絞るか */
const stepBuildable = (i: AppIdea) => !linkSteps || !step.stack || !step.target || stackOk(i, step.target, step.stack)
/** ⑦ で選んだ OS の機能のうち、このジャンルに合うもの */
/** アイデア集をステップの ⑦ の機能で絞るか（どれかが使えないジャンルは出さない） */
const stepGenreOk = (t: AppType) => !linkSteps || !step.feats?.length || genreFits(t, step.feats)
const stepFeatsFor = (t: AppType) => (linkSteps ? osFeatures.filter((f) => step.feats?.includes(f.id) && featUse[f.id]?.[t]) : [])
/** ステップの答えに合わせて表示するか（「すべて見る」でオフ） */
let linkSteps = true
const osName: Record<Target, string> = { ios: 'iOS', android: 'Android', both: 'iOS と Android' }

/** ステップの OS・得意分野で、このアプリ案を作るなら何になるか */
function stepPick(i: AppIdea): string | null {
  if (!linkSteps || !step.target) return null
  const u = uiOf(step.ui)
  if (u) return `${u.name}（${step.lang ? langInfo[step.lang].label : stackLabel[u.stack]}）で作れます${step.env && u.envs.length > 1 ? `・${u.envs.find((e) => e.id === step.env)?.name ?? ''}` : ''}`
  return recommend({
    appType: i.type, idea: i.id, purpose: step.purpose ?? 'personal', target: step.target, skill: 'none',
    priority: step.priority ?? 'speed', api: 'no',
  }).pick
}

function renderIdeaLink(): void {
  const el = document.querySelector<HTMLDivElement>('#idea-link')!
  const u = uiOf(step.ui)
  const feats = osFeatures.filter((f) => step.feats?.includes(f.id))
  const chips = [
    profile.goals.length && `② 目的：${goalsLabel(profile)}`,
    step.target && `③ ${osName[step.target]}${step.target !== 'android' && step.devices?.length ? `（${step.devices.map((d) => appleDeviceInfo[d]).join('・')}）` : ''}`,
    step.lang && `⑤ ${langInfo[step.lang].label}`,
    u && `⑥ ${u.name}`,
    feats.length && `⑦ ${feats.map((f) => f.name.replace(/（.*）/, '')).join('・')}`,
    step.appType && `⑧ ${appTypes.find((t) => t.id === step.appType)!.icon} ${appTypes.find((t) => t.id === step.appType)!.label}`,
  ].filter(Boolean) as string[]
  if (!chips.length) {
    el.innerHTML = `<p class="text-xs text-slate-500">上の「ステップで決める」で目的・対象 OS・言語と UI・入れたい機能・ジャンルを選ぶと、このアイデア集もその条件に合わせて切り替わります。</p>`
    return
  }
  el.innerHTML = `
    <div class="flex flex-wrap items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-400/5 p-3 text-xs">
      <span class="font-semibold text-sky-200">${linkSteps ? 'ステップの答えに合わせて表示中' : 'ステップの答えとは連動していません'}</span>
      ${linkSteps ? chips.map((c) => `<span class="rounded-full bg-white/10 px-2 py-0.5 text-slate-200">${c}</span>`).join('') : ''}
      <button type="button" data-idea-link="${linkSteps ? 'off' : 'on'}" class="ml-auto rounded-full border border-white/15 px-3 py-1 hover:bg-white/10">${linkSteps ? 'すべてのアプリを見る' : 'ステップの答えに合わせる'}</button>
    </div>
    ${
      linkSteps && step.target
        ? `<p class="mt-2 text-xs text-slate-500">${
            u
              ? `⑥ の ${u.name} で作れる案だけを出し、各アプリに「この条件で作るなら」を表示しています。${feats.length ? '⑦ で選んだ機能をすべて使えるジャンルだけを出し、各アプリにその機能の使い方と対応（◎ そのまま / ○ プラグインで / △ ネイティブコードが必要）を表示します。' : ''}`
              : '各アプリに「この条件で作るなら」として、選んだ OS でのおすすめの言語を表示しています。'
          }</p>`
        : ''
    }`
}

let ideaTab: AppType | 'all' = 'all'
const ideaTabsEl = document.querySelector<HTMLDivElement>('#idea-tabs')!
const ideaGridEl = document.querySelector<HTMLDivElement>('#idea-grid')!

let ideaPattern: Pattern | 'all' = 'all'
/** 開発者レベル・目的に合う対象ラベル（先頭に並べる順） */
const levelOrder = (p: Profile): IdeaLevel[] =>
  hasGoal(p, 'portfolio') ? ['portfolio', 'stepup', 'beginner']
    : p.dev === 3 ? ['portfolio', 'stepup', 'beginner']
      : p.dev === 2 ? ['stepup', 'portfolio', 'beginner']
        : ['beginner', 'stepup', 'portfolio']
const levelRank = (i: AppIdea, p: Profile) => (i.level ? levelOrder(p).indexOf(i.level) : 3)
const levelBadge = (i: AppIdea, small = false) =>
  i.level
    ? `<span class="${small ? 'ml-1 rounded-full px-1.5 text-[10px]' : 'rounded-full px-2 py-0.5 text-[10px] font-semibold'} ring-1 ${levelInfo[i.level].style}">${levelInfo[i.level].icon}${small ? '' : ` ${levelInfo[i.level].label}`}</span>`
    : ''
const ideaPatternsEl = document.querySelector<HTMLDivElement>('#idea-patterns')!
const patternName = (p: Pattern) => patterns.find((x) => x.id === p)!.name

function ideaCard(c: Candidate): string {
  const i = c.idea
  const type = appTypes.find((t) => t.id === i.type)!
  const chosen = linkSteps && step.idea === i.id
  const pick = stepPick(i)
  return `
      <article class="relative flex flex-col overflow-hidden rounded-2xl border ${chosen ? 'border-sky-400 bg-sky-400/10 ring-2 ring-sky-400/60' : c.exact ? 'border-white/10 bg-white/5' : 'border-dashed border-orange-300/40 bg-orange-300/5'} p-5">
        ${chosen ? '<span class="absolute left-3 top-3 rounded-full bg-sky-400 px-2 py-0.5 text-[10px] font-semibold text-slate-900">ステップで選択中</span>' : ''}
        ${
          c.exact
            ? isActive(profile) || ideaPattern !== 'all'
              ? '<span class="absolute right-3 top-3 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">✓ 条件にぴったり</span>'
              : ''
            : '<span class="absolute right-3 top-3 rounded-full bg-orange-300/20 px-2 py-0.5 text-[10px] font-semibold text-orange-200">🧩 条件に合わせた派生版</span>'
        }
        <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${type.accent}"></div>
        <div class="flex items-start gap-2 ${chosen ? 'mt-5' : ''}">
          <p class="text-3xl">${i.icon}</p>
          <span class="mt-1 rounded-full px-2 py-0.5 text-xs ring-1 ${scaleStyle[i.scale]}">${i.scale}</span>
          ${i.level ? `<span class="mt-1">${levelBadge(i)}</span>` : ''}
        </div>
        <h3 class="mt-2 font-bold text-white">${variantName(c)}${linkSteps && step.feats?.length ? `<span class="text-emerald-300">${withFeats(i.type, step.feats)}</span>` : ''}</h3>
        <p class="text-xs text-slate-500">${type.icon} ${type.label}${i.ai ?? type.ai ? '・🧠 AI 使用' : ''}</p>
        <p class="mt-2 text-sm text-slate-300">${i.desc}</p>
        <p class="mt-2 flex-1 text-xs text-sky-200/80">💡 ${i.hint}</p>
        ${i.level && i.learn ? `<p class="mt-2 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-200"><span class="text-slate-400">${levelInfo[i.level].icon} ${levelInfo[i.level].learnLabel}：</span>${i.learn}</p>` : ''}
        ${ideaBadges(i, profile)}
        ${
          c.exact
            ? ''
            : `<div class="mt-3 rounded-lg border border-orange-300/30 bg-orange-300/10 p-2.5 text-[11px] text-orange-100">
          <p class="font-semibold">元の案「${i.name}」からの作り替え</p>
          <ul class="mt-1 space-y-0.5">${c.verdict.fixes.map((f, k) => `<li>・${f}<span class="text-orange-200/50">（${c.verdict.why[k]}）</span></li>`).join('')}</ul>
        </div>`
        }
        ${isActive(profile) ? planHtml(i, profile, true) : ''}
        ${linkSteps && step.feats?.length && stepFeatsFor(i.type).length ? featPlanHtml(i.type, step.feats, step.ui, { compact: true }) : ''}
        <p class="mt-2 text-[11px] text-amber-200/80">🏗️ 向く設計：${suitedPatterns(i).map(patternName).join('・')}</p>
        ${pick ? `<p class="mt-2 rounded-lg bg-black/20 px-2.5 py-1.5 text-[11px] text-slate-300"><span class="text-slate-500">この条件で作るなら</span><br><span class="font-semibold text-white">${pick}</span></p>` : ''}
        <button type="button" data-try-idea="${i.id}" class="mt-4 self-start rounded-full bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-200 ring-1 ring-sky-400/40 transition hover:bg-sky-400/30">${chosen ? '選択中・結果を見る →' : 'このアプリで決める →'}</button>
      </article>`
}

/** 設計パターンでの絞り込みも「外れた理由と調整」として扱う */
/** ステップの ⑥ で選んだ UI（アイデア集の設計パターンもこの UI で使えるかで数える） */
const stepStack = () => (linkSteps && step.stack ? step.stack : undefined)
const patternUsable = (p: Pattern) => {
  const st = stepStack()
  return !st || stackFit[st][p] > 0
}
const suitsNow = (i: AppIdea, p: Pattern) => {
  const st = stepStack()
  return suitedPatterns(i).includes(p) && (!st || patternOk(i, st, p))
}
function patternCheck(i: AppIdea): { why: string; fix: string } | null {
  if (ideaPattern === 'all' || suitsNow(i, ideaPattern)) return null
  const name = patternName(ideaPattern)
  const fix =
    ideaPattern === 'single' ? '1 ファイルに収まるよう、中核の 1 画面だけにする'
      : ideaPattern === 'clean' || ideaPattern === 'ddd' ? `業務ルール・データ層を増やして、${name}で分ける意味がある規模にする`
        : `規模を調整して${name}で作る`
  return { why: `${name}に向く規模ではない`, fix }
}

/** 折りたたみ欄（アイデア集のジャンル・開発/本番）の開閉（再描画しても保つ） */
const envFold: Record<string, boolean> = {}
document.addEventListener(
  'toggle',
  (e) => {
    const d = e.target as HTMLDetailsElement
    if (d.dataset?.fold) envFold[d.dataset.fold] = d.open
  },
  true,
)

function renderIdeas(): void {
  renderIdeaLink()
  // ステップと連動中は、⑥ の UI で作れる案だけ（外した数はジャンルごとに表示）
  const allPools = new Map(appTypes.map((t) => [t.id, candidatesFor(t.id, profile, patternCheck)]))
  const pools = new Map([...allPools].map(([t, cs]) => [t, cs.filter((c) => stepBuildable(c.idea))]))
  const shown = (t: AppType | 'all') => (t === 'all' ? [...pools.values()].reduce((n, c) => n + c.length, 0) : pools.get(t)!.length)
  const filtering = isActive(profile) || ideaPattern !== 'all'
  const okTypes = appTypes.filter((t) => stepGenreOk(t.id))
  if (ideaTab !== 'all' && !stepGenreOk(ideaTab)) ideaTab = 'all'
  const tabs: [AppType | 'all', string][] = [
    ['all', `すべて <span class="text-[10px] opacity-60">${okTypes.reduce((n, t) => n + shown(t.id), 0)}</span>`],
    ...okTypes.map((t): [AppType, string] => [
      t.id,
      `${t.icon} ${t.label} <span class="text-[10px] opacity-60">${shown(t.id)}</span>`,
    ]),
  ]
  ideaTabsEl.innerHTML = tabs
    .map(
      ([id, label]) => `<button type="button" data-idea-tab="${id}" class="rounded-full px-4 py-1.5 text-sm transition ${
        id === ideaTab ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }">${label}</button>`,
    )
    .join('')
  // 設計パターンの件数は、ほかの条件（レベル・規模など）にぴったり合う案のうち、その設計に向くもの
  if (ideaPattern !== 'all' && !patternUsable(ideaPattern)) ideaPattern = 'all'
  const okNow = appIdeas.filter((i) => stepBuildable(i) && stepGenreOk(i.type) && judgeIdea(i, profile).ok)
  const patCount = (id: Pattern) => okNow.filter((i) => suitsNow(i, id)).length
  // ⑥ の UI では使わない設計（例：Godot の MVI）は 0 件と出さず、使わない理由を出して押せなくする
  const uiName = uiOf(step.ui)?.name ?? ''
  ideaPatternsEl.innerHTML = [['all', '指定なし', -1] as const, ...patterns.map((p) => (patternUsable(p.id) ? ([p.id, `${p.name}（${patCount(p.id)}）`, patCount(p.id)] as const) : ([p.id, `${p.name}`, -2] as const)))]
    .map(([id, label, n]) =>
      n === -2
        ? `<button type="button" disabled title="${uiName} ではこの設計の仕組み・事例がほぼないので使いません（ステップの ⑥ で UI を変えると選べます）" class="cursor-not-allowed rounded-full border border-white/5 px-3 py-1 text-xs text-slate-500">${label}<span class="ml-1 text-[10px]">${uiName} では使わない</span></button>`
        : `<button type="button" data-idea-pattern="${id}" ${n === 0 ? 'title="ほかの条件にぴったり合う案はありません。選ぶと、条件に合わせた派生版を各ジャンル 10 件出します"' : ''} class="rounded-full px-3 py-1 text-xs transition ${
        id === ideaPattern ? 'bg-amber-300 font-semibold text-slate-900' : n === 0 ? 'border border-dashed border-white/20 text-slate-500 hover:bg-white/10' : 'border border-white/15 hover:bg-white/10'
      }">${label}${n === 0 ? '<span class="ml-1 text-[10px]">→ 派生版</span>' : ''}</button>`,
    )
    .join('')

  // ジャンルごとに必ず 10 件以上。ぴったりの案を先に、調整して作れる案を後に
  const hiddenTypes = appTypes.filter((t) => !stepGenreOk(t.id))
  ideaGridEl.innerHTML = (hiddenTypes.length
    ? `<p class="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs text-emerald-100">⑦ で選んだ機能をすべて使えるジャンルだけを出しています。${
        okTypes.length ? '' : '<b>すべて使えるジャンルがありません。⑦ で機能を減らしてください。</b>'
      }<br><span class="text-slate-500">出していないジャンル（使えない機能）：${hiddenTypes.map((t) => `${t.icon} ${t.label}（${misfits(t.id, step.feats ?? []).map(shortName).join('・')}）`).join('、')}</span></p>`
    : '') + okTypes
    .filter((t) => ideaTab === 'all' || t.id === ideaTab)
    .map((t) => {
      const items = pools.get(t.id)!
      const exact = items.filter((c) => c.exact)
      const near = items.filter((c) => !c.exact)
      // レベル・目的に合う対象ラベルの案を先に。ポートフォリオが目的なら見せ場の多い順
      const sorted = [...exact].sort((a, b) => levelRank(a.idea, profile) - levelRank(b.idea, profile) || (hasGoal(profile, 'portfolio') ? portfolioScore(b.idea) - portfolioScore(a.idea) : 0))
      const fold = `idea-${t.id}`
      const dropped = allPools.get(t.id)!.length - items.length
      const fit = stepFeatsFor(t.id)
      const u = uiOf(step.ui)
      return `<details data-fold="${fold}" ${envFold[fold] ?? true ? 'open' : ''} class="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
      <summary class="cursor-pointer text-lg font-bold text-white">${t.icon} ${t.label} <span class="text-sm font-normal text-slate-500">${
        filtering
          ? `条件に合う案 ${items.length} 件${items.length ? `（${[exact.length ? `そのまま ${exact.length} 件` : '', near.length ? `派生版 ${near.length} 件` : ''].filter(Boolean).join('・')}）` : ''}`
          : `${items.length} 件`
      }</span>${fit.length ? '<span class="ml-2 rounded-full bg-emerald-400/20 px-2 py-0.5 text-xs font-semibold text-emerald-200">⭐ ⑦ の機能が活きる</span>' : ''}${
        linkSteps && step.appType === t.id ? '<span class="ml-2 rounded-full bg-sky-400 px-2 py-0.5 text-xs font-semibold text-slate-900">⑧ で選択中</span>' : ''
      }</summary>
      ${dropped && u ? `<p class="mt-2 text-xs text-slate-500">⑥ の ${u.name} では作りにくい案 ${dropped} 件を除いています（上の「すべてのアプリを見る」で表示）。</p>` : ''}
      ${items.length ? `<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${[...sorted, ...near].map(ideaCard).join('')}</div>` : `<p class="mt-3 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-500">⑥ の ${u?.name ?? ''} で作れる案はこのジャンルにはありません。</p>`}
      </details>`
    })
    .join('')
}

document.querySelector('#ideas')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const link = el.closest<HTMLButtonElement>('[data-idea-link]')
  if (link) {
    linkSteps = link.dataset.ideaLink === 'on'
    if (linkSteps && step.appType) ideaTab = step.appType
    if (!linkSteps) ideaTab = 'all'
    renderIdeas()
    return
  }
  const pat = el.closest<HTMLButtonElement>('[data-idea-pattern]')
  if (pat) {
    ideaPattern = pat.dataset.ideaPattern as Pattern | 'all'
    renderIdeas()
    return
  }
  const fold = el.closest<HTMLButtonElement>('[data-idea-fold]')
  if (fold) {
    for (const t of appTypes) envFold[`idea-${t.id}`] = fold.dataset.ideaFold === 'open'
    renderIdeas()
    return
  }
  const tab = el.closest<HTMLButtonElement>('[data-idea-tab]')
  if (tab) {
    ideaTab = tab.dataset.ideaTab as AppType | 'all'
    renderIdeas()
    return
  }
  const tryBtn = el.closest<HTMLButtonElement>('[data-try-idea]')
  if (tryBtn) {
    const idea = findIdea(tryBtn.dataset.tryIdea)!
    answers.appType = idea.type
    answers.idea = idea.id
    // まだ答えていない質問があればそこから、全部答えていれば結果へ
    const gap = firstUnanswered()
    if (gap) {
      curStep = gap
      if (finished) finished = false
    } else {
      finished = true
      curStep = 0
    }
    showStep()
  }
})

renderIdeas()
renderProfiles()

// ---------- 種類別の詳しい分析（タブ） ----------

let activeType: AppType = 'tool'
let activePurpose: Purpose = 'public'
const tabsEl = document.querySelector<HTMLDivElement>('#type-tabs')!
const detailEl = document.querySelector<HTMLDivElement>('#type-detail')!

function renderTypeDetail(): void {
  tabsEl.innerHTML = appTypes
    .map(
      (t) => `<button type="button" data-type="${t.id}" class="rounded-full px-4 py-1.5 text-sm transition ${
        t.id === activeType ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }">${t.icon} ${t.label}</button>`,
    )
    .join('')

  const t = appTypes.find((x) => x.id === activeType)!
  const rec = t[activePurpose]
  detailEl.innerHTML = `
    <div class="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6">
      <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.accent}"></div>
      <p class="text-sm text-slate-400">例：${t.examples}</p>
      <div class="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <h4 class="text-sm font-semibold text-slate-300">技術選定を左右するポイント</h4>
          <ul class="mt-2 space-y-1.5 text-sm">${t.keys.map((k) => `<li class="flex gap-2"><span class="text-sky-400">▸</span>${k}</li>`).join('')}</ul>
          <h4 class="mt-5 text-sm font-semibold text-slate-300">OS の制約・注意</h4>
          <p class="mt-2 text-sm text-amber-100/90">${t.caution}</p>
        </div>
        <div>
          <div class="inline-flex rounded-full bg-white/10 p-1 text-sm">
            ${purposes
              .map(
                (p) => `<button type="button" data-purpose="${p.id}" class="rounded-full px-3 py-1 transition ${
                  p.id === activePurpose ? 'bg-sky-400 font-semibold text-slate-900' : 'text-slate-300'
                }">${p.id === 'personal' ? '👤 個人用' : '🌏 公開'}</button>`,
              )
              .join('')}
          </div>
          <div class="mt-4 rounded-xl bg-sky-400/10 p-5 ring-1 ring-sky-400/30">
            <p class="text-xs text-sky-300">おすすめ</p>
            <p class="mt-1 text-xl font-bold text-white">${rec.pick}</p>
            <p class="mt-2 text-sm text-slate-300">${rec.why}</p>
          </div>
        </div>
      </div>
    </div>`
}

document.querySelector('#apptypes')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const typeBtn = el.closest<HTMLButtonElement>('[data-type]')
  const purposeBtn = el.closest<HTMLButtonElement>('[data-purpose]')
  if (typeBtn) activeType = typeBtn.dataset.type as AppType
  else if (purposeBtn) activePurpose = purposeBtn.dataset.purpose as Purpose
  else return
  renderTypeDetail()
})

renderTypeDetail()

// ---------- おすすめ診断 ----------

const answers: Partial<Answers> = {}
const resultEl = document.querySelector<HTMLDivElement>('#result')!

/** ② 目的から「誰が使うか」を決める（趣味・ポートフォリオは個人用、公開・収益化はストア公開） */
/** 目的（複数）から公開するか。公開・収益化が 1 つでもあれば公開向け */
const purposeOf = (gs: Exclude<Goal, 'any'>[]): Purpose | undefined => (!gs.length ? undefined : gs.some((g) => g === 'public' || g === 'money') ? 'public' : 'personal')

/** ⑯ データの保存とサーバー：開発・本番それぞれでチェックしたものだけ候補に出す */
type Env = 'dev' | 'prod'
const ENVS: Env[] = ['dev', 'prod']
const envLabel: Record<Env, string> = { dev: '開発', prod: '本番' }
interface Bk {
  local: boolean
  cloud: boolean
  api: boolean
}
const bkEnv: Record<Env, Bk> = { dev: { local: false, cloud: false, api: false }, prod: { local: false, cloud: false, api: false } }
/** 開発・本番のどちらかで使うもの（資料セクションの表示と判定に使う） */
const backend: Bk = { local: false, cloud: false, api: false }
const sameBk = (a: Bk, b: Bk) => a.local === b.local && a.cloud === b.cloud && a.api === b.api
/** 独自 API はサーバー側の DB（クラウド）が必須なので、API にチェックがある間はクラウドも必ずオン */
function syncBackend(): void {
  for (const e of ENVS) if (bkEnv[e].api) bkEnv[e].cloud = true
  backend.local = bkEnv.dev.local || bkEnv.prod.local
  backend.cloud = bkEnv.dev.cloud || bkEnv.prod.cloud
  backend.api = bkEnv.dev.api || bkEnv.prod.api
  answers.api = backend.api ? 'yes' : 'no'
}
syncBackend()

/** ⑩ のおすすめ（アプリ案と ① の機能から判定）。自分で押すまでは自動でおすすめに合わせる */
interface BkRec {
  local: boolean
  cloud: boolean
  api: boolean
  why: string[]
}
let bkRec: BkRec | null = null
let bkAuto = true

function backendRec(i: AppIdea): BkRec {
  const m = metaOf(i)
  const feats = isActive(profile) ? planFor(i, profile).features : m.req
  const online = feats.filter((f) => 'LRPAN'.includes(f))
  const api = feats.includes('A') && m.ai >= 2
  const cloud = online.length > 0 || api
  const local = feats.includes('O') || !cloud
  const why: string[] = []
  if (cloud) why.push(`${online.map((f) => featureInfo[f].label).join('・')}があるのでクラウド`)
  if (local) why.push(feats.includes('O') ? 'オフラインで使うので端末内 DB' : 'サーバーなしで端末に保存できるので端末内 DB')
  if (api) why.push('AI の処理が複雑（RAG・エージェントなど）なので独自 API')
  return { local, cloud, api, why }
}

/** ステップの回答からおすすめを出し、自動モードならチェックに反映 */
function applyBackendRec(): void {
  if (!answers.appType) {
    bkRec = null
    return
  }
  const id = answers.idea ?? ideaPool(answers.appType as AppType)[0]?.id
  const idea = id ? findIdea(id) : undefined
  bkRec = idea ? backendRec(idea) : null
  if (bkAuto && bkRec && ENVS.some((e) => !sameBk(bkEnv[e], bkRec!))) {
    for (const e of ENVS) bkEnv[e] = { local: bkRec.local, cloud: bkRec.cloud, api: bkRec.api }
    syncBackend()
    renderDbCatalog()
  }
}

/** チェックの見た目と、チェックに応じたセクションの表示・非表示 */
function paintBackend(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-bk]').forEach((b) => {
    const k = b.dataset.bk as keyof Bk
    const env = bkEnv[b.dataset.bkEnv as Env]
    const on = env[k]
    b.classList.toggle('bg-sky-400', on)
    b.classList.toggle('text-slate-900', on)
    b.classList.toggle('font-semibold', on)
    b.classList.toggle('opacity-70', k === 'cloud' && env.api)
    b.querySelector('.bk-box')!.textContent = on ? '✓' : ''
    const rec = b.querySelector<HTMLElement>('.bk-rec')!
    rec.hidden = !bkRec?.[k]
  })
  const differs = bkRec && ENVS.some((e) => !sameBk(bkEnv[e], bkRec!))
  const recNote = bkRec
    ? bkAuto
      ? `<span class="text-emerald-300">⭐ アプリ案と機能からおすすめを開発・本番の両方に選びました（${bkRec.why.join('、')}）。変えても大丈夫です。</span><br>`
      : differs
        ? `<span class="text-amber-200">⭐ おすすめ：${bkRec.why.join('、')}</span> <button type="button" data-bk-reset class="ml-1 rounded-full border border-white/20 px-2 py-0.5 text-[11px] hover:bg-white/10">おすすめに戻す</button><br>`
        : ''
    : ''
  const note = backend.api
    ? `独自 API を作る環境（${ENVS.filter((e) => bkEnv[e].api).map((e) => envLabel[e]).join('・')}）では、データはクラウドの DB に置きます（クラウドは外せません）。`
    : !backend.local && !backend.cloud
      ? 'チェックなし：データ保存・サーバーの候補は表示しません（あとから追加できます）。'
      : ''
  document.querySelectorAll('.bk-note').forEach((el) => (el.innerHTML = recNote + note))
  const any = (keys: string) => keys.split(' ').some((k) => backend[k as keyof typeof backend])
  document.querySelectorAll<HTMLElement>('[data-bk-show]').forEach((el) => (el.hidden = !any(el.dataset.bkShow!)))
  document.querySelectorAll<HTMLElement>('[data-bk-hide]').forEach((el) => (el.hidden = any(el.dataset.bkHide!)))
}

function isComplete(a: Partial<Answers>): a is Answers {
  return Boolean(a.appType && a.purpose && a.target && a.skill && a.api && (a.priority || !needs(a).priority))
}

// ---------- DB カタログ（提供元で絞り込み） ----------

let dbProvider: Provider | 'all' = 'all'
const dbFiltersEl = document.querySelector<HTMLDivElement>('#db-filters')!
const dbCatalogEl = document.querySelector<HTMLDivElement>('#db-catalog')!
const providers: (Provider | 'all')[] = ['all', 'Apple', 'Google', 'AWS', 'Microsoft', 'Unity', 'OSS']
const kindLabel: Record<DbKind, string> = { local: '📱 端末内（ローカル DB）', cloud: '☁️ クラウド・バックエンド' }

function badge(text: string, style: string): string {
  return `<span class="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${style}">${text}</span>`
}

function renderDbCatalog(): void {
  dbFiltersEl.innerHTML = providers
    .map(
      (p) => `<button type="button" data-provider="${p}" class="rounded-full px-4 py-1.5 text-sm transition ${
        p === dbProvider ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }">${p === 'all' ? 'すべて' : p === 'OSS' ? 'OSS・その他' : p}</button>`,
    )
    .join('')
  const shown = dbOptions.filter((o) => o.id !== 'none' && o.id !== 'hyperscaler' && o.id !== 'indexeddb' && (dbProvider === 'all' || o.provider === dbProvider))
  const kinds = (['local', 'cloud'] as DbKind[]).filter((k) => backend[k])
  dbCatalogEl.classList.toggle('lg:grid-cols-2', kinds.length === 2)
  dbCatalogEl.innerHTML = kinds
    .map((kind) => {
      const list = shown.filter((o) => o.kind === kind)
      return `
      <div>
        <h3 class="text-lg font-bold text-white">${kindLabel[kind]}</h3>
        <div class="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
          ${
            list.length
              ? list
                  .map(
                    (o) => `
            <div class="p-4">
              <div class="flex items-center justify-between gap-3">
                <p class="font-semibold text-white">${o.name} <span class="ml-1 text-xs font-normal ${providerStyle[o.provider]}">${o.provider}</span></p>
                ${badge(o.trend, trendStyle[o.trend])}
              </div>
              <p class="mt-1 text-sm text-slate-400">${o.what}</p>
            </div>`,
                  )
                  .join('')
              : '<p class="p-4 text-sm text-slate-500">該当なし</p>'
          }
        </div>
      </div>`
    })
    .join('')
}

dbFiltersEl.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-provider]')
  if (!btn) return
  dbProvider = btn.dataset.provider as Provider | 'all'
  renderDbCatalog()
})

renderDbCatalog()

// ---------- クラウド構成パターン（単独で閲覧） ----------

const standaloneEl = document.querySelector<HTMLDivElement>('#arch-standalone')!
/** ⑱ で選んだ構成（説明一覧で印を付ける）。renderFinder が更新する */
let archRefMarks: { label: string; patternId: string }[] = []

function renderStandaloneArch(): void {
  standaloneEl.innerHTML = archReferenceHtml(archRefMarks)
}

/** 構成パターン UI のクリックを state に反映する。処理したら true */
function handleArchClick(target: HTMLElement, state: ArchState, a: Answers | null): boolean {
  const cloudBtn = target.closest<HTMLButtonElement>('[data-arch-cloud]')
  if (cloudBtn) {
    state.cloud = cloudBtn.dataset.archCloud as Cloud
    state.patternId = bestPattern(state.cloud, a).id
    return true
  }
  const idBtn = target.closest<HTMLButtonElement>('[data-arch-id]')
  if (idBtn) {
    state.patternId = idBtn.dataset.archId!
    return true
  }
  return false
}


renderStandaloneArch()

// ---------- 状態管理（単独で閲覧） ----------

// アプリ開発に絞るため Web / PWA は出さない
const stateTabs: StateStack[] = ['flutter', 'rn', 'swiftui', 'compose', 'kmp', 'unity', 'godot']
const stateStandaloneEl = document.querySelector<HTMLDivElement>('#state-standalone')!
/** ⑮ で選んだ状態管理（説明一覧で印を付ける）。renderFinder が更新する */
let stateRefChosen: StateState | null = null

function renderStateStandalone(): void {
  stateStandaloneEl.innerHTML = stateReferenceHtml(stateTabs, stateRefChosen)
}


renderStateStandalone()

// ---------- 言語ごとの基礎 ----------

const basicsEl = document.querySelector<HTMLDivElement>('#basics-standalone')!
let basicsState: BasicsState = { stack: 'flutter', topic: 'lifecycle' }
const renderBasics = () => {
  basicsEl.innerHTML = basicsHtml(basicsState, stateTabs)
}
basicsEl.addEventListener('click', (e) => {
  const next = handleBasicsClick(e.target as HTMLElement, basicsState)
  if (next) {
    basicsState = next
    renderBasics()
  }
})
renderBasics()

// ---------- 設計パターン（単独で閲覧） ----------

const caStandaloneEl = document.querySelector<HTMLDivElement>('#codearch-standalone')!
let caStandalone: CaState = initCa(['flutter'], 'medium')

/** ステップで選んだ設計・フォルダ・進め方（下の一覧で「選択中」の印を付ける） */
let caMarks: CaMarks = {}
function renderCaStandalone(): void {
  const note = caMarks.org || caMarks.process || caMarks.pattern
    ? `<p class="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm text-emerald-100">「ステップで決める」で選んだもの（${[
        caMarks.pattern && `⑩ ${patterns.find((p) => p.id === caMarks.pattern)!.name}`,
        caMarks.org && `⑪ ${orgName(caMarks.org)}`,
        caMarks.process && `⑫ ${processName(caMarks.process)}`,
      ]
        .filter(Boolean)
        .join(' ／ ')}）に「選択中（ステップ）」の印を付けています。ここで切り替えると比較できますが、ステップの答えは変わりません。</p>`
    : ''
  caStandaloneEl.innerHTML = note + caHtml(caStandalone, featureName(null), stateTabs, false, caMarks)
}
/** ステップの ⑩ ⑪ ⑫ が変わったら、下の一覧もその選択に合わせる */
function syncCaRef(): void {
  const next: CaMarks = { pattern: answers.pattern as Pattern | undefined, org: answers.org as Org | undefined, process: answers.process as Process | undefined }
  if (JSON.stringify(next) === JSON.stringify(caMarks)) return
  caMarks = next
  caStandalone = {
    ...caStandalone,
    ...(next.pattern ? { pattern: next.pattern } : {}),
    ...(next.org ? { org: next.org } : {}),
    ...(next.process ? { process: next.process } : {}),
  }
  renderCaStandalone()
}

caStandaloneEl.addEventListener('click', (e) => {
  const next = handleCaClick(e.target as HTMLElement, caStandalone)
  if (next) {
    caStandalone = next
    renderCaStandalone()
  }
})

renderCaStandalone()

// ---------- API 言語（単独で閲覧） ----------

const apiStandaloneEl = document.querySelector<HTMLDivElement>('#api-standalone')!
/** ⑯ で選んだ API（説明一覧で印を付ける）。renderFinder が更新する */
let apiRefMarks: { label: string; s: ApiState }[] = []

function renderApiStandalone(): void {
  apiStandaloneEl.innerHTML = apiReferenceHtml(apiRefMarks)
}

/** 下の「独自 API の言語・フレームワーク」に ⑯ の選択を反映 */
function syncApiRef(): void {
  const ready = isComplete(answers) && Boolean(answers.stack && answers.pattern)
  // 下の「AWS / Azure / GCP の構成パターン」にも ⑱ の選択を反映
  const archMarks = ready
    ? ENVS.filter((e) => bkEnv[e].cloud && envSel[e].arch && envSel[e].cloud !== NONE).map((e) => ({ label: envLabel[e], patternId: envSel[e].arch!.patternId }))
    : []
  if (JSON.stringify(archMarks) !== JSON.stringify(archRefMarks)) {
    archRefMarks = archMarks
    renderStandaloneArch()
  }
  const marks = ready ? ENVS.filter((e) => envSel[e].api).map((e) => ({ label: envLabel[e], s: { ...envSel[e].api! } })) : []
  if (JSON.stringify(marks) === JSON.stringify(apiRefMarks)) return
  apiRefMarks = marks
  renderApiStandalone()
}


renderApiStandalone()

// ---------- 診断結果：DB 候補の選択 ----------

/** 選んだ候補の id。診断の回答が変わったら先頭候補に戻す */
/** 開発・本番それぞれで選んだ DB・クラウド構成・API。回答が変わったら先頭の候補に戻す */
interface EnvSel {
  /** 候補の id。'none' は「使わない」 */
  local: string | null
  cloud: string | null
  arch: ArchState | null
  archSrc: string
  api: ApiState | null
  /** ⑲ で「使わない」を選んだ */
  apiOff: boolean
}
const NONE = 'none'
const emptySel = (): EnvSel => ({ local: null, cloud: null, arch: null, archSrc: '', api: null, apiOff: false })
/** その環境で API を実際に使うか（⑯ でチェックし、⑲ で使わないにしていない） */
const apiUsed = (e: Env) => bkEnv[e].api && !envSel[e].apiOff
/** API を使う環境では、データはクラウドに置くので「使わない」は選べない */
const cloudRequired = (e: Env) => apiUsed(e)
/** ⑰〜⑲ で選んだものの名前（⑯ でチェックなしなら「—」） */
function pickName(e: Env, k: EnvKind): string {
  const s = envSel[e]
  if (!bkEnv[e][k]) return '—'
  if (k === 'api') return s.apiOff ? '使わない' : s.api ? apiSummary(s.api) : '—'
  const id = s[k]
  return id === NONE ? '使わない' : dbName(id)
}
const envSel: Record<Env, EnvSel> = { dev: emptySel(), prod: emptySel() }
const dbName = (id: string | null) => dbOptions.find((o) => o.id === id)?.name ?? '—'

/** チェックに合わせて、開発・本番それぞれの選択を整える。候補の一覧を返す */
function prepareEnvs(full: Answers, stack: StateStack): Record<DbKind, DbCandidate[]> {
  const db0 = recommendDb(full, dbStackOf[stack])
  // 「標準のみ」のときは第三者の端末内 DB を出さない。クラウドの候補に「クラウドなし」は出さない
  const lists = {
    local: db0.local.filter((c) => !standardOnly() || !thirdPartyLocal.has(c.option.id)),
    cloud: db0.cloud.filter((c) => c.option.id !== 'none'),
  }
  const keep = (kind: DbKind, id: string | null) => (lists[kind].some((c) => c.option.id === id) ? id : (lists[kind][0]?.option.id ?? null))
  for (const e of ENVS) {
    const b = bkEnv[e]
    const s = envSel[e]
    if (!b.api) s.apiOff = false
    s.local = b.local ? (s.local === NONE ? NONE : keep('local', s.local)) : null
    s.cloud = b.cloud ? (s.cloud === NONE && !cloudRequired(e) ? NONE : keep('cloud', s.cloud)) : null
    // AWS / Azure / GCP 系を選んでいれば構成パターンも選ぶ
    const entry = s.cloud && s.cloud !== NONE ? archEntry[s.cloud] : undefined
    if (!entry) s.arch = null
    else if (!s.arch || s.archSrc !== s.cloud) s.arch = { cloud: entry.cloud, patternId: entry.patternId ?? bestPattern(entry.cloud, full).id }
    s.archSrc = s.cloud ?? ''
    s.api = apiUsed(e) ? (s.api ?? initialApi(full)) : null
  }
  return lists
}

const archName = (s: EnvSel) => {
  const p = s.arch ? archPatterns.find((x) => x.id === s.arch!.patternId) : undefined
  return p ? `${p.cloud} ${p.name}` : null
}
/** 開発・本番それぞれの一行まとめ */
function envText(e: Env): string {
  const s = envSel[e]
  const used = (k: EnvKind) => bkEnv[e][k] && pickName(e, k) !== '使わない'
  const parts = [
    used('local') && `端末内 DB：${pickName(e, 'local')}`,
    used('cloud') && `クラウド：${pickName(e, 'cloud')}${archName(s) ? `（${archName(s)}）` : ''}`,
    used('api') && `API：${pickName(e, 'api')}`,
  ].filter(Boolean)
  return parts.length ? parts.join(' ／ ') : 'なし（画面だけで完結）'
}


const noneButton = (kind: string, on: boolean, note: string) =>
  `<button type="button" data-env-none="${kind}" class="block w-full rounded-xl p-3 text-left text-sm ring-1 transition ${on ? 'bg-slate-500/20 ring-slate-400' : 'bg-white/5 ring-white/10 hover:bg-white/10'}">
    <span class="mr-2 inline-block h-3 w-3 rounded-full border ${on ? 'border-slate-300 bg-slate-300' : 'border-white/40'}"></span><b class="text-white">使わない</b><span class="ml-2 text-xs text-slate-400">${note}</span>
  </button>`

/** ⑰ 端末内 DB / ⑱ クラウド / ⑲ 独自 API：開発・本番それぞれで選ぶ */
function envStepHtml(kind: EnvKind, full: Answers, stack: StateStack, lists: Record<DbKind, DbCandidate[]>): string {
  return ENVS.map((e) => {
    const b = bkEnv[e]
    const s = envSel[e]
    const fold = `${kind}-${e}`
    const open = envFold[fold] ?? true
    const head = `<summary class="cursor-pointer text-base font-bold text-white">${envLabel[e]}<span class="ml-2 text-xs font-normal text-slate-400">${b[kind] ? `選択中：${pickName(e, kind)}` : '⑯ でチェックなし'}</span></summary>`
    if (!b[kind])
      return `<details data-fold="${fold}" ${open ? 'open' : ''} class="rounded-2xl border border-white/10 bg-black/10 p-4 opacity-70">${head}
        <p class="mt-3 text-sm text-slate-400">⑯ で${envLabel[e]}の「${kindName[kind]}」にチェックがないので、ここでは選べません。使うときは <button type="button" data-step-go="10" class="underline">⑯ でチェック</button> してください。</p>
      </details>`
    let body = ''
    if (kind === 'local') {
      body = `${noneButton('local', s.local === NONE, `${envLabel[e]}では端末に保存しない`)}${
        lists.local.length
          ? candidateList('local', lists.local, s.local)
          : `<p class="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">🧱 このフレームワークには標準（公式）の端末内 DB がありません。⑮ の「📦 ライブラリ」で「ライブラリも使う」にすると候補が出ます。</p>`
      }`
    } else if (kind === 'cloud') {
      body = `${
        cloudRequired(e)
          ? `<p class="rounded-xl bg-white/5 p-3 text-xs text-slate-400">${envLabel[e]}では独自 API を使うので、データはクラウドの DB に置きます（「使わない」は選べません）。</p>`
          : noneButton('cloud', s.cloud === NONE, `${envLabel[e]}ではクラウドを使わない`)
      }${candidateList('cloud', lists.cloud, s.cloud)}${
        s.arch
          ? `<div class="mt-4"><p class="text-sm font-semibold text-slate-300">クラウド構成 <span class="font-normal text-slate-500">（AWS / Azure / GCP を切り替えて比較できます）</span></p><div class="mt-3">${archHtml(s.arch, full)}</div></div>`
          : ''
      }`
    } else {
      body = `${noneButton('api', s.apiOff, `${envLabel[e]}では独自 API を作らない`)}${s.api ? `<div class="mt-2">${apiHtml(s.api, full, pickText(stack))}</div>` : ''}`
    }
    return `<details data-env="${e}" data-fold="${fold}" ${open ? 'open' : ''} class="rounded-2xl border border-white/15 bg-slate-950/40 p-4">${head}
      <div class="mt-4 space-y-3">${body}</div>
    </details>`
  }).join('')
}

/** 結果用：開発・本番それぞれで選んだものの説明（ここでは選び直さない） */
function envChosenHtml(e: Env, full: Answers, stack: StateStack): string {
  const b = bkEnv[e]
  const s = envSel[e]
  const db = (id: string | null, label: string) => {
    const o = dbOptions.find((x) => x.id === id)
    return o ? `<div><p class="text-xs text-slate-400">${label}</p><p class="mt-0.5 font-semibold text-white">${o.name}</p>${dbDetail(o)}</div>` : ''
  }
  const off = (label: string) => `<div><p class="text-xs text-slate-400">${label}</p><p class="mt-0.5 text-slate-400">使わない</p></div>`
  const body = [
    b.local && (s.local === NONE ? off('端末内 DB') : db(s.local, apiUsed(e) ? '端末内 DB（オフライン用のキャッシュ）' : '端末内 DB')),
    b.cloud && (s.cloud === NONE ? off('クラウド・バックエンド') : db(s.cloud, 'クラウド・バックエンド')),
    archName(s) && `<div><p class="text-xs text-slate-400">クラウド構成</p><p class="mt-0.5 font-semibold text-white">${archName(s)}</p></div>`,
    b.api && (s.apiOff ? off('独自 API') : s.api && `<div><p class="text-xs text-slate-400">独自 API</p><div class="mt-1">${apiChosenHtml(s.api, full, pickText(stack))}</div></div>`),
  ].filter(Boolean)
  return `<div class="rounded-xl border border-white/10 bg-white/5 p-4">
    <p class="text-sm font-bold text-white">${envLabel[e]}</p>
    <div class="mt-3 space-y-4 text-sm">${body.length ? body.join('') : '<p class="text-slate-400">なし（画面だけで完結）</p>'}</div>
  </div>`
}

function dbDetail(o: DbOption): string {
  return `
    <div class="mt-3 grid gap-3 rounded-xl bg-black/20 p-4 text-sm sm:grid-cols-2">
      <ul class="space-y-1">${o.pros.map((t) => `<li class="flex gap-2"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
      <ul class="space-y-1">${o.cons.map((t) => `<li class="flex gap-2"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
      <p class="text-xs text-slate-400 sm:col-span-2">💰 ${o.cost}</p>
    </div>`
}

function candidateList(kind: DbKind, list: DbCandidate[], selected: string | null): string {
  return `
    <div>
      <h4 class="text-sm font-semibold text-slate-300">${kindLabel[kind]}</h4>
      <div class="mt-3 space-y-3">
        ${list
          .map((c) => {
            const on = selected === c.option.id
            return `
          <button type="button" data-db-kind="${kind}" data-db-id="${c.option.id}"
            class="block w-full rounded-xl p-4 text-left ring-1 transition ${on ? 'bg-sky-400/15 ring-sky-400' : 'bg-white/5 ring-white/10 hover:bg-white/10'}">
            <div class="flex items-center justify-between gap-3">
              <p class="font-semibold text-white"><span class="mr-2 inline-block h-3 w-3 rounded-full border ${on ? 'border-sky-400 bg-sky-400' : 'border-white/40'}"></span>${c.option.name}</p>
              <span class="shrink-0 text-xs ${c.level.startsWith('◎') ? 'text-emerald-300' : c.level.startsWith('○') ? 'text-sky-300' : 'text-amber-300'}">${c.level}</span>
            </div>
            <p class="mt-1 text-sm text-slate-400">${c.reason}</p>
            ${on ? dbDetail(c.option) : ''}
          </button>`
          })
          .join('')}
      </div>
    </div>`
}

let lastKey = ''
/** 診断結果の状態管理の選択 */
let finderState: StateState | null = null
/** 診断結果の設計パターン・ファイル構成 */
let finderCa: CaState | null = null
/** 決めた内容のまとめ（モーダル用） */
let summary: Summary | null = null
const priorityLabel: Record<string, string> = { speed: 'コストと開発スピード', native: 'ネイティブの操作感・性能', design: 'OS 間でデザインを統一' }

/** クリップボードへコピー。使えない環境では選択してコピーする方法に切り替える */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    summaryDialog.append(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

const summaryDialog = document.querySelector<HTMLDialogElement>('#summary-dialog')!
function openSummary(): void {
  if (!summary) return
  document.querySelector('#summary-body')!.innerHTML = summary.html
  summaryDialog.showModal()
  summaryDialog.querySelector<HTMLElement>('#summary-body')!.scrollTop = 0
}
summaryDialog.addEventListener('click', async (e) => {
  const el = e.target as HTMLElement
  // 枠の外（背景）を押したら閉じる
  if (el === summaryDialog || el.closest('[data-close-summary]')) {
    summaryDialog.close()
    return
  }
  const copy = el.closest<HTMLButtonElement>('[data-copy-summary]')
  if (copy && summary) {
    copy.textContent = (await copyText(summary.text)) ? 'コピーしました' : 'コピーできませんでした'
    setTimeout(() => (copy.textContent = 'テキストでコピー'), 1800)
  }
})

/** 診断結果の言語・設計の組み合わせ判定（選んだ言語が状態管理・設計・DB・API の前提になる） */
let finderCombo: ComboState | null = null
/** 状態管理・DB の判定で使うスタック名への変換 */
const dbStackOf: Record<StateStack, Stack> = { swiftui: 'swift', compose: 'kotlin', kmp: 'kmp', flutter: 'flutter', rn: 'rn', unity: 'unity', godot: 'godot', web: 'web' }
/** API の「アプリと同じ言語」判定用 */
const pickText = (st: StateStack) => `${stackLabel[st]}${st === 'compose' || st === 'kmp' ? ' Kotlin' : ''}`
/** 診断のおすすめ（Stack）を、組み合わせ判定の言語（StateStack）に置き換える */
function preferredStack(st: Stack, target: string): StateStack {
  if (st === 'native2') return target === 'android' ? 'compose' : 'swiftui'
  return stateStacksOf[st][0]
}

const ideaOptionsEl = document.querySelector<HTMLDivElement>('#idea-options')!

/** ① で選んだジャンルの具体的なアプリ案（任意で選択） */
function renderIdeaOptions(): void {
  if (!answers.appType) {
    ideaOptionsEl.innerHTML = ''
    return
  }
  ideaOptionsEl.innerHTML = `
    <div>
      <p class="mb-3 text-sm font-semibold text-slate-300">⑨ 具体的にはどんなアプリ？ <span class="font-normal text-slate-500">（任意。「次へ」で進むと先頭の案で判定します。${isActive(profile) ? '① ⑦ の条件で絞り込み中。🧩 は条件に合わせた派生版' : '① ⑦ で条件を入れると候補が絞られます'}${answers.stack ? `。⑥ の ${uiOf(ui ?? undefined)?.name ?? ''} で作れる案だけ` : ''}）</span></p>
      ${(() => {
        const cands = candidatesFor(answers.appType as AppType, profile).filter((c) => ideaPool(answers.appType as AppType).some((i) => i.id === c.idea.id))
        const btn = (c: Candidate) =>
          `<button type="button" data-q="idea" data-v="${c.idea.id}" class="choice rounded-full border ${c.exact ? 'border-white/15' : 'border-dashed border-orange-300/40'} px-3 py-1.5 text-sm transition hover:bg-white/10">${c.exact ? '' : '🧩 '}${c.idea.icon} ${c.idea.name}<span class="${answers.idea === c.idea.id ? '' : 'text-emerald-300'}">${withFeats(c.idea.type, [...osFeat])}</span> <span class="ml-1 text-[10px] text-slate-400">${c.idea.scale}</span></button>`
        // 誰向けの案かでまとめて出す。はじめてモードは初心者向け、ポートフォリオが目的ならポートフォリオ向けを先に
        const order: (IdeaLevel | 'other')[] =
          mode === 'beginner' ? ['beginner', 'other', 'stepup', 'portfolio']
          : [...levelOrder(profile).slice(0, 2), 'other', levelOrder(profile)[2]]
        return order
          .map((l) => {
            const list = cands.filter((c) => (c.idea.level ?? 'other') === l)
            if (!list.length) return ''
            const head = l === 'other' ? '💡 そのほかの案' : `${levelInfo[l].icon} ${levelInfo[l].label}`
            return `<div class="mt-3 first:mt-0"><p class="mb-1.5 text-xs font-semibold text-slate-400">${head}<span class="ml-1 font-normal">（${list.length}）</span></p><div class="flex flex-wrap gap-2">${list.map(btn).join('')}</div></div>`
          })
          .join('')
      })()}
      ${featPlanHtml(answers.appType as AppType, [...osFeat], ui ?? undefined)}
    </div>`
}

// ---------- ステップ：1 問ずつ進む ----------

const stepLabels = ['', 'あなたの条件', 'ジャンル', 'アプリ案', '目的', '対象 OS', '重視すること', 'UI・開発環境', '設計パターン', '状態管理', '使うもの', '端末内 DB', 'クラウド', '独自 API', 'フォルダの分け方', '開発の進め方', 'テストコード', 'アプリテスト', '言語', '入れたい機能']
// id と表示番号は別。並びは ALL_STEPS：① 条件 → ② 目的 → ③ OS → ④ 重視 → ⑤ 言語（18）→ ⑥ UI（7）→ ⑦ 機能（19）→ ⑧ ジャンル → ⑨ 案 → ⑩ 設計 …
const stepNo = ['', '①', '⑧', '⑨', '②', '③', '④', '⑥', '⑩', '⑮', '⑯', '⑰', '⑱', '⑲', '⑪', '⑫', '⑬', '⑭', '⑤', '⑦']
const ALL_STEPS = [1, 4, 5, 6, 18, 7, 19, 2, 3, 8, 14, 15, 16, 17, 9, 10, 11, 12, 13]
/** 質問の順番（id の大小ではなく ALL_STEPS の並び） */
const ord = (n: number) => ALL_STEPS.indexOf(n)
/** ⑰〜⑲ の種類 */
type EnvKind = 'local' | 'cloud' | 'api'
const kindName: Record<EnvKind, string> = { local: '端末内 DB', cloud: 'クラウド', api: '独自 API' }
/** ⑥ で選んだ言語から、API 言語の候補に使う「得意分野」を決める */
const skillOfStack: Record<StateStack, Skill> = { flutter: 'dart', rn: 'web', kmp: 'kotlin', compose: 'kotlin', swiftui: 'swift', unity: 'csharp', godot: 'none', web: 'web' }

/** 今の答えで判定に使うアプリ案（⑨ を選んでいなければ先頭の案） */
const currentIdea = (): AppIdea | undefined =>
  answers.appType ? findIdea(answers.idea ?? ideaPool(answers.appType as AppType)[0]?.id ?? ideasOf(answers.appType as AppType)[0].id) : undefined

/** ⑥ のおすすめ（アプリ・OS・重視することから。得意分野は使わない） */
function recommendedCombo(): ComboState | null {
  const i = currentIdea()
  if (!i || !answers.target) return null
  const a: Answers = {
    appType: answers.appType as AppType, idea: i.id, purpose: (answers.purpose ?? 'personal') as Purpose, target: answers.target as Target,
    skill: 'none', priority: answers.priority ?? 'speed', api: 'no',
  }
  return comboFor(i.type, i.id, a.target, preferredStack(recommend(a).stack, a.target))
}

/** ⑪ ⑫ の判定に使うアプリの規模（状態管理を選ぶ前は静的として推定） */
function wizScale(): CaScale | null {
  if (!isComplete(answers)) return null
  const full = { ...answers, priority: answers.priority ?? 'speed', api: backend.api ? 'yes' : 'no' } as Answers
  return guessScale(full, finderState?.complexity === 'dynamic')
}
const isBusiness = () => answers.purpose === 'public' || answers.appType === 'business'

/** ⑤ 言語・⑥ UI と開発環境・③ Apple 端末・⑦ OS ごとの機能 */
let lang: Lang | null = null
let ui: UiId | null = null
let devEnv: string | null = null
let appleDevs: AppleDevice[] = ['iphone']
const osFeat = new Set<string>()
/** OS の機能を選んだことで「入れる」にした共通の機能（外したら戻す） */
const autoWant = new Set<Feature>()

/** ⑤ ⑥ ③ ⑦ の答えを整える（OS を変えて選べなくなったものは外す） */
function validatePlatform(): void {
  const t = answers.target as Target | undefined
  if (lang && (!t || !langsFor(t).includes(lang))) lang = null
  if (ui && (!t || !lang || !uisFor(t, lang).some((u) => u.id === ui))) ui = null
  const u = uiOf(ui ?? undefined)
  if (!u) devEnv = null
  else if (!u.envs.some((x) => x.id === devEnv)) devEnv = u.envs[0].id
  const st = u?.stack
  if (st !== answers.stack) {
    delete answers.pattern
    if (st) answers.stack = st
    else delete answers.stack
  }
  if (t) for (const id of [...osFeat]) if (!featuresFor(t, appleDevs, ui).some((f) => f.id === id)) toggleOsFeat(id, false)
}
/** OS の機能を付け外しし、対応する共通の機能（アプリ案の絞り込み）にも反映 */
function toggleOsFeat(id: string, on: boolean): void {
  if (on) osFeat.add(id)
  else osFeat.delete(id)
  // アイデア集の「OS・ライブラリーの機能」と共通
  profile = { ...profile, platform: [...osFeat] }
  const f = osFeatures.find((x) => x.id === id)?.feat
  if (!f) return
  const still = osFeatures.some((x) => x.feat === f && osFeat.has(x.id))
  if (still && (profile.want[f] ?? 'any') === 'any') {
    profile = { ...profile, want: { ...profile.want, [f]: 'yes' } }
    autoWant.add(f)
  } else if (!still && autoWant.has(f)) {
    profile = { ...profile, want: { ...profile.want, [f]: 'any' } }
    autoWant.delete(f)
  }
}

/** ⑬ テストコード・⑭ アプリテストの選択。⑥ の言語が変わったら初期値に戻す */
const testSel: Record<TestKind, TestSel> = { unit: emptyTestSel(), app: emptyTestSel() }
let testStack: StateStack | null = null
function prepareTests(st: StateStack | undefined): void {
  if (!st) {
    testStack = null
    return
  }
  if (testStack !== st) {
    testStack = st
    for (const k of ['unit', 'app'] as const) {
      // 初期値：標準があれば標準、なければライブラリ
      const hasStd = testTools[k][st].std.length > 0
      const sel = emptyTestSel()
      sel.on.std = hasStd
      sel.on.lib = !hasStd
      testSel[k] = sel
    }
  }
  for (const k of ['unit', 'app'] as const) prepareTestSel(k, st, testSel[k])
}

/** 前の答えが変わって、⑥ ⑩ の選択が成り立たなくなったら外す */
function validateChoices(): void {
  const i = currentIdea()
  const t = answers.target as Target | undefined
  validatePlatform()
  // ⑧ ⑨ は ⑥ の後に聞くので、⑥ で作れない案を選んでいたら外す
  if (answers.idea && answers.stack && t && !stackOk(findIdea(answers.idea)!, t, answers.stack as StateStack)) delete answers.idea
  // ⑦ の機能のどれかが使えないジャンルは ⑧ に出さないので、選んでいたら外す
  if (answers.appType && !genreFits(answers.appType as AppType, [...osFeat])) {
    delete answers.appType
    delete answers.idea
  }
  if (answers.pattern && (!i || !answers.stack || !patternOk(i, answers.stack as StateStack, answers.pattern as Pattern))) delete answers.pattern
  if (answers.stack) answers.skill = skillOfStack[answers.stack as StateStack]
  else delete answers.skill
  prepareTests(answers.stack as StateStack | undefined)
  // ⑮ 状態管理：⑥ の言語が決まったら、その言語の候補とおすすめを用意する
  const st = answers.stack as StateStack | undefined
  if (!st) finderState = null
  else if (!finderState || finderState.stacks[0] !== st) {
    const a = { ...answers, priority: answers.priority ?? 'speed', api: backend.api ? 'yes' : 'no' } as Answers
    finderState = initState([st], guessComplexity(a))
  }
  if (mode === 'beginner') autoFillBeginner()
}

/** はじめてモードに入る前の ① 開発者レベル */
let devBeforeBeginner: Profile['dev'] | null = null
/** 上級者モードに切り替えたら、はじめてモードで固定した ① 開発者レベルを元に戻す */
function leaveBeginner(): void {
  // はじめてモードで隠していたくわしい条件を戻す（はじめてモードで選んだものはそのまま残す）
  if (extraBeforeBeginner) {
    const b = extraBeforeBeginner
    const merged = { ...b.details, goal: [...new Set([...(b.details.goal ?? []), ...(profile.details.goal ?? [])])] }
    profile = { ...profile, details: merged, aiSkills: [...new Set([...b.aiSkills, ...profile.aiSkills])] }
    extraBeforeBeginner = null
    renderProfiles()
    renderIdeas()
  }
  if (devBeforeBeginner === null) return
  profile = { ...profile, dev: devBeforeBeginner }
  devBeforeBeginner = null
  renderProfiles()
  renderIdeas()
}

/** はじめてモード：⑩ 設計・⑪ フォルダ・⑫ 進め方・⑯ 使うもの をおすすめで決め、テストは手動確認にする */
/** はじめてモードで出さないくわしい条件は、モードを戻すまで外しておく */
let extraBeforeBeginner: { details: Profile['details']; aiSkills: Profile['aiSkills'] } | null = null
function autoFillBeginner(): void {
  bkAuto = true
  const easyGoal = (profile.details.goal ?? []).filter((x) => (BEGINNER_GOAL_DETAILS as readonly string[]).includes(x))
  const easyAi = profile.aiSkills.filter((s) => BEGINNER_AI_SKILLS.includes(s))
  const hidden = Object.entries(profile.details).some(([k, v]) => (k === 'goal' ? (v?.length ?? 0) > easyGoal.length : v?.length)) || profile.aiSkills.length > easyAi.length
  if (hidden && !extraBeforeBeginner) {
    extraBeforeBeginner = { details: profile.details, aiSkills: profile.aiSkills }
    profile = { ...profile, details: { goal: easyGoal }, aiSkills: easyAi }
  }
  // ① は聞かず「はじめて」として案を出す（上級者モードに戻したら元の値に戻す）
  if (profile.dev !== 1) {
    devBeforeBeginner = profile.dev
    profile = { ...profile, dev: 1 }
  }
  const i = currentIdea()
  const st = answers.stack as StateStack | undefined
  if (!i || !st) return
  answers.pattern = bestPat(i, st)
  const sc = wizScale()
  if (sc) {
    if (answers.pattern === 'single') delete answers.org
    else answers.org = bestOrg(st, sc)
    answers.process = bestProcess(sc, isBusiness())
  }
  testSel.unit = emptyTestSel()
  testSel.app = emptyTestSel()
}

const card = (attr: string, v: string, on: boolean, title: string, body: string, opts: { rec?: boolean; off?: boolean; badge?: string } = {}) =>
  `<button type="button" ${attr}="${v}" ${opts.off ? 'disabled' : ''} class="relative rounded-xl border p-3 text-left text-sm transition ${
    on ? 'border-amber-300 bg-amber-300/15 ring-1 ring-amber-300' : opts.off ? 'cursor-not-allowed border-white/5 bg-black/20 opacity-60' : 'border-white/10 bg-white/5 hover:bg-white/10'
  }"><p class="flex items-center justify-between gap-2"><span class="font-semibold ${opts.off ? 'text-slate-500' : 'text-white'}">${title}</span>${opts.badge ?? ''}</p>${
    opts.rec ? '<p class="mt-1 inline-block rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">⭐ おすすめ</p>' : ''
  }<p class="mt-1 text-xs text-slate-400">${body}</p></button>`
const supColor = (v: string) => (v === '◎' ? 'text-emerald-300' : v === '○' ? 'text-sky-300' : v === '△' ? 'text-amber-300' : 'text-rose-300')

/** ⑦ で入れる機能を、このアプリでどう使うか（⑨・アイデア集・結果で共通） */
function featPlanHtml(type: AppType, ids: string[], uiId: UiId | undefined, opts: { compact?: boolean } = {}): string {
  const { used } = featPlan(type, ids)
  if (!used.length) return ''
  const u = uiOf(uiId)
  return `<div class="${opts.compact ? 'mt-2 rounded-lg px-2.5 py-2 text-[11px]' : 'mt-3 rounded-xl p-3 text-sm'} border border-emerald-400/30 bg-emerald-400/10 text-emerald-100">
    <p class="font-semibold text-emerald-200">⭐ ⑦ で入れる機能と、このアプリでの使い方</p>
    ${used.length ? `<ul class="mt-1 space-y-0.5">${used.map(({ f, use }) => `<li>${f.icon} <b>${shortName(f)}</b>${u ? ` <span title="${u.name} での対応">${supportOf(f, u.id)}</span>` : ''}：${use}</li>`).join('')}</ul>` : ''}
  </div>`
}
/** 機能入りの案の名前（例：お絵かきアプリ ＋ ARKit・Apple Pencil） */
const withFeats = (type: AppType, ids: string[]) => {
  const { used } = featPlan(type, ids)
  return used.length ? ` ＋ ${used.map(({ f }) => shortName(f)).join('・')}` : ''
}

/** 結果・まとめ用：⑤ 言語・⑥ UI と開発環境・③ Apple 端末・⑦ 入れたい機能 */
function platformRows(): [string, string][] {
  const u = uiOf(ui ?? undefined)
  const env = u?.envs.find((x) => x.id === devEnv)
  const feats = osFeatures.filter((f) => osFeat.has(f.id))
  const common = featureOrder.filter((f) => profile.want[f] === 'yes').map((f) => featureInfo[f].label)
  return [
    ['言語（⑤）', lang ? langInfo[lang].label : '—'],
    ['UI・開発環境（⑥）', u ? `${u.name}${env ? ` ／ ${env.name}` : ''}` : '—'],
    ...(answers.target !== 'android' ? ([['Apple 端末（③）', `${appleDevs.map((d) => appleDeviceInfo[d]).join('・')}${appleDevs.includes('mac') && u ? `（Mac：${u.mac.lv} ${u.mac.how}）` : ''}`]] as [string, string][]) : []),
    ['入れたい機能（⑦）', [...common, ...feats.map((f) => `${f.name}${u ? ` ${supportOf(f, u.id)}` : ''}`)].join('・') || 'なし'],
    ...(answers.appType && feats.length
      ? ([['入れる機能の使い方', featPlan(answers.appType as AppType, [...osFeat]).used.map(({ f, use }) => `${shortName(f)}：${use}`).join(' ／ ')]] as [string, string][])
      : []),
  ]
}

/** ③ Apple 端末・⑤ 言語・⑥ UI と開発環境・⑦ 機能・⑧ ジャンルの目印 */
function renderPlatform(): void {
  const t = answers.target as Target | undefined
  const rec = t ? recommendUi(t, answers.priority) : undefined
  const recUi = uiOf(rec)
  // ③ Apple のどの端末向けか
  document.querySelector('#apple-devices')!.innerHTML =
    t && t !== 'android'
      ? `<p class="mb-2 text-sm font-semibold text-slate-300">Apple のどの端末向け？ <span class="font-normal text-slate-500">（複数可。Mac も選べます）</span></p>
      <div class="flex flex-wrap gap-2">${(Object.keys(appleDeviceInfo) as AppleDevice[])
        .map((d) => {
          const on = appleDevs.includes(d)
          return `<button type="button" data-apple-dev="${d}" class="flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${on ? 'border-sky-400 bg-sky-500/20 font-semibold text-white' : 'border-white/15 hover:bg-white/10'}"><span class="inline-flex h-4 w-4 items-center justify-center rounded border ${on ? 'border-sky-300 bg-sky-300 text-slate-900' : 'border-white/40'} text-[10px]">${on ? '✓' : ''}</span>${appleDeviceInfo[d]}</button>`
        })
        .join('')}</div>
      <p class="mt-2 text-xs text-slate-500">${appleDevs.includes('mac') ? 'Mac も出すなら、⑥ で Mac に対応した UI（SwiftUI・Flutter・Unity など）を選びます。選び終えたら「次へ」で進みます。' : 'iPad・Mac にも出すと、⑥ の UI と ⑦ の機能（Apple Pencil・メニューバーなど）の候補が変わります。選び終えたら「次へ」で進みます。'}</p>`
      : ''
  // ⑤ 言語
  document.querySelector('#lang-note')!.textContent = t
    ? `${mode === 'beginner' ? '迷ったら ⭐ おすすめを選べば大丈夫です。' : ''}${osName[t]}向けに作れる言語だけを出しています。${t === 'both' ? 'Swift と Java は片方の OS 専用なので出していません（Kotlin は Kotlin Multiplatform として両 OS に使えます）。' : ''}⭐ は ③ OS${t === 'both' ? '・④ 重視すること' : ''} からのおすすめです。`
    : '③ 対象 OS を先に選んでください。'
  document.querySelector('#lang-options')!.innerHTML = t
    ? `<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">${langsFor(t)
        .map((l) => card('data-lang', l, l === lang, langInfo[l].label, `${langInfo[l].desc}<br><span class="text-slate-500">UI：${uisFor(t, l).map((u) => u.name).join(' / ')}</span>`, { rec: recUi?.langs[0] === l }))
        .join('')}</div>`
    : ''
  // ⑥ UI と開発環境
  const mac = t !== 'android' && appleDevs.includes('mac')
  document.querySelector('#stack-note')!.textContent =
    t && lang ? `${mode === 'beginner' ? '迷ったら ⭐ おすすめを選べば大丈夫です。開発環境も ⭐ のほうが、あとで困りにくいです。' : ''}${langInfo[lang].label} で${osName[t]}向けに使える UI です。${mac ? '「Mac」は Mac 向けに出せるかの目安です。' : ''}` : '⑤ 言語を先に選んでください。'
  document.querySelector('#stack-options')!.innerHTML =
    t && lang
      ? `<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${uisFor(t, lang)
          .map((u) =>
            card('data-ui', u.id, u.id === ui, u.name, `${u.desc}${mac ? `<br><span class="${supColor(u.mac.lv)}">Mac：${u.mac.lv}</span> <span class="text-slate-500">${u.mac.how}</span>` : ''}`, { rec: u.id === rec }),
          )
          .join('')}</div>`
      : ''
  const u = uiOf(ui ?? undefined)
  document.querySelector('#env-options')!.innerHTML =
    u && u.envs.length > 1
      ? `<p class="mb-2 text-sm font-semibold text-slate-300">開発環境 <span class="font-normal text-slate-500">（普通の開発か、手軽な試作環境か）</span></p><div class="grid gap-2 sm:grid-cols-2">${u.envs
          .map((e, k) => card('data-devenv', e.id, e.id === devEnv, e.name, e.desc, { rec: k === 0 }))
          .join('')}</div><p class="mt-2 text-xs text-slate-500">選び終えたら「次へ」で進みます。</p>`
      : u
        ? `<p class="text-xs text-slate-500">開発環境：${u.envs[0].name}（${u.envs[0].desc}）</p>`
        : ''
  // ⑦ OS ごとの機能と、⑥ で選んだ UI ならではの機能
  const feats = t ? featuresFor(t, appleDevs, ui) : []
  const featCard = (f: OsFeature) => {
    const sup = u ? supportOf(f, u.id) : null
    return card('data-osf', f.id, osFeat.has(f.id), `${f.icon} ${f.name}`, `${f.desc}${f.feat ? `<br><span class="text-slate-500">→ 共通の機能「${featureInfo[f.feat].label}」として案を絞ります</span>` : ''}`, {
      off: sup === '✕',
      badge: sup ? `<span class="shrink-0 text-xs font-semibold ${supColor(sup)}" title="${u!.name} での対応">${sup}</span>` : '',
    })
  }
  const grid = (list: OsFeature[]) => `<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${list.map(featCard).join('')}</div>`
  const group = (os: 'ios' | 'android') => {
    // はじめてモードは分かりやすい機能だけ（選んでいたものは残す）
    const list = feats.filter((f) => f.os === os && (mode === 'expert' || BEGINNER_FEATS.includes(f.id) || osFeat.has(f.id)))
    if (!list.length) return ''
    // ◎ ○ の機能だけを並べ、△（ネイティブのコードを書けば使える）は折りたたむ
    const easy = list.filter((f) => !u || supportOf(f, u.id) !== '△')
    const hard = list.filter((f) => u && supportOf(f, u.id) === '△')
    const native = os === 'ios' ? 'Swift' : 'Kotlin'
    return `<div><p class="mb-2 text-sm font-semibold text-slate-300">${os === 'ios' ? ` Apple（${appleDevs.map((d) => appleDeviceInfo[d]).join('・')}）の機能` : '🤖 Android の機能'}${u ? `<span class="ml-2 text-xs font-normal text-slate-500">${u.name} で ◎ ○ のものだけ</span>` : ''}</p>${grid(easy)}${
      hard.length && mode === 'expert'
        ? `<details class="mt-2" ${hard.some((f) => osFeat.has(f.id)) ? 'open' : ''}><summary class="cursor-pointer text-xs text-slate-500">△ ${u!.name} では ${native} のコードを別に書けば使える機能（${hard.length}）</summary><div class="mt-2">${grid(hard)}</div></details>`
        : ''
    }</div>`
  }
  const fwList = feats.filter((f) => f.os === 'fw')
  const fwGroup = fwList.length
    ? `<div class="rounded-xl border border-violet-300/40 bg-violet-400/10 p-3"><p class="mb-2 text-sm font-semibold text-violet-200">🧩 ${u!.name} ならではの機能 <span class="text-xs font-normal text-violet-200/70">（OS ではなく、ライブラリー・エンジンの機能）</span></p>${grid(fwList)}</div>`
    : t && !u
      ? '<p class="text-xs text-slate-500">⑥ で UI を選ぶと、React Native・Flutter・Unity・Godot などならではの機能もここに出ます。</p>'
      : ''
  document.querySelector('#osfeat-options')!.innerHTML = t
    ? `<div class="space-y-5">${group('ios')}${group('android')}${fwGroup}</div>${mode === 'beginner' ? '<p class="mt-3 text-xs text-slate-500">ゲーム向けの描画・Siri・NFC などの機能は、上級者モードで選べます。</p>' : ''}`
    : ''
  // ⑧ ジャンル：⑦ の機能に合うものに ⭐、⑥ で作れる案がないものは押せない
  // ⑦ で選んだ機能のどれかに使いどころがないジャンルは出さない
  const ids = [...osFeat]
  let blocked = 0
  const hiddenG: string[] = []
  for (const at of appTypes) {
    const n = ideaPool(at.id).length
    const b = document.querySelector<HTMLElement>(`[data-genre-badge="${at.id}"]`)
    const btn = b?.closest<HTMLButtonElement>('button')
    if (!b || !btn) continue
    const fits = genreFits(at.id, ids)
    btn.hidden = !fits
    if (!fits) hiddenG.push(`${at.label}（${misfits(at.id, ids).map(shortName).join('・')}）`)
    btn.disabled = n === 0
    btn.classList.toggle('opacity-40', n === 0)
    if (fits && n === 0) blocked++
    b.innerHTML = `${ids.length ? '<span class="ml-1 text-[10px] text-emerald-300">⭐ ⑦ の機能を使える</span>' : ''}<span class="ml-1 text-[10px] opacity-60">${n} 案</span>`
  }
  const shownG = appTypes.length - hiddenG.length
  document.querySelector('#genre-note')!.innerHTML = [
    u ? `「${u.name}」で作れる案の数を表示しています。${blocked ? `${blocked} ジャンルは ${u.name} では作りにくいので選べません。` : ''}` : '',
    ids.length && hiddenG.length
      ? `<span class="mt-1 block">⑦ で選んだ機能をすべて使えるジャンルだけを出しています。出していないジャンル（使えない機能）：${hiddenG.join('、')}</span>`
      : '',
    ids.length && !shownG
      ? '<span class="mt-2 block rounded-lg border border-rose-300/40 bg-rose-300/10 p-2 font-semibold text-rose-200">⑦ の機能をすべて使えるジャンルがありません。⑦ に戻って機能を減らしてください。</span>'
      : '',
  ].join('')
}

function renderBuildOptions(): void {
  const i = currentIdea()
  renderPlatform()
  const st = answers.stack as StateStack | undefined
  document.querySelector('#pattern-note')!.textContent =
    i && st ? `${stackLabel[st]} × 「${i.name}」（${i.scale}）で判定しています。⭐ がこの組み合わせのおすすめです。` : '⑥ で言語・フレームワークを先に選んでください。'
  document.querySelector('#pattern-options')!.innerHTML = i && st ? stepPatternHtml(i, st, answers.pattern as Pattern | undefined) : ''
  const sc = wizScale()
  document.querySelector('#org-note')!.textContent =
    st && sc ? `${stackLabel[st]}・「${scaleInfo[sc].label}」と推定して判定しています。⭐ がおすすめ、◎○△ は規模とフレームワークとの相性です。` : '⑥ と ⑩ を先に選んでください。'
  document.querySelector('#org-options')!.innerHTML = st && sc ? stepOrgHtml(st, sc, answers.org as Org | undefined) : ''
  // 選んだ分け方（未選択なら ⭐ おすすめ）のツリー
  const treeOrg = (answers.org as Org | undefined) ?? (st && sc ? bestOrg(st, sc) : undefined)
  document.querySelector('#org-tree')!.innerHTML =
    st && sc && treeOrg && answers.pattern
      ? `<p class="mb-2 text-sm font-semibold text-slate-300">🌳 ${answers.org ? '選んだ' : '⭐ おすすめの'}「${orgName(treeOrg)}」で作るとこうなります <span class="font-normal text-slate-500">（${patterns.find((p) => p.id === answers.pattern)!.name}・機能名はアプリ案に合わせた例。テストファイルは ⑫ で決めます）</span></p>${orgTreeHtml(
          st, answers.pattern as Pattern, treeOrg, (answers.process as Process | undefined) ?? 'proto', sc, featureName({ ...answers, priority: answers.priority ?? 'speed', api: 'no' } as Answers),
        )}${answers.org ? '<p class="mt-2 text-xs text-slate-500">ほかの分け方を押すとツリーが切り替わります。決まったら「次へ」で進みます。</p>' : ''}`
      : ''
  for (const k of ['unit', 'app'] as const) {
    document.querySelector(`#test-${k}`)!.innerHTML = st ? testStepHtml(k, st, stackLabel[st], testSel[k]) : '⑥ を先に選んでください。'
  }
  document.querySelector('#process-note')!.textContent = sc ? `「${scaleInfo[sc].label}」${isBusiness() ? '・仕事／公開向け' : ''}と推定して判定しています。選んだ進め方で、結果のファイル構成にテストファイルが付きます。` : '⑥ を先に選んでください。'
  document.querySelector('#process-options')!.innerHTML = sc ? stepProcessHtml(sc, isBusiness(), answers.process as Process | undefined) : ''
  document.querySelector('#state-note')!.textContent =
    finderState && st
      ? `${stackLabel[st]} の状態管理です。回答から「${finderState.complexity === 'static' ? '静的' : '動的'}なアプリ」と推定し、おすすめを選んであります。静的／動的を切り替えるとおすすめが変わります。`
      : '⑥ で言語・フレームワークを先に選んでください。'
  document.querySelector('#state-step')!.innerHTML = finderState ? stateHtml(finderState) : ''
  // 下の「言語・フレームワーク別の状態管理」にも、選んだものを反映
  if (JSON.stringify(finderState) !== JSON.stringify(stateRefChosen)) {
    stateRefChosen = finderState ? { ...finderState, selected: { ...finderState.selected } } : null
    renderStateStandalone()
  }
}
/** 今表示している質問（1〜8）。すべて答え終えたら finished */
let curStep = mode === 'beginner' ? BEGINNER_STEPS[0] : 1
let finished = false

/** 今の答えで聞く質問（⑨ はジャンルを選んでから、⑥ は両 OS のときだけ） */
function visibleSteps(ignoreMode = false): number[] {
  return expertSteps().filter((n) => ignoreMode || mode === 'expert' || BEGINNER_STEPS.includes(n))
}
/** はじめてモードで、聞かずにおすすめで決めたステップか */
const autoStep = (n: number) => mode === 'beginner' && !BEGINNER_STEPS.includes(n) && expertSteps().includes(n)
function expertSteps(): number[] {
  // ⑰〜⑲ は ⑯ で開発・本番のどちらかにチェックがあるときだけ聞く
  return ALL_STEPS.filter((n) => (n === 6 ? needs(answers).priority || !answers.target : n === 11 ? backend.local : n === 12 ? backend.cloud : n === 13 ? backend.api : n === 14 ? answers.pattern !== 'single' : true))
}
/** その質問に答えたか（任意の質問は常に true） */
function stepDone(n: number): boolean {
  switch (n) {
    case 2: return Boolean(answers.appType)
    case 4: return profile.goals.length > 0
    case 5: return Boolean(answers.target)
    case 6: return Boolean(answers.priority) || !needs(answers).priority
    case 7: return Boolean(ui)
    case 18: return Boolean(lang)
    case 19: return true
    case 8: return Boolean(answers.pattern)
    case 14: return Boolean(answers.org) || answers.pattern === 'single'
    case 15: return Boolean(answers.process)
    case 9: return Boolean(finderState)
    default: return true
  }
}
const firstUnanswered = () => visibleSteps().find((n) => !stepDone(n))

function stepValue(n: number): string {
  switch (n) {
    // ② 目的と ⑦ 機能は別のステップで聞くので、① の値には入れない
    case 1: return isActive({ ...profile, goals: [], want: {}, platform: [], details: { ...profile.details, goal: [] }, aiSkills: mode === 'beginner' ? [] : profile.aiSkills }) ? '設定あり' : '指定なし'
    case 2: return answers.appType ? appTypes.find((t) => t.id === answers.appType)!.label : ''
    case 3: return answers.idea ? findIdea(answers.idea)!.name : answers.appType ? 'おまかせ' : ''
    case 4: {
      const more = (profile.details.goal?.length ?? 0) + (mode === 'beginner' ? profile.aiSkills.length : 0)
      return [goalsLabel(profile), more ? `くわしく ${more}` : ''].filter(Boolean).join('＋')
    }
    case 5: return answers.target ? `${osName[answers.target as Target]}${answers.target !== 'android' ? `（${appleDevs.map((d) => appleDeviceInfo[d]).join('・')}）` : ''}` : ''
    case 6: return answers.priority ? priorityLabel[answers.priority] : ''
    case 7: {
      const u = uiOf(ui ?? undefined)
      const env = u?.envs.find((x) => x.id === devEnv)
      return u ? `${u.name}${env && u.envs.length > 1 ? `（${env.name.replace(/（.*）/, '')}）` : ''}` : ''
    }
    case 18: return lang ? langInfo[lang].label : ''
    case 19: {
      const common = featureOrder.filter((f) => profile.want[f] === 'yes').map((f) => featureInfo[f].label)
      const os = osFeatures.filter((f) => osFeat.has(f.id)).map((f) => f.name.replace(/（.*）/, ''))
      const all = [...common, ...os.filter((x) => !common.includes(x))]
      return all.length ? all.slice(0, 3).join('・') + (all.length > 3 ? ` ほか ${all.length - 3}` : '') : 'なし'
    }
    case 8: return answers.pattern ? patterns.find((p) => p.id === answers.pattern)!.name : ''
    case 14: return answers.org ? orgName(answers.org as Org) : ''
    case 15: return answers.process ? processName(answers.process as Process) : ''
    case 16:
    case 17: {
      const st = answers.stack as StateStack | undefined
      const k: TestKind = n === 16 ? 'unit' : 'app'
      return st ? testText(k, st, testSel[k]) : ''
    }
    case 9: return finderState ? stateSummary(finderState) : ''
    case 10:
      return ENVS.map((e) => `${envLabel[e]}：${[bkEnv[e].local && '端末内', bkEnv[e].cloud && 'クラウド', bkEnv[e].api && 'API'].filter(Boolean).join('・') || 'なし'}`).join(' / ')
    case 11:
    case 12:
    case 13: {
      const k = (['local', 'cloud', 'api'] as const)[n - 11]
      return ENVS.map((e) => `${envLabel[e]}：${pickName(e, k)}`).join(' / ')
    }
  }
  return ''
}

/** 次の質問へ。最後まで来たら結果を出す */
function goNext(from = curStep): void {
  const vis = visibleSteps()
  const next = vis.find((n) => ord(n) > ord(from) && (!finished || !stepDone(n)))
  if (next && !(finished && stepDone(next))) {
    curStep = next
  } else {
    const gap = firstUnanswered()
    if (gap) {
      curStep = gap
    } else {
      finished = true
      curStep = 0
    }
  }
}

function renderSteps(): void {
  const vis = visibleSteps()
  const gap = firstUnanswered()
  document.querySelectorAll<HTMLElement>('#step-body [data-step]').forEach((el) => {
    el.hidden = Number(el.dataset.step) !== curStep
  })
  ;(document.querySelector('#step-body') as HTMLElement).hidden = curStep === 0

  const navSteps = mode === 'beginner' ? ALL_STEPS.filter((n) => vis.includes(n)) : ALL_STEPS
  document.querySelector('#step-nav')!.innerHTML = navSteps
    .map((n) => {
      const shown = vis.includes(n)
      const cur = n === curStep
      const done = shown && stepDone(n) && (ord(n) < ord(curStep) || finished || curStep === 0) && !(n === 3 && !answers.appType)
      // 先の質問へは、それより前の必須の質問に答えてから
      const reachable = shown && (finished || !gap || ord(n) <= ord(gap) || ord(n) <= ord(curStep))
      const auto = autoStep(n)
      const value = done ? stepValue(n) : auto && stepDone(n) ? stepValue(n) : ''
      return `<li><button type="button" data-step-go="${n}" ${reachable ? '' : 'disabled'} ${cur ? 'aria-current="step"' : ''}
        class="flex h-full w-full flex-col rounded-lg border px-2 py-1.5 text-left transition ${
          cur ? 'border-amber-300 bg-amber-300/10' : done ? 'border-white/15 hover:bg-white/10' : 'border-white/10'
        } ${shown ? '' : auto ? 'opacity-60' : 'opacity-30'} ${reachable ? '' : 'cursor-not-allowed'}">
        <span class="text-[11px] ${cur ? 'font-semibold text-amber-100' : done ? 'text-slate-300' : 'text-slate-500'}">${stepNo[n]} ${stepLabels[n]}</span>
        <span class="mt-0.5 line-clamp-2 text-xs ${done ? 'font-semibold text-white' : 'text-slate-500'}">${auto ? `<span class="text-emerald-300">おまかせ</span>${value ? `：${value}` : ''}` : !shown ? '不要' : value || (cur ? '回答中' : '—')}</span>
      </button></li>`
    })
    .join('') +
    (mode === 'beginner'
      ? `<li class="col-span-2"><div class="flex h-full flex-col rounded-lg border border-dashed border-emerald-400/40 bg-emerald-400/5 px-2 py-1.5">
        <span class="text-[11px] text-emerald-300">⑩〜⑲ 設計・テスト・データ</span>
        <span class="mt-0.5 text-xs text-slate-400">おまかせ（おすすめで決めます。結果の「くわしい構成」で確認できます）</span></div></li>`
      : '')

  document.querySelector('#mode-switch')!.innerHTML = modeSwitchHtml()
  document.querySelector('#finder-intro')!.textContent = mode === 'beginner' ? INTRO_BEGINNER : INTRO_EXPERT
  document.querySelector('#feat-note')!.textContent = mode === 'beginner' ? FEAT_NOTE_BEGINNER : FEAT_NOTE_EXPERT
  const ctl = document.querySelector('#step-ctl')!
  if (curStep === 0) {
    ctl.innerHTML = ''
    return
  }
  const prev = [...vis].reverse().find((n) => ord(n) < ord(curStep))
  const isLast = !vis.some((n) => ord(n) > ord(curStep))
  const canNext = stepDone(curStep)
  const optional = curStep === 1 || curStep === 3 || curStep === 19 || (curStep >= 10 && curStep <= 13) || curStep === 16 || curStep === 17
  ctl.innerHTML = `
    ${prev ? `<button type="button" data-step-prev class="rounded-full border border-white/15 px-4 py-2 text-sm hover:bg-white/10">← 戻る</button>` : ''}
    <span class="text-xs text-slate-500">${vis.indexOf(curStep) + 1} / ${vis.length}${optional ? '・この質問は任意です' : canNext ? '' : '・選ぶと次へ進みます'}</span>
    ${
      finished && !firstUnanswered()
        ? `<button type="button" data-step-finish class="ml-auto rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400">結果に戻る</button>`
        : `<button type="button" data-step-next ${canNext ? '' : 'disabled'} class="ml-auto rounded-full px-5 py-2 text-sm font-semibold transition ${
            canNext ? 'bg-amber-300 text-slate-900 hover:bg-amber-400' : 'cursor-not-allowed bg-white/10 text-slate-500'
          }">${isLast ? '結果を見る →' : curStep === 3 && !answers.idea ? 'おまかせで次へ →' : '次へ →'}</button>`
    }`
}

function modeSwitchHtml(): string {
  const btn = (m: Mode, icon: string, title: string, desc: string) => {
    const on = mode === m
    return `<button type="button" data-mode="${m}" aria-pressed="${on}" class="flex-1 rounded-xl border p-3 text-left transition ${
      on ? 'border-amber-300 bg-amber-300/15 ring-1 ring-amber-300' : 'border-white/10 bg-white/5 hover:bg-white/10'
    }"><p class="font-semibold text-white">${icon} ${title}${on ? '<span class="ml-2 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] text-slate-900">選択中</span>' : ''}</p><p class="mt-0.5 text-xs text-slate-400">${desc}</p></button>`
  }
  return `<div class="flex flex-col gap-2 sm:flex-row">
    ${btn('beginner', '🌱', 'はじめてモード', `アプリ作りが初めての人向け。②〜⑨ の 8 問くらいに答えるだけで、① の条件は「はじめて」、⑩〜⑲（設計・テスト・データの置き場所）はおすすめで決めます。結果に「今日 1 画面動かす」までの手順を出します。`)}
    ${btn('expert', '🛠️', '上級者モード', '①〜⑲ をすべて自分で選びます。結果に、プロジェクトの土台（Lint・CI・開発と本番の切り替え・配布）を作る手順を出します。')}
  </div>`
}

/** 質問を切り替えたら、その質問が見える位置へ */
function showStep(): void {
  renderFinder()
  const target = curStep === 0 ? resultEl : document.querySelector<HTMLElement>('#step-nav')!
  if (target.getBoundingClientRect().top < 56 || curStep === 0) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** 選んだら少し待って次の質問へ（選んだことが見えるように） */
let advanceTimer = 0
function advanceAfterPick(step: number): void {
  window.clearTimeout(advanceTimer)
  if (finished) {
    // 答え終えた後の変更：答えが足りなくなった質問があればそこへ、なければ結果へ
    const gap = firstUnanswered()
    advanceTimer = window.setTimeout(() => {
      if (gap) {
        finished = false
        curStep = gap
      } else curStep = 0
      showStep()
    }, 250)
    return
  }
  if (step !== curStep) return
  advanceTimer = window.setTimeout(() => {
    goNext(step)
    showStep()
  }, 250)
}

/** ステップの答えを参考セクション（アイデア集・種類別）に反映する */
// ---------- 種類 × 目的 の早見表（ステップと同じ判定） ----------
const goalCols = Object.keys(goalInfo) as Exclude<Goal, 'any'>[]
function matrixCell(t: AppType, g: Exclude<Goal, 'any'>): string {
  const i = ideasOf(t)[0]
  if (!i) return '<p class="text-xs text-slate-500">—</p>'
  const purpose: Purpose = g === 'public' || g === 'money' ? 'public' : 'personal'
  const a: Answers = { appType: t, idea: i.id, purpose, target: 'both', skill: 'none', priority: 'speed', api: 'no' }
  const c = comboFor(i.type, i.id, 'both', preferredStack(recommend(a).stack, 'both'))
  let pat = patterns.find((p) => p.id === c.pattern)!.name
  // 就活・ポートフォリオは設計を見せたいので、1 ファイル・MV なら MVVM を勧める
  if (g === 'portfolio' && (c.pattern === 'single' || c.pattern === 'mv') && patternOk(i, c.stack, 'mvvm')) pat = 'MVVM（設計を見せる）'
  const bk = backendRec(i)
  const data = [bk.local && '端末内 DB', bk.cloud && 'クラウド', bk.api && '独自 API'].filter(Boolean).join('＋') || 'なし'
  const extra: Record<typeof g, string> = {
    hobby: '自分の端末で動けば OK。小さく始める',
    portfolio: 'ログイン・API・テスト・README があると評価されやすい',
    public: 'ストア審査・プライバシーポリシー・クラッシュ収集',
    money: '課金（StoreKit / Play Billing）か広告（AdMob）',
  }
  return `<p class="font-semibold text-white">${stackLabel[c.stack]}</p><p class="mt-0.5 text-xs text-slate-300">⑩ ${pat}</p><p class="text-xs text-slate-300">⑯ ${data}</p><p class="mt-1 text-[11px] text-slate-500">${extra[g]}</p>`
}
function renderMatrix(): void {
  const el = document.querySelector('#matrix')
  if (!el) return
  const rowOn = (t: AppType) => answers.appType === t
  const colOn = (g: Exclude<Goal, 'any'>) => profile.goals.includes(g)
  const chosen = answers.appType || profile.goals.length
  el.innerHTML = `${
    chosen
      ? `<p class="mb-3 text-xs text-emerald-200">🟩 ステップで選んだ ${[answers.appType && `⑧ ${appTypes.find((x) => x.id === answers.appType)!.label}`, profile.goals.length && `② ${goalsLabel(profile)}`].filter(Boolean).join(' × ')} に印を付けています。</p>`
      : ''
  }<div class="overflow-x-auto rounded-2xl border border-white/10">
    <table class="w-full min-w-[900px] text-left text-sm">
      <thead class="bg-white/5 text-slate-400"><tr>
        <th class="px-4 py-3 font-medium">⑧ ジャンル</th>
        ${goalCols.map((g) => `<th class="px-4 py-3 font-medium ${colOn(g) ? 'bg-emerald-400/15 text-emerald-200' : ''}">② ${goalInfo[g].label}${colOn(g) ? ' ✓' : ''}</th>`).join('')}
      </tr></thead>
      <tbody class="divide-y divide-white/10">${appTypes
        .map(
          (t) => `<tr class="${rowOn(t.id) ? 'bg-emerald-400/5' : ''}">
          <td class="px-4 py-4 align-top"><p class="font-semibold text-white">${t.icon} ${t.label}${rowOn(t.id) ? ' <span class="rounded-full bg-emerald-400 px-1.5 text-[10px] text-slate-900">選択中</span>' : ''}</p><p class="mt-1 text-xs text-slate-500">${t.examples}</p></td>
          ${goalCols.map((g) => `<td class="px-4 py-4 align-top ${rowOn(t.id) && colOn(g) ? 'bg-emerald-400/15 ring-2 ring-inset ring-emerald-400' : colOn(g) ? 'bg-emerald-400/5' : ''}">${matrixCell(t.id, g)}</td>`).join('')}
        </tr>`,
        )
        .join('')}</tbody>
    </table>
  </div>`
}

// ---------- デュアルプラットフォーム比較（⑥ の選択肢に合わせる） ----------
function renderDual(): void {
  const el = document.querySelector('#dual-compare')
  if (!el) return
  const chosen = answers.stack
  const inStep = frameworks.filter((f) => f.step)
  const other = frameworks.filter((f) => !f.step)
  const row = (f: Framework) => {
    const on = f.step && f.step === chosen
    return `<tr class="${on ? 'bg-emerald-400/10' : 'hover:bg-white/5'}">
      <td class="px-4 py-3"><p class="font-semibold text-white">${f.name}${on ? ' <span class="rounded-full bg-emerald-400 px-1.5 text-[10px] text-slate-900">⑥ で選択中</span>' : ''}</p><p class="text-xs text-slate-400">${f.language}</p></td>
      <td class="px-4 py-3 text-slate-300">${f.rendering}</td>
      ${Object.values(f.ratings).map((r) => `<td class="px-3 py-3 text-center text-xs">${dots(r)}</td>`).join('')}
    </tr>`
  }
  const max = Math.max(...dualShare.map((d) => d.pct))
  el.innerHTML = `
    <p class="mt-2 text-sm text-slate-400">「ステップで決める」⑥ で選べる両 OS 向けのもの（Flutter・React Native・Kotlin Multiplatform・Unity・Godot）を比べています。Web 系（Ionic / Capacitor）と .NET MAUI はこのページでは扱わないので、参考として下に分けました。●の数は 5 段階の目安です。</p>
    <div class="mt-6 overflow-x-auto rounded-2xl border border-white/10">
      <table class="w-full min-w-[760px] text-left text-sm">
        <thead class="bg-white/5 text-slate-400"><tr>
          <th class="px-4 py-3 font-medium">フレームワーク</th>
          <th class="px-4 py-3 font-medium">描画の仕組み</th>
          ${Object.values(ratingLabel).map((l) => `<th class="px-3 py-3 text-center font-medium">${l}</th>`).join('')}
        </tr></thead>
        <tbody class="divide-y divide-white/10">
          ${inStep.map(row).join('')}
          <tr><td colspan="${2 + Object.keys(ratingLabel).length}" class="bg-black/20 px-4 py-2 text-xs text-slate-500">参考：ステップの選択肢にないもの</td></tr>
          ${other.map(row).join('')}
        </tbody>
      </table>
    </div>
    <div class="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">${inStep
      .map(
        (f) => `<div class="relative overflow-hidden rounded-2xl border ${f.step === chosen ? 'border-emerald-400 ring-1 ring-emerald-400' : 'border-white/10'} bg-white/5 p-5">
        <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${f.accent}"></div>
        <p class="font-bold text-white">${f.name} <span class="text-xs font-normal text-slate-400">(${f.language} / ${f.by})</span>${f.step === chosen ? ' <span class="rounded-full bg-emerald-400 px-1.5 text-[10px] text-slate-900">⑥ で選択中</span>' : ''}</p>
        <dl class="mt-3 space-y-2 text-sm">
          <div><dt class="text-xs text-slate-500">共有できる範囲</dt><dd class="text-slate-200">${f.sharing}</dd></div>
          <div><dt class="text-xs text-slate-500">向いているケース</dt><dd class="text-slate-200">${f.bestFor}</dd></div>
          <div><dt class="text-xs text-slate-500">採用例</dt><dd class="text-slate-200">${f.adopters}</dd></div>
        </dl>
      </div>`,
      )
      .join('')}</div>
    <div class="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
      <p class="font-semibold text-white">勢力図（開発者の利用率）</p>
      <p class="mt-1 text-xs text-slate-400">Stack Overflow 開発者調査 2024・全回答者のうち「使った」と答えた割合。Flutter・React Native などは「その他のフレームワーク」、Unity・Godot は「その他のツール」の集計です。Kotlin Multiplatform はこの調査の項目にありません。</p>
      <div class="mt-4 space-y-2">${dualShare
        .map((d) => {
          const on = d.step && d.step === chosen
          return `<div class="grid grid-cols-[9rem_1fr_3rem] items-center gap-3 text-sm">
            <span class="truncate ${d.step ? 'text-white' : 'text-slate-500'}">${d.name}</span>
            <div class="h-4 rounded-full bg-white/5"><div class="h-4 rounded-full ${on ? 'bg-emerald-400' : d.step ? 'bg-sky-400' : 'bg-slate-500'}" style="width:${(d.pct / max) * 100}%"></div></div>
            <span class="text-right tabular-nums text-slate-300">${d.pct}%</span>
          </div>`
        })
        .join('')}</div>
      <p class="mt-3 flex flex-wrap gap-4 text-xs text-slate-400"><span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-sky-400"></span>⑥ で選べるもの</span><span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-emerald-400"></span>⑥ で選択中</span><span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-slate-500"></span>ステップでは扱わないもの</span></p>
      <p class="mt-3 text-sm text-sky-100">Flutter と React Native の 2 強で、ゲームなら Unity、個人の 2D ゲームでは Godot が伸びています。そこに「UI はネイティブのまま共有したい」需要で Kotlin Multiplatform が追い上げている、という構図です。</p>
    </div>`
}

function syncReference(): void {
  renderMatrix()
  renderDual()
  const next: StepLink = {
    appType: answers.appType as AppType | undefined, idea: answers.idea, purpose: answers.purpose as Purpose | undefined,
    target: answers.target as Target | undefined, stack: answers.stack as StateStack | undefined, priority: answers.priority,
    lang: lang ?? undefined, ui: ui ?? undefined, env: devEnv ?? undefined, devices: [...appleDevs], feats: [...osFeat],
  }
  if (JSON.stringify(next) === JSON.stringify(step)) return
  // ジャンルが変わったら、アイデア集と種類別のタブもそのジャンルへ
  if (next.appType && next.appType !== step.appType) {
    if (linkSteps) ideaTab = next.appType
    activeType = next.appType
  }
  if (next.purpose) activePurpose = next.purpose
  step = next
  renderIdeas()
  renderTypeDetail()
  document.querySelector('#type-link')!.textContent = step.appType
    ? `「ステップで決める」の答え（${appTypes.find((t) => t.id === step.appType)!.label}${step.purpose ? `・${step.purpose === 'personal' ? '個人用' : '公開'}` : ''}）に合わせて開いています。`
    : ''
}

/** 結果で決まった言語に、参考セクション（設計・状態管理・基礎）のタブも合わせる */
let syncedStack: StateStack | null = null
function syncReferenceStack(st: StateStack): void {
  if (st === syncedStack) return
  syncedStack = st
  if (!stateTabs.includes(st)) return
  basicsState = { ...basicsState, stack: st }
  caStandalone = { ...initCa([st], caStandalone.scale, caStandalone.process), ...(caMarks.pattern ? { pattern: caMarks.pattern } : {}), ...(caMarks.org ? { org: caMarks.org } : {}) }
  renderStateStandalone()
  renderBasics()
  renderCaStandalone()
}

function renderFinder(): void {
  validateChoices()
  syncCaRef()
  renderIdeaOptions()
  syncReference()
  applyBackendRec()
  paintBackend()
  document.querySelectorAll<HTMLButtonElement>('#finder [data-goal]').forEach((b) => {
    const on = profile.goals.includes(b.dataset.goal as Exclude<Goal, 'any'>)
    b.classList.toggle('bg-sky-400', on)
    b.classList.toggle('text-slate-900', on)
    b.classList.toggle('font-semibold', on)
  })

  document.querySelectorAll<HTMLButtonElement>('#finder [data-q]').forEach((b) => {
    const on = answers[b.dataset.q as keyof Answers] === b.dataset.v
    b.classList.toggle('bg-sky-400', on)
    b.classList.toggle('text-slate-900', on)
    b.classList.toggle('font-semibold', on)
  })

  renderBuildOptions()
  renderSteps()

  const waiting = () => {
    const left = visibleSteps().filter((n) => ord(n) > ord(curStep)).length + (finished ? 0 : 1)
    resultEl.innerHTML = `<p class="text-sm text-slate-500">${finished ? '答えていない質問があります。上の番号から答えてください。' : `あと ${left} 問で、ここに結果が出ます。`}</p>`
  }
  if (!isComplete(answers) || !answers.stack || !answers.pattern) {
    for (const k of ['local', 'cloud', 'api'] as const) document.querySelector(`#env-${k}`)!.innerHTML = ''
    syncApiRef()
    waiting()
    return
  }
  const full: Answers = { ...answers, priority: answers.priority ?? 'speed' }
  const r = recommend(full)
  // おすすめとの比較は得意分野を使わない判定で（⑥ の ⭐ と同じ）
  const r0 = recommend({ ...full, skill: 'none' })
  const rec = recommendedCombo()
  const ideaId = full.idea ?? ideaPool(full.appType as AppType)[0]?.id ?? ideasOf(full.appType as AppType)[0].id
  const chosenIdea = findIdea(ideaId)!

  // 回答が変わったら選択を各リストの先頭（第一候補）に戻す
  // ⑪ フォルダ・⑫ 進め方を変えても、データとサーバーの選択は残す
  const key = JSON.stringify({ full: { ...full, org: undefined, process: undefined }, ideaId })
  const fresh = key !== lastKey
  if (fresh) {
    lastKey = key
    envSel.dev = emptySel()
    envSel.prod = emptySel()
    // 言語と設計パターンは ⑥ ⑩ で決めたものをそのまま使う
    finderCombo = { type: chosenIdea.type, idea: ideaId, target: full.target as ComboState['target'], stack: full.stack as StateStack, pattern: full.pattern as Pattern }
    finderCa = { ...initCa([finderCombo.stack], guessScale(full, finderState!.complexity === 'dynamic')), pattern: finderCombo.pattern }
  }
  const combo = finderCombo!
  if (finderCa) finderCa = { ...finderCa, org: (full.org as Org | undefined) ?? finderCa.org, process: (full.process as Process | undefined) ?? finderCa.process }
  syncReferenceStack(combo.stack)
  const lists = prepareEnvs(full, combo.stack)
  for (const k of ['local', 'cloud', 'api'] as const) document.querySelector(`#env-${k}`)!.innerHTML = envStepHtml(k, full, combo.stack, lists)
  syncApiRef()
  if (!finished) {
    waiting()
    return
  }

  const review = buildReview(full, combo, chosenIdea, Boolean(rec && combo.stack === rec.stack))
  // 「まとめを見る」で出すモーダルの中身（状態管理まで決まった時点で作れる）
  summary =
    finderCa && finderState
      ? buildSummary({
          idea: chosenIdea,
          ideaChosen: Boolean(full.idea),
          typeLabel: (() => {
            const t = appTypes.find((x) => x.id === full.appType)!
            return `${t.icon} ${t.label}`
          })(),
          goalLabel: goalsLabel(profile) || '—',
          targetLabel: { ios: 'iOS だけ', android: 'Android だけ', both: 'iOS と Android の両方' }[full.target],
          skillLabel: '',
          priorityLabel: needs(full).priority ? priorityLabel[full.priority] : null,
          recommended: r0.pick,
          combo,
          ca: finderCa,
          feature: featureName(full),
          state: finderState,
          standardOnly: standardOnly(),
          dataRows: ENVS.map((e) => [envLabel[e], envText(e)] as [string, string]),
          platformRows: platformRows(),
          testRows: (['unit', 'app'] as const).map((k) => [testKindInfo[k].title, testText(k, combo.stack, testSel[k])] as [string, string]),
          profileActive: isActive(profile),
          plan: planFor(chosenIdea, profile),
          review: {
            verdict: review.verdict,
            level: `${'★'.repeat(review.level)}${'☆'.repeat(5 - review.level)}（${review.levelWhy.join('・')}）`,
            good: review.good,
            care: review.care,
            next: review.next,
          },
        })
      : null
  const openBtn = (label: string, extra = '') =>
    `<button type="button" data-open-summary class="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 ${extra}">${label}</button>`

  const fsIn = {
    ui: ui!, env: devEnv, target: full.target, ideaName: chosenIdea.name, ideaHint: chosenIdea.hint,
    publish: hasGoal(profile, 'public') || hasGoal(profile, 'money'), portfolio: hasGoal(profile, 'portfolio'),
    stateName: finderState ? stateSummary(finderState) : '状態管理',
    folder: finderCa ? (combo.pattern === 'single' ? '1 ファイル構成' : orgName(finderCa.org)) : '—',
    devData: envText('dev'), prodData: envText('prod'),
    unitTest: testText('unit', combo.stack, testSel.unit), appTest: testText('app', combo.stack, testSel.app),
    usesServer: ENVS.some((e) => bkEnv[e].cloud || bkEnv[e].api),
    feats: featPlan(chosenIdea.type, [...osFeat]).used.map(({ f }) => shortName(f)),
  }
  const firstStep = ui ? (mode === 'beginner' ? beginnerFirstStepHtml(fsIn) : expertFirstStepHtml(fsIn)) : ''
  const beginner = mode === 'beginner'

  const composeHtml = `
    <div class="${firstStep || beginner ? 'mt-8 ' : ''}rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm font-semibold text-emerald-300">あなたの構成 <span class="font-normal text-emerald-100/60">（上の番号から答えを変えると、ここも更新されます）</span></p>
        ${summary ? openBtn('決めた内容をまとめて見る') : ''}
      </div>
      <dl class="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <div><dt class="text-xs text-slate-400">作るアプリ</dt><dd class="mt-0.5 font-semibold text-white">${(() => {
          return `${chosenIdea.icon} ${chosenIdea.name}${withFeats(chosenIdea.type, [...osFeat])}`
        })()}</dd></div>
        <div><dt class="text-xs text-slate-400">目的</dt><dd class="mt-0.5 font-semibold text-white">${goalsLabel(profile) || '—'}</dd></div>
        ${detailLabels(profile).length ? `<div><dt class="text-xs text-slate-400">くわしい条件</dt><dd class="mt-0.5 font-semibold text-white">${detailLabels(profile).join('・')}</dd></div>` : ''}
        <div><dt class="text-xs text-slate-400">対象 OS</dt><dd class="mt-0.5 font-semibold text-white">${{ ios: 'iOS だけ', android: 'Android だけ', both: 'iOS と Android の両方' }[full.target]}</dd></div>
        ${needs(full).priority ? `<div><dt class="text-xs text-slate-400">重視すること</dt><dd class="mt-0.5 font-semibold text-white">${priorityLabel[full.priority]}</dd></div>` : ''}
        <div><dt class="text-xs text-slate-400">言語・フレームワーク</dt><dd class="mt-0.5 font-semibold text-white">${stackLabel[combo.stack]}${rec && combo.stack !== rec.stack ? '<span class="ml-1 text-xs font-normal text-slate-400">（おすすめ以外を選択）</span>' : ''}</dd></div>
        ${platformRows().map(([k, v]) => `<div><dt class="text-xs text-slate-400">${k}</dt><dd class="mt-0.5 font-semibold text-white">${v}</dd></div>`).join('')}
        ${finderCa ? `<div><dt class="text-xs text-slate-400">設計・ファイル構成</dt><dd class="mt-0.5 font-semibold text-white">${caSummary(finderCa)}</dd></div>` : ''}
        <div><dt class="text-xs text-slate-400">テストコード（⑬）</dt><dd class="mt-0.5 font-semibold text-white">${testText('unit', combo.stack, testSel.unit)}</dd></div>
        <div><dt class="text-xs text-slate-400">アプリテスト（⑭）</dt><dd class="mt-0.5 font-semibold text-white">${testText('app', combo.stack, testSel.app)}</dd></div>
        ${finderState ? `<div><dt class="text-xs text-slate-400">状態管理</dt><dd class="mt-0.5 font-semibold text-white">${stateSummary(finderState)}</dd></div>` : ''}
        ${ENVS.map((e) => `<div class="sm:col-span-2 lg:col-span-3"><dt class="text-xs text-slate-400">データとサーバー（${envLabel[e]}）</dt><dd class="mt-0.5 font-semibold text-white">${envText(e)}</dd></div>`).join('')}
      </dl>
      ${featPlanHtml(chosenIdea.type, [...osFeat], ui ?? undefined)}
    </div>

`
  const restHtml = `
    <div class="mt-8 rounded-2xl bg-sky-400/10 p-6 ring-1 ring-sky-400/40">
      <p class="text-sm text-sky-300">${rec && combo.stack === rec.stack ? 'おすすめどおりの選択です' : 'このアプリ・OS でのおすすめ'}</p>
      <p class="mt-1 text-2xl font-bold text-white">${r0.pick}</p>
      <p class="mt-2 text-slate-300">${r0.reason}</p>
      ${rec && combo.stack !== rec.stack ? `<p class="mt-2 text-sm text-slate-300">今回は ⑥ で <b class="text-white">${stackLabel[combo.stack]}</b> を選んでいます。下の内容はすべて選んだほうに合わせています。</p>` : ''}
      <ul class="mt-4 space-y-1.5 border-t border-white/10 pt-4 text-sm text-slate-400">
        ${r.notes.map((n) => `<li class="flex gap-2"><span>⚠️</span>${n}</li>`).join('')}
      </ul>
    </div>

    <div class="mt-8 rounded-2xl border border-amber-300/30 bg-slate-950/40 p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-lg font-bold text-white">言語と設計パターン</h3>
        <span class="flex gap-2">
          <button type="button" data-step-go="18" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">⑤ 言語を変える</button>
          <button type="button" data-step-go="7" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">⑥ UI を変える</button>
          <button type="button" data-step-go="19" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">⑦ 機能を変える</button>
          <button type="button" data-step-go="8" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">⑩ 設計を変える</button>
        </span>
      </div>
      <p class="mt-1 text-sm text-slate-400">⑥ ⑩ で選んだ組み合わせです。「${chosenIdea.icon} ${chosenIdea.name}」${full.idea ? '' : '（⑨ 未選択のため先頭の案）'}を${{ ios: 'iOS', android: 'Android', both: '両 OS' }[full.target]}向けに作る前提で、良い点・注意点をまとめています。下の状態管理・ファイル構成・DB・API もこの組み合わせに合わせています。</p>
      <div class="mt-4">${comboResultHtml(combo)}</div>
      ${isActive(profile) ? `<div class="mt-4">${planHtml(chosenIdea, profile)}</div>` : ''}
    </div>

    ${
      finderCa
        ? `<div class="mt-8 rounded-2xl border border-amber-300/30 bg-slate-950/40 p-6">
        <div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-lg font-bold text-white">ファイル構成</h3>
          <span class="flex flex-wrap gap-2">${([14, 15] as const)
            .filter((n) => visibleSteps().includes(n))
            .map((n) => `<button type="button" data-step-go="${n}" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">${stepNo[n]} ${stepLabels[n]}を変える</button>`)
            .join('')}</span></div>
        <p class="mt-1 text-sm text-slate-400">回答から「${{ small: '小規模', medium: '中規模', large: '大規模' }[finderCa.scale]}」と推定しました。構成例の機能名は作るアプリに合わせています。</p>
        <div class="mt-4">${caHtml(finderCa, featureName(full), undefined, true, {}, true)}</div>
      </div>`
        : ''
    }

    ${
      finderState
        ? `<div class="mt-8 rounded-2xl border border-fuchsia-400/30 bg-slate-950/40 p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-lg font-bold text-white">状態管理</h3>
          <button type="button" data-step-go="9" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">⑮ 状態管理を変える</button>
        </div>
        <p class="mt-1 text-sm text-slate-400">⑮ で選んだものです（${stackLabel[finderState.stacks[0]]}・${finderState.complexity === 'static' ? '静的' : '動的'}なアプリとして判定）。</p>
        <div class="mt-4">${stateChosenHtml(finderState)}</div>
        ${summary ? `<div class="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4"><p class="text-sm text-slate-300">言語・設計・状態管理まで決まりました。</p>${openBtn('ここまでの内容をまとめて見る')}</div>` : ''}
      </div>`
        : ''
    }

    <div class="mt-8 rounded-2xl border border-white/15 bg-slate-950/40 p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-lg font-bold text-white">データの保存とサーバー</h3>
        <span class="flex flex-wrap gap-2">${[10, ...([11, 12, 13] as const).filter((n) => visibleSteps().includes(n))]
          .map((n) => `<button type="button" data-step-go="${n}" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">${stepNo[n]} ${stepLabels[n]}を変える</button>`)
          .join('')}</span>
      </div>
      <p class="mt-1 text-sm text-slate-400">⑯〜⑲ で開発・本番それぞれに選んだものです。</p>
      <div class="mt-4 grid gap-5 lg:grid-cols-2">${ENVS.map((e) => envChosenHtml(e, full, combo.stack)).join('')}</div>
    </div>
`
  // はじめてモード：はじめの一歩 → 総評とまとめ → くわしい構成（畳む）。上級者モードは今までどおり
  resultEl.innerHTML = beginner
    ? `${firstStep}${reviewHtml(review)}
    <details data-fold="beginner-detail" ${envFold['beginner-detail'] ? 'open' : ''} class="mt-8 rounded-2xl border border-white/15 bg-white/[0.02] p-5">
      <summary class="cursor-pointer text-lg font-bold text-white">🔍 くわしい構成を見る <span class="text-sm font-normal text-slate-500">（決めた構成の一覧・おすすめ理由・設計・ファイル構成・状態管理・データ。⑩〜⑲ はおまかせで決めた内容です）</span></summary>
      ${composeHtml}${restHtml}
    </details>`
    : `${firstStep}${composeHtml}${restHtml}${reviewHtml(review)}`

}

// ---------- 総評とまとめ（結果のいちばん最後） ----------

interface Review {
  verdict: string
  level: number
  levelWhy: string[]
  good: string[]
  care: string[]
  next: string[]
}

/** ①〜⑲ の答えから、構成の総評（難しさ・良い点・気をつける点）と次にやることを作る */
function buildReview(full: Answers, combo: ComboState, idea: AppIdea, isRec: boolean): Review {
  const u = uiOf(ui ?? undefined)
  const feats = osFeatures.filter((f) => osFeat.has(f.id))
  const used = featPlan(idea.type, [...osFeat]).used
  const sup = (f: OsFeature) => (u ? supportOf(f, u.id) : '◎')
  const hard = feats.filter((f) => sup(f) === '△')
  const plug = feats.filter((f) => sup(f) === '○')
  const facts = comboFacts(combo)
  const usesServer = ENVS.some((e) => (bkEnv[e].cloud && pickName(e, 'cloud') !== '使わない') || (bkEnv[e].api && pickName(e, 'api') !== '使わない'))
  const testOn = (k: TestKind) => Object.values(testSel[k].on).some(Boolean)
  const pub = hasGoal(profile, 'public') || hasGoal(profile, 'money')
  const proc = finderCa?.process

  // 難しさ（1〜5）：規模・両 OS・ネイティブコードが要る機能・サーバー・テストの進め方で足していく
  const levelWhy: string[] = []
  let lv = { お試し: 1, 小規模: 1, 中規模: 2, 拡張: 3 }[idea.scale]
  levelWhy.push(`アプリの規模：${idea.scale}`)
  if (full.target === 'both') { lv++; levelWhy.push('iOS と Android の両方に出す') }
  if (hard.length) { lv++; levelWhy.push(`ネイティブコードが必要な機能：${hard.map(shortName).join('・')}`) }
  if (usesServer) { lv++; levelWhy.push('クラウド・API（サーバー側）も作る') }
  if (proc === 'tdd' || proc === 'bdd') levelWhy.push('テストを先に書く進め方（慣れるまで時間がかかる）')
  if (feats.length >= 4) { lv++; levelWhy.push(`OS の機能を ${feats.length} 個入れる`) }
  const level = Math.max(1, Math.min(5, lv))

  const verdict =
    level <= 1 ? '初めての 1 本にちょうどいい、小さくまとまった構成です。まず最後まで作りきることを目標にしましょう。'
    : level === 2 ? '無理のない構成です。基本を押さえながら、⑦ の機能で特徴を出せます。'
    : level === 3 ? '手応えのある構成です。最初は機能を絞って 1 画面ずつ完成させるのがおすすめです。'
    : level === 4 ? '本格的な構成です。機能を段階に分けて、最初のリリースに入れるものを決めてから始めましょう。'
    : 'かなり大きな構成です。チームでの開発か、最初は ⑦ の機能やサーバーを減らした小さい版から始めることをおすすめします。'

  // はじめてモードで大きめの構成なら、突き放さずに「小さい版から始める」案を出す
  const small: string[] = []
  if (mode === 'beginner' && level >= 3) {
    if (full.target === 'both') small.push('まず片方の OS（手元にあるスマホの OS）だけで動かす')
    if (feats.length > 1) small.push(`⑦ の機能は 1 つ（${shortName(feats[0])}）だけ入れる`)
    else if (hard.length) small.push(`${shortName(hard[0])} は後回しにして、画面だけ先に作る`)
    if (usesServer) small.push('サーバーは使わず、データは端末内に保存する')
    if (idea.scale !== '小規模' && idea.scale !== 'お試し') small.push('画面は 1〜2 枚にしぼる')
  }
  const beginnerVerdict = small.length
    ? `はじめての 1 本としては大きめの構成です。でも大丈夫、最初は小さい版から始めましょう：${small.join('、')}。動いたら少しずつ足していけば、この構成に近づけます。`
    : null

  const good: string[] = []
  if (isRec) good.push(`⑥ の ${u?.name ?? stackLabel[combo.stack]} は、この OS・アプリでのおすすめどおりです`)
  if (feats.length && !hard.length && !plug.length) good.push(`⑦ の機能（${feats.map(shortName).join('・')}）はすべて ${u?.name ?? ''} でそのまま使えます`)
  if (used.length) good.push(`「${idea.name}」に ${used.map(({ f }) => shortName(f)).join('・')} を入れることで、ほかのアプリとの違いを出せます`)
  if (full.target !== 'both') good.push(`${full.target === 'ios' ? 'iOS' : 'Android'} だけに絞っているので、OS の機能を深く使えます`)
  if (testOn('unit') && testOn('app')) good.push('テストコードとアプリテストの両方を用意していて、作り直しに強い構成です')
  if (hasGoal(profile, 'portfolio') && (testOn('unit') || proc === 'tdd' || proc === 'bdd')) good.push('テストや設計の考え方を説明できるので、ポートフォリオとしてアピールしやすいです')
  if (!usesServer) good.push('サーバーを持たないので、運用費がかからず端末だけで完結します')
  good.push(...facts.plus.slice(0, 2))

  const care: string[] = []
  if (!isRec) care.push(`⑥ でおすすめ以外の ${u?.name ?? stackLabel[combo.stack]} を選んでいます。結果の「おすすめ」と比べて、選んだ理由を整理しておきましょう`)
  if (hard.length) care.push(`${hard.map(shortName).join('・')} は ${u?.name} から直接使えず、Swift / Kotlin のネイティブコードを書く必要があります`)
  if (plug.length) care.push(`${plug.map(shortName).join('・')} はプラグイン経由です。対応バージョンと更新が続いているかを先に確認しましょう`)
  care.push(...facts.adjustments.slice(0, 2))
  if (proc === 'proto' && (testOn('unit') || testOn('app'))) care.push('⑫ は「試作優先（テストなし）」ですが、⑬ ⑭ でテストを選んでいます。試作が動いてからテストを足す、のように順番を決めておきましょう')
  if (pub && !testOn('unit')) care.push('公開・収益化が目的なのにテストコードがありません。アップデートで壊さないよう、ロジックの単体テストだけでも用意しましょう')
  if (pub && devEnv && ['playgrounds', 'dartpad', 'snack'].includes(devEnv)) care.push(`${u?.envs.find((e) => e.id === devEnv)?.name} は試作向けです。公開する段階で ${u?.envs[0].name} に移すと、ライブラリやビルド設定を自由に使えます`)
  if (usesServer && !ENVS.every((e) => bkEnv[e].cloud || bkEnv[e].api)) care.push('開発と本番でサーバーの有無が違います。切り替え時の設定漏れに注意しましょう')
  if (full.target === 'both' && feats.some((f) => f.os === 'ios') && feats.some((f) => f.os === 'android')) care.push('iOS と Android で別々の OS 機能を使うので、片方の OS にない機能の代わりをどうするか決めておきましょう')
  care.push(...facts.minus.slice(0, 1))

  const envName = u ? `${u.envs.find((e) => e.id === devEnv)?.name ?? u.envs[0].name}` : stackLabel[combo.stack]
  const next: string[] = [
    `開発環境（${envName}）を用意して、${u?.name ?? stackLabel[combo.stack]} の新しいプロジェクトを作る`,
    combo.pattern === 'single'
      ? '1 つのファイルに書き始める（画面が増えてきたら ⑩ で設計を見直す）'
      : finderCa ? `⑪ のフォルダ構成（${orgName(finderCa.org)}）でフォルダを作っておく` : '',
    `「${idea.name}」のいちばん大事な画面を 1 つ、⑮ の ${finderState ? stateSummary(finderState) : '状態管理'} で動かす`,
    ...used.slice(0, 2).map(({ f, use }) => `${shortName(f)} を入れる：${use}`),
    testOn('unit') ? `⑬ のテストコード（${testText('unit', combo.stack, testSel.unit)}）を 1 つ書いて動かす` : '',
    usesServer ? `開発用のデータ保存とサーバー（${envText('dev')}）につなぐ` : '',
    testOn('app') ? `⑭ のアプリテスト（${testText('app', combo.stack, testSel.app)}）で通しで確認する` : '',
    hasGoal(profile, 'portfolio') ? 'GitHub に公開して、README に構成（①〜⑲ で決めたこと）と工夫した点を書く' : '',
    pub ? `${{ ios: 'App Store', android: 'Google Play', both: 'App Store と Google Play' }[full.target]} に提出する（まずはテスト配信から）` : '自分の端末に入れて毎日使い、気になるところを直す',
  ].filter(Boolean)

  if (small.length) next.splice(1, 0, `まずは小さい版を作る：${small.join('、')}`)
  // 選んだくわしい条件（AI の知識・目的など）が、このアプリでどう活きるか／活きにくいか
  const uses = detailUses(idea, profile)
  good.unshift(...uses.slice(0, 2))
  const fitted = new Set(uses.map((u) => u.split('：')[0]))
  const unfit = detailLabels(profile).filter((l) => !fitted.has(l))
  if (unfit.length) care.unshift(`選んだ条件（${unfit.slice(0, 3).join('・')}）は、このアプリでは活きにくい。⑨ で別の案にするか、足す機能を考える`)
  return { verdict: beginnerVerdict ?? verdict, level, levelWhy, good: good.slice(0, 5), care: care.slice(0, 5), next }
}

function reviewHtml(r: Review): string {
  const steps = visibleSteps(true)
  return `
    <div id="final-review" class="mt-8 rounded-2xl border-2 border-amber-300/60 bg-amber-300/10 p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-xl font-bold text-white">📝 総評とまとめ</h3>
        <span class="flex flex-wrap gap-2">
          <button type="button" data-open-summary class="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400">まとめを開いてコピーする</button>
          <button type="button" data-step-go="1" class="rounded-full border border-white/15 px-3 py-2 text-xs hover:bg-white/10">${mode === 'beginner' ? '最初から見直す' : '① から見直す'}</button>
        </span>
      </div>

      <h4 class="mt-5 text-base font-bold text-amber-200">総評</h4>
      <p class="mt-2 text-white">${r.verdict}</p>
      <div class="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span class="text-slate-400">難しさ</span>
        <span class="text-lg tracking-widest text-amber-300">${'★'.repeat(r.level)}<span class="text-slate-600">${'★'.repeat(5 - r.level)}</span></span>
        <span class="text-xs text-slate-400">（${r.levelWhy.join('・')}）</span>
      </div>
      <div class="mt-4 grid gap-4 md:grid-cols-2">
        <div class="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4">
          <p class="text-sm font-semibold text-emerald-200">👍 この構成の良い点</p>
          <ul class="mt-2 space-y-1 text-sm text-slate-200">${r.good.map((t) => `<li>・${t}</li>`).join('')}</ul>
        </div>
        <div class="rounded-xl border border-rose-300/30 bg-rose-300/10 p-4">
          <p class="text-sm font-semibold text-rose-200">⚠️ 気をつける点</p>
          <ul class="mt-2 space-y-1 text-sm text-slate-200">${r.care.length ? r.care.map((t) => `<li>・${t}</li>`).join('') : '<li>大きな注意点はありません</li>'}</ul>
        </div>
      </div>

      <h4 class="mt-6 text-base font-bold text-amber-200">まとめ（①〜⑲ で決めたこと）</h4>
      ${mode === 'beginner' ? '<p class="mt-1 text-xs text-slate-500">「おまかせ」の項目を押すと、上級者モードに切り替えて自分で選び直せます。</p>' : ''}
      <dl class="mt-2 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        ${steps
          .map(
            (n) => `<div class="flex gap-2 border-b border-white/5 py-1"><dt class="w-32 shrink-0 text-slate-400"><button type="button" data-step-go="${n}" class="text-left hover:underline">${stepNo[n]} ${stepLabels[n]}</button></dt><dd class="font-semibold text-white">${stepDone(n) ? stepValue(n) : '—'}${autoStep(n) ? '<span class="ml-1 text-xs font-normal text-emerald-300">（おまかせ）</span>' : ''}</dd></div>`,
          )
          .join('')}
      </dl>

      <h4 class="mt-6 text-base font-bold text-amber-200">次にやること</h4>
      <ol class="mt-2 space-y-1.5 text-sm text-slate-200">${r.next.map((t, k) => `<li class="flex gap-2"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-300 text-xs font-bold text-slate-900">${k + 1}</span>${t}</li>`).join('')}</ol>
    </div>`
}

document.querySelector('#finder')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  if (el.closest('[data-open-summary]')) {
    openSummary()
    return
  }
  const modeBtn = el.closest<HTMLButtonElement>('[data-mode]')
  if (modeBtn) {
    mode = modeBtn.dataset.mode as Mode
    localStorage.setItem('finder-mode', mode)
    if (mode === 'beginner') {
      autoFillBeginner()
      renderProfiles()
      renderIdeas()
    } else leaveBeginner()
    // 今のステップがモードで聞かないものになったら、未回答の質問か結果へ
    if (curStep !== 0 && !visibleSteps().includes(curStep)) {
      const gap = firstUnanswered()
      if (gap) curStep = gap
      else {
        finished = true
        curStep = 0
      }
    }
    showStep()
    return
  }
  if (finderCombo && el.closest('[data-cb-stack],[data-cb-pattern]')) {
    const next = handleComboClick(el, finderCombo)
    if (next) {
      const stackChanged = next.stack !== finderCombo.stack
      finderCombo = next
      // 言語を変えたら、状態管理・ファイル構成をその言語で選び直す
      if (stackChanged && finderState) finderState = initState([next.stack], finderState.complexity)
      if (finderCa) finderCa = { ...finderCa, stacks: [next.stack], pattern: next.pattern }
      renderFinder()
    }
    return
  }
  if (finderCa) {
    const next = handleCaClick(el, finderCa)
    if (next) {
      finderCa = next
      // ファイル構成側で設計を変えたら、組み合わせ判定にも反映
      if (finderCombo && next.pattern !== finderCombo.pattern) finderCombo = { ...finderCombo, pattern: next.pattern }
      renderFinder()
      return
    }
  }
  if (finderState) {
    const next = handleStateClick(el, finderState)
    if (next) {
      finderState = next
      renderFinder()
      // 状態管理を選んだら次の質問へ（静的／動的の切り替えでは進まない）
      if (el.closest('[data-sm-id]')) advanceAfterPick(9)
      return
    }
  }
  // ⑯ の下：開発・本番それぞれの DB・クラウド構成・API の選択
  const envEl = el.closest<HTMLElement>('[data-env]')
  if (envEl) {
    const sel = envSel[envEl.dataset.env as Env]
    const none = el.closest<HTMLElement>('[data-env-none]')
    if (none) {
      const k = none.dataset.envNone as EnvKind
      if (k === 'api') sel.apiOff = !sel.apiOff
      else sel[k] = sel[k] === NONE ? null : NONE
      renderFinder()
      return
    }
    const dbBtn = el.closest<HTMLButtonElement>('[data-db-id]')
    if (dbBtn) {
      sel[dbBtn.dataset.dbKind as DbKind] = dbBtn.dataset.dbId!
      renderFinder()
      return
    }
    if (sel.arch && isComplete(answers) && handleArchClick(el, sel.arch, { ...answers, priority: answers.priority ?? 'speed' })) {
      renderFinder()
      return
    }
    if (sel.api) {
      const next = handleApiClick(el, sel.api)
      if (next) {
        sel.api = next
        renderFinder()
        return
      }
    }
  }
  const go = el.closest<HTMLButtonElement>('[data-step-go]')
  if (go) {
    window.clearTimeout(advanceTimer)
    let n = Number(go.dataset.stepGo)
    // はじめてモードで聞かないステップ：① は最初の質問へ、⑩〜⑲ は変えたいので上級者モードに切り替える
    if (mode === 'beginner' && !visibleSteps().includes(n)) {
      if (n === 1) n = visibleSteps()[0]
      else {
        mode = 'expert'
        localStorage.setItem('finder-mode', mode)
        leaveBeginner()
      }
    }
    curStep = n
    showStep()
    return
  }
  if (el.closest('[data-step-prev]')) {
    window.clearTimeout(advanceTimer)
    curStep = [...visibleSteps()].reverse().find((n) => ord(n) < ord(curStep)) ?? curStep
    showStep()
    return
  }
  if (el.closest('[data-step-next]')) {
    window.clearTimeout(advanceTimer)
    goNext()
    showStep()
    return
  }
  if (el.closest('[data-step-finish]')) {
    curStep = 0
    showStep()
    return
  }
  const goalBtn = el.closest<HTMLButtonElement>('[data-goal]')
  if (goalBtn) {
    // 複数選べる：押すたびに入れる／外す
    const g = goalBtn.dataset.goal as Exclude<Goal, 'any'>
    profile = { ...profile, goals: profile.goals.includes(g) ? profile.goals.filter((x) => x !== g) : [...profile.goals, g] }
    answers.purpose = purposeOf(profile.goals)
    if (!answers.purpose) delete answers.purpose
    if (answers.idea && answers.appType && !ideaPool(answers.appType as AppType).some((i) => i.id === answers.idea)) delete answers.idea
    renderProfiles()
    renderIdeas()
    renderFinder()
    return
  }
  const btn = el.closest<HTMLButtonElement>('[data-q]')
  if (!btn) return
  const key = btn.dataset.q!
  const value = btn.dataset.v!
  if (key === 'appType' && answers.appType !== value) delete answers.idea
  // OS を変えて、選んでいた得意分野がその OS で使えなくなったら選び直してもらう
  const stepOf: Record<string, number> = { appType: 2, idea: 3, target: 5, priority: 6, stack: 7, pattern: 8, org: 14, process: 15 }
  // 言語を変えたら、設計パターンはその言語で選び直す
  if (key === 'stack' && answers.stack !== value) delete answers.pattern
  if (key === 'idea' && answers.idea === value) {
    delete answers.idea // もう一度押したら選択解除
    renderFinder()
    return
  }
  ;(answers as Record<string, string>)[key] = value
  renderFinder()
  // ⑪ はツリーを見比べられるよう、選んでも自動では進まない
  if (key !== 'org' && !(key === 'target' && value !== 'android')) advanceAfterPick(stepOf[key])
})

platformReady = true
renderFinder()
renderProfiles()

// ---------- ライブラリを使う／標準のみ（ページ全体で共通） ----------

function renderLibSlots(): void {
  document.querySelectorAll<HTMLElement>('[data-lib-slot]').forEach((el) => (el.innerHTML = libToggleHtml()))
}
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-lib]')
  if (!btn) return
  setLibMode(btn.dataset.lib as LibMode)
  // 選択中の状態管理がライブラリなら、標準の中から選び直す
  if (finderState) finderState = initState(finderState.stacks, finderState.complexity)
  renderLibSlots()
  renderStateStandalone()
  renderBasics()
  renderFinder()
})
renderLibSlots()

// ---------- ⑯ データの保存とサーバー（ページ全体で共通） ----------

document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-bk-reset]')) {
    bkAuto = true
    renderFinder()
    renderDbCatalog()
    paintBackend()
    return
  }
  if ((e.target as HTMLElement).closest('[data-bk-same]')) {
    bkAuto = false
    bkEnv.dev = { ...bkEnv.prod }
    envSel.dev = { ...envSel.prod, arch: envSel.prod.arch ? { ...envSel.prod.arch } : null }
    syncBackend()
    renderDbCatalog()
    renderFinder()
    paintBackend()
    return
  }
  const bk = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-bk]')
  if (!bk) return
  bkAuto = false
  const k = bk.dataset.bk as keyof Bk
  const env = bkEnv[bk.dataset.bkEnv as Env]
  if (k === 'cloud' && env.api) return // API を作る間はクラウドを外せない
  env[k] = !env[k]
  syncBackend()
  renderDbCatalog()
  renderFinder()
  paintBackend()
})
paintBackend()

// ---------- 目次：ハンバーガーメニュー ----------

const tocToggle = document.querySelector<HTMLButtonElement>('#toc-toggle')!
const tocPanel = document.querySelector<HTMLElement>('#toc-panel')!
function setToc(open: boolean): void {
  tocPanel.hidden = !open
  tocToggle.setAttribute('aria-expanded', String(open))
  tocToggle.setAttribute('aria-label', open ? '目次を閉じる' : '目次を開く')
  const bars = tocToggle.querySelectorAll<HTMLElement>('.toc-bar')
  bars[0].style.transform = open ? 'translateY(5px) rotate(45deg)' : ''
  bars[1].style.opacity = open ? '0' : ''
  bars[2].style.transform = open ? 'translateY(-5px) rotate(-45deg)' : ''
}
tocToggle.addEventListener('click', () => setToc(tocPanel.hasAttribute('hidden')))
tocPanel.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) setToc(false)
})
document.addEventListener('click', (e) => {
  if (!tocPanel.hasAttribute('hidden') && !(e.target as HTMLElement).closest('#topbar')) setToc(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !tocPanel.hasAttribute('hidden')) {
    setToc(false)
    tocToggle.focus()
  }
})

// 今読んでいるセクションを上のバーとメニューに表示
const tocCurrent = document.querySelector<HTMLElement>('#toc-current')!
const seen = new Map<string, boolean>()
;(() => {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => seen.set(en.target.id, en.isIntersecting))
      const id = tocLinks.map(([k]) => k).find((k) => seen.get(k))
      tocCurrent.textContent = id ? `／ ${tocLabel[id]}` : ''
      tocPanel.querySelectorAll<HTMLAnchorElement>('[data-toc]').forEach((a) => {
        const on = a.dataset.toc === id
        a.classList.toggle('font-semibold', on)
        a.classList.toggle('text-white', on)
        a.classList.toggle('bg-white/10', on)
        if (on) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    },
    { rootMargin: '-20% 0px -70% 0px' },
  )
  tocLinks.forEach(([id]) => {
    const el = document.getElementById(id)
    if (el) io.observe(el)
  })
})()

// ---------- ⑬ テストコード・⑭ アプリテスト ----------
document.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const box = el.closest<HTMLButtonElement>('[data-test-kind]')
  if (box) {
    const s = testSel[box.dataset.testKind as TestKind]
    const src = box.dataset.testSrc as TestSrc
    s.on[src] = !s.on[src]
    renderFinder()
    return
  }
  const pick = el.closest<HTMLButtonElement>('[data-test-pick]')
  if (pick) {
    const s = testSel[pick.dataset.testPick as TestKind]
    s.pick[pick.dataset.testSrc as TestSrc] = pick.dataset.v!
    renderFinder()
  }
})

// ---------- ③ Apple 端末・⑤ 言語・⑥ UI と開発環境・⑦ OS の機能 ----------
document.querySelector('#finder')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const dev = el.closest<HTMLButtonElement>('[data-apple-dev]')
  if (dev) {
    const d = dev.dataset.appleDev as AppleDevice
    const next = appleDevs.includes(d) ? appleDevs.filter((x) => x !== d) : [...appleDevs, d]
    if (next.length) appleDevs = (Object.keys(appleDeviceInfo) as AppleDevice[]).filter((x) => next.includes(x))
    renderFinder()
    return
  }
  const l = el.closest<HTMLButtonElement>('[data-lang]')
  if (l) {
    if (lang !== l.dataset.lang) ui = null
    lang = l.dataset.lang as Lang
    // その言語の UI が 1 つだけなら自動で選ぶ
    const t = answers.target as Target
    const list = uisFor(t, lang)
    const rec = recommendUi(t, answers.priority)
    if (!ui) ui = list.length === 1 ? list[0].id : (list.find((u) => u.id === rec)?.id ?? null)
    renderFinder()
    advanceAfterPick(18)
    return
  }
  const u = el.closest<HTMLButtonElement>('[data-ui]')
  if (u) {
    ui = u.dataset.ui as UiId
    renderFinder()
    // 開発環境を選べる UI は、選び終えてから「次へ」
    if (uiOf(ui)!.envs.length === 1) advanceAfterPick(7)
    return
  }
  const env = el.closest<HTMLButtonElement>('[data-devenv]')
  if (env) {
    devEnv = env.dataset.devenv!
    renderFinder()
    return
  }
  const f = el.closest<HTMLButtonElement>('[data-osf]')
  if (f) {
    toggleOsFeat(f.dataset.osf!, !osFeat.has(f.dataset.osf!))
    if (answers.idea && answers.appType && !ideaPool(answers.appType as AppType).some((i) => i.id === answers.idea)) delete answers.idea
    renderProfiles()
    renderIdeas()
    renderFinder()
  }
})
