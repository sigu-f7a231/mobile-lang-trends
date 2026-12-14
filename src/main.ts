import './style.css'
import {
  approaches,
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
  skillBlocked,
  type Skill,
  type Stack,
  type Target,
} from './appTypes'
import { appIdeas, findIdea, ideasOf, scaleNote, scaleStyle, type AppIdea, type Scale } from './appIdeas'
import { libToggleHtml, setLibMode, standardOnly, type LibMode } from './libPref'
import { basicsHtml, handleBasicsClick, type BasicsState } from './stackBasics'
import { comboDecideHtml, comboFor, handleComboClick, type ComboState } from './combo'
import { buildSummary, type Summary } from './summary'
import {
  candidatesFor,
  emptyProfile,
  featureInfo,
  goalInfo,
  handleProfileClick,
  ideaBadges,
  isActive,
  metaOf,
  planFor,
  planHtml,
  portfolioScore,
  profileHtml,
  variantName,
  type Candidate,
  type Goal,
  type Profile,
} from './ideaFilter'
import {
  caHtml,
  caSummary,
  featureName,
  guessScale,
  handleCaClick,
  ideasForPattern,
  initCa,
  patterns,
  suitedPatterns,
  type CaState,
  type Pattern,
} from './codeArch'
import {
  guessComplexity,
  handleStateClick,
  initState,
  stackLabel,
  stateHtml,
  stateStacksOf,
  stateSummary,
  type StateStack,
  type StateState,
} from './stateMgmt'
import { apiHtml, apiSummary, handleApiClick, initialApi, type ApiState } from './apiStack'
import { archHtml, archPatterns, bestPattern, cloudStyle, type ArchState, type Cloud } from './cloudArch'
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

app.innerHTML = /* html */ `
  <header class="relative overflow-hidden border-b border-white/10">
    <div class="relative mx-auto max-w-6xl px-6 pb-10 pt-16">
      <p class="text-sm text-slate-500">2026 年版　モバイルアプリ開発の技術選び</p>
      <h1 class="mt-3 text-4xl font-bold leading-tight text-white md:text-5xl">
        iOS / Android アプリは<br class="md:hidden" />何の言語で作られている？
      </h1>
      <p class="mt-5 max-w-2xl text-slate-300">
        何を作りたいかから順に答えていくと、言語・設計・データの置き場所までひと通り決まるようにまとめました。迷ったら、まずは下の「ステップで決める」から。
      </p>
      <nav class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span class="text-xs text-slate-500">目次</span>
        <a href="#finder" class="rounded-full bg-amber-300 px-4 py-1.5 font-semibold text-slate-900 hover:bg-amber-400">ステップで決める</a>
        <a href="#order" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">何から決める？</a>
        <a href="#ideas" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">アプリのアイデア集</a>
        <a href="#apptypes" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">アプリの種類・目的別</a>
        <a href="#conclusion" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">結論を見る</a>
        <a href="#dual" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">ネイティブ vs デュアル</a>
        <a href="#languages" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">言語一覧</a>
        <a href="#codearch" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">設計・ファイル構成</a>
        <a href="#state" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">状態管理</a>
        <a href="#basics" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">ライフサイクル・基礎</a>
        <a href="#db" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">DB・バックエンド</a>
        <a href="#api" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">API の言語</a>
        <a href="#timeline" class="text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-white hover:decoration-white">年表</a>
      </nav>
    </div>
  </header>

  <main class="mx-auto max-w-6xl space-y-24 px-6 py-16">
    <section id="finder" class="rounded-2xl border border-white/15 bg-slate-950 p-6 shadow-sm md:p-10">
      <h2 class="mt-1 text-2xl font-bold text-white">ステップで決める</h2>
      <p class="mt-2 text-slate-400">「何を作るか → 誰が使うか → 自分の条件 → データの置き場所」の順に答えると、言語・設計パターン・状態管理・DB・API までまとめて決まります。結果の中で言語や設計を変えると、その下の候補もすべて合わせて変わります。判定に関係ない質問は薄く表示されます。</p>
      <div class="mt-6 space-y-6">
        <details class="rounded-2xl border border-amber-300/30 bg-amber-300/5 p-4">
          <summary class="cursor-pointer text-sm font-semibold text-amber-100">① あなたの条件 <span class="font-normal text-amber-100/60">（任意。開発レベル・AI の知識・作り方・規模・入れる機能で ③ のアプリ案と ⑦ のおすすめが変わります。下の「アイデア集」と共通）</span></summary>
          <div data-profile data-profile-nogoal class="mt-3"></div>
        </details>
        ${question('appType', '② どんなジャンルのアプリ？', appTypes.map((t) => [t.id, `${t.icon} ${t.label}`]))}
        <div id="idea-options"></div>
        <fieldset id="q-purpose">
          <legend class="mb-3 text-sm font-semibold text-slate-300">④ 誰が使う？ 何のために作る？ <span class="font-normal text-slate-500">（アイデア集の「目的」と共通）</span></legend>
          <div class="flex flex-wrap gap-2">${(Object.keys(goalInfo) as Exclude<Goal, 'any'>[])
            .map(
              (g) => `<button type="button" data-goal="${g}" title="${goalInfo[g].desc}" class="choice rounded-full border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10">${goalInfo[g].label}<span class="ml-1 text-[10px] opacity-60">${g === 'hobby' || g === 'portfolio' ? '自分・身近な人' : 'ストア公開'}</span></button>`,
            )
            .join('')}</div>
        </fieldset>
        ${question('target', '⑤ 対象の OS', [['android', 'Android'], ['ios', 'iOS'], ['both', '両方']])}
        ${question('skill', '⑥ 今の得意分野', [['none', '特になし'], ['dart', 'Dart / Flutter'], ['web', 'TypeScript / React（React Native）'], ['kotlin', 'Kotlin / Java'], ['swift', 'Swift'], ['csharp', 'C# / Unity'], ['python', 'Python'], ['go', 'Go'], ['rust', 'Rust']])}
        <p id="skill-note" class="-mt-3 text-xs text-slate-500"></p>
        ${question('priority', '⑦ 両 OS に出すとき、何を重視する？', [['speed', 'コストと開発スピード'], ['native', 'ネイティブの操作感・性能'], ['design', 'OS 間でデザインを統一']])}
        <fieldset id="q-backend">
          <legend class="mb-1 text-sm font-semibold text-slate-300">⑧ データの保存とサーバー <span class="font-normal text-slate-500">（使うものにチェック。複数可・なしでも可）</span></legend>
          <p class="mb-3 text-xs text-slate-500">チェックしたものだけ、結果とページ内の「DB・バックエンド」「API の言語」に候補を表示します。</p>
          ${bkButtonsHtml()}
        </fieldset>
      </div>
      <div id="result" class="mt-8"></div>
    </section>

    <div class="border-t border-white/10 pt-10">
      <h2 class="mt-1 text-xl font-bold text-white">資料</h2>
      <p class="mt-2 text-sm text-slate-400">ここから下は、上のステップの判断の根拠です。決める順番の考え方、アプリ案の一覧、言語・DB・状態管理・設計・API の詳しい比較をまとめています。</p>
    </div>

    <section id="order">
      <h2 class="text-2xl font-bold text-white">何から決める？ 決める順番</h2>
      <p class="mt-2 text-slate-400">基本は<b class="text-amber-200">「何を作るか」を先に決め、言語などの技術は後から決める</b>。言語や DB は作るものに合わせて選ぶ手段なので、先に言語を決めると、合わないと分かったときに作り直しになりやすい。</p>
      <ol class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">1</span>
            <p class="mt-3 font-bold text-white">何を作るか</p>
            <p class="mt-1 text-sm text-slate-300">ジャンルとアプリ案、必要な機能（AI・通信・ログイン・課金など）。ここで後の選択の大半が決まる。</p>
            <a href="#ideas" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ アプリのアイデア集</a>
          </li>
          <li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">2</span>
            <p class="mt-3 font-bold text-white">誰が使うか</p>
            <p class="mt-1 text-sm text-slate-300">自分用か多くの人向けか。対象は iOS・Android・両方のどれか。</p>
            <a href="#apptypes" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ アプリの種類・目的別</a>
          </li>
          <li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">3</span>
            <p class="mt-3 font-bold text-white">自分の条件</p>
            <p class="mt-1 text-sm text-slate-300">今使える言語と、優先したいこと（早く作る・性能・見た目）。</p>
            <a href="#finder" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ ステップで決める</a>
          </li>
          <li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">4</span>
            <p class="mt-3 font-bold text-white">言語とフレームワーク</p>
            <p class="mt-1 text-sm text-slate-300">1〜3 から決まる。ネイティブかデュアル（Flutter・React Native など）か。</p>
            <a href="#dual" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ ネイティブ vs デュアル</a>
          </li>
          <li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">5</span>
            <p class="mt-3 font-bold text-white">データの置き場所</p>
            <p class="mt-1 text-sm text-slate-300">端末内 DB・クラウド・自作 API のどれか。API を作るならサーバーの言語も。</p>
            <a href="#db" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ DB・バックエンド</a>
          </li>
          <li class="relative rounded-2xl border border-white/10 bg-white/5 p-5">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-amber-300 text-sm font-bold text-slate-900">6</span>
            <p class="mt-3 font-bold text-white">状態管理と設計</p>
            <p class="mt-1 text-sm text-slate-300">言語と規模から決まる。小さく始めて、育ったら分割する。</p>
            <a href="#state" class="mt-3 inline-block text-xs text-sky-300 hover:underline">→ 状態管理</a>
          </li>
      </ol>
      <p class="mt-3 text-xs text-slate-500">上から順に、前で決めたことが後の選択肢を絞る。ページ先頭の「ステップで決める」もこの順番で質問し、まとめ → 言語・設計 → ファイル構成 → 状態管理 → 端末内 DB → クラウド → API の順に結果を出す。設計・ファイル構成は<a href="#codearch" class="text-sky-300 hover:underline">こちら</a>。</p>

      <div class="mt-6 grid gap-4 md:grid-cols-2">
        <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p class="font-semibold text-white">例：先に決めたことが後を決める</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-300">
            <li>・Swift に決めた後で「Android でも出したい」と分かる → 作り直しか Flutter への乗り換え</li>
            <li>・「AI でイラスト生成」と決まる → API とクラウドがほぼ必須、サーバー側は Python が有力</li>
            <li>・「個人用の TODO」と決まる → 端末内 DB で十分、設計は MV か 1 ファイル構成</li>
          </ul>
        </div>
        <div class="rounded-2xl border border-amber-300/30 bg-amber-300/5 p-5">
          <p class="font-semibold text-white">例外：言語を先に決めてよい場合</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-300">
            <li>・<b>言語を学ぶのが目的</b>：その言語で作りやすい小さなアプリを選ぶ（1 ファイル構成から始めるなど）</li>
            <li>・<b>チームや会社で言語が決まっている</b>：その中で作れるものを考える</li>
            <li>・<b>得意な言語があり、早く出したい</b>：慣れた言語が速い。ただし対象 OS と機能に合うかは先に確認</li>
          </ul>
        </div>
      </div>
      <p class="mt-4 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300">💡 最初から全部を決め切らない。設計は MV か MVVM で小さく始め、機能が増えたらクリーンアーキテクチャへ。DB も端末内や Firebase・Supabase で動かし、必要になったら移行する。</p>
    </section>

    <section id="ideas">
      <h2 class="text-2xl font-bold text-white">どんなアプリを作る？ アイデア集</h2>
      <p class="mt-2 text-slate-400">ジャンルだけではイメージしにくいので、具体的なアプリ案を ${appIdeas.length} 個並べました。気になるものの「この内容で診断」を押すと、下の診断にそのまま反映されます。</p>
      <div class="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
        ${(['小規模', '中規模', '拡張'] as Scale[]).map((sc) => `<span class="flex items-center gap-1.5"><span class="rounded-full px-2 py-0.5 ring-1 ${scaleStyle[sc]}">${sc}</span>${scaleNote[sc]}</span>`).join('')}
      </div>
      <div class="mt-6 rounded-2xl border border-amber-300/30 bg-amber-300/5 p-4">
        <p class="text-sm font-semibold text-amber-100">自分の条件で絞り込む</p>
        <p class="mt-0.5 text-xs text-slate-400">開発者レベル・AI の知識・作り方・目的・規模・入れる機能で、作るアプリの候補が切り替わります。</p>
        <div data-profile class="mt-3"></div>
      </div>
      <div id="idea-tabs" class="mt-6 flex flex-wrap gap-2"></div>
      <div class="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
        <p class="text-xs text-slate-400">🏗️ 設計パターンで絞り込む（その設計に向くアプリだけをカテゴリ別に表示）</p>
        <div id="idea-patterns" class="mt-2 flex flex-wrap gap-2"></div>
      </div>
      <div id="idea-grid" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>

    <section id="apptypes">
      <h2 class="text-2xl font-bold text-white">作るアプリの種類・目的で選ぶ</h2>
      <p class="mt-2 text-slate-400">言語の流行より、「何を作るか」「誰が使うか」で最適解は大きく変わります。</p>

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
      <div class="mt-6 overflow-x-auto rounded-2xl border border-white/10">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead class="bg-white/5 text-slate-400">
            <tr>
              <th class="px-4 py-3 font-medium">アプリの種類</th>
              <th class="px-4 py-3 font-medium">👤 個人で使う</th>
              <th class="px-4 py-3 font-medium">🌏 多くの人に公開</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            ${appTypes
              .map(
                (t) => `
              <tr>
                <td class="px-4 py-4 align-top"><p class="font-semibold text-white">${t.icon} ${t.label}</p><p class="mt-1 text-xs text-slate-500">${t.examples}</p></td>
                <td class="px-4 py-4 align-top"><p class="font-semibold text-emerald-300">${t.personal.pick}</p><p class="mt-1 text-xs text-slate-400">${t.personal.why}</p></td>
                <td class="px-4 py-4 align-top"><p class="font-semibold text-sky-300">${t.public.pick}</p><p class="mt-1 text-xs text-slate-400">${t.public.why}</p></td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>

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
      <div class="mt-6 rounded-2xl border border-purple-400/30 bg-purple-500/10 p-5 text-sm text-purple-100">
        <span class="font-semibold">注目株：</span>Kotlin Multiplatform（KMP）。ロジックを Kotlin で共有しつつ UI はネイティブにできるため、Android チームが iOS に広げる手段として採用が増えています。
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
      <p class="mt-2 text-sm text-slate-400">●の数は 5 段階の目安です。</p>
      <div class="mt-6 overflow-x-auto rounded-2xl border border-white/10">
        <table class="w-full min-w-[760px] text-left text-sm">
          <thead class="bg-white/5 text-slate-400">
            <tr>
              <th class="px-4 py-3 font-medium">フレームワーク</th>
              <th class="px-4 py-3 font-medium">描画の仕組み</th>
              ${Object.values(ratingLabel).map((l) => `<th class="px-3 py-3 text-center font-medium">${l}</th>`).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            ${frameworks.map(frameworkRow).join('')}
          </tbody>
        </table>
      </div>

      <div class="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        ${frameworks
          .slice(0, 3)
          .map(
            (f) => `
          <div class="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5">
            <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${f.accent}"></div>
            <p class="font-bold text-white">${f.name} <span class="text-xs font-normal text-slate-400">(${f.language} / ${f.by})</span></p>
            <dl class="mt-3 space-y-2 text-sm">
              <div><dt class="text-xs text-slate-500">共有できる範囲</dt><dd class="text-slate-200">${f.sharing}</dd></div>
              <div><dt class="text-xs text-slate-500">向いているケース</dt><dd class="text-slate-200">${f.bestFor}</dd></div>
              <div><dt class="text-xs text-slate-500">採用例</dt><dd class="text-slate-200">${f.adopters}</dd></div>
            </dl>
          </div>`,
          )
          .join('')}
      </div>

      <div class="mt-6 rounded-2xl border border-sky-400/30 bg-sky-500/10 p-5 text-sm text-sky-100">
        <span class="font-semibold">勢力図：</span>デュアルプラットフォームは Flutter と React Native の 2 強。Stack Overflow 開発者調査（2024）でも両者はほぼ同水準の利用率（いずれも約 8〜9%）です。そこに「UI はネイティブのまま共有したい」需要で Kotlin Multiplatform が追い上げている、という構図です。
      </div>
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
      <div data-lib-slot class="mt-6"></div>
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
      ${bkPanelHtml('使うものにチェックすると、その候補だけ表示します（「ステップで決める」の ⑧ と共通）')}
      <div data-bk-show="local cloud">
        <div id="db-filters" class="mt-6 flex flex-wrap gap-2"></div>
        <div id="db-catalog" class="mt-6 grid gap-8 lg:grid-cols-2"></div>
      </div>
      <p data-bk-hide="local cloud" class="mt-6 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-500">💾「端末内 DB を使う」か「クラウドを使う」にチェックすると、DB・バックエンドの候補を表示します。</p>

      <div data-bk-show="cloud">
      <h3 class="mt-14 text-xl font-bold text-white">AWS / Azure / GCP で構築する場合の構成パターン</h3>
      <p class="mt-2 text-sm text-slate-400">3 大クラウドで自前構築するときのトレンドの構成です。クラウドとパターンを選ぶと構成図が表示されます。</p>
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
      ${bkPanelHtml('「独自 API（サーバー）を作る」にチェックすると表示します（「ステップで決める」の ⑧ と共通）')}
      <p data-bk-hide="api" class="mt-6 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-500">🔌「独自 API（サーバー）を作る」にチェックすると、API の言語・フレームワークを表示します。BaaS（Firebase など）や端末内だけで作るなら、独自 API は不要です。</p>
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

function frameworkRow(f: Framework): string {
  return `
    <tr class="hover:bg-white/5">
      <td class="px-4 py-3"><p class="font-semibold text-white">${f.name}</p><p class="text-xs text-slate-400">${f.language}</p></td>
      <td class="px-4 py-3 text-slate-300">${f.rendering}</td>
      ${Object.values(f.ratings).map((r) => `<td class="px-3 py-3 text-center text-xs">${dots(r)}</td>`).join('')}
    </tr>`
}

/** ⑤ のチェック。診断・DB・API セクションで同じものを使い、どこで押しても全体に反映 */
function bkButtonsHtml(): string {
  return `
    <div class="flex flex-wrap gap-2">
      ${[
        ['local', '📱 端末内 DB を使う', 'オフラインで使う・端末に保存する'],
        ['cloud', '☁️ クラウドを使う', 'Firebase などの BaaS や AWS / Azure / GCP。端末間で同期・共有'],
        ['api', '🔌 独自 API（サーバー）を作る', '自分でサーバーのコードを書く。データはクラウドの DB に置く'],
      ]
        .map(
          ([k, label, desc]) => `<button type="button" data-bk="${k}" title="${desc}" class="bk flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10"><span class="bk-box inline-flex h-4 w-4 items-center justify-center rounded border border-white/40 text-[10px]"></span>${label}<span class="bk-rec rounded-full bg-emerald-400/20 px-1.5 text-[10px] text-emerald-200" hidden>⭐ おすすめ</span></button>`,
        )
        .join('')}
    </div>
    <p class="bk-note mt-2 text-xs text-slate-500"></p>`
}

function bkPanelHtml(title: string): string {
  return `
    <div class="mt-6 rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
      <p class="mb-3 text-sm font-semibold text-sky-100">${title}</p>
      ${bkButtonsHtml()}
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
/** ジャンルごとの候補（条件にぴったりの案 + 5 件に満たなければ調整して作れる案） */
const ideaPool = (t: AppType): AppIdea[] => candidatesFor(t, profile).map((c) => c.idea)

function renderProfiles(): void {
  document.querySelectorAll<HTMLDivElement>('[data-profile]').forEach((el) => {
    el.innerHTML = profileHtml(profile, { noGoal: el.hasAttribute('data-profile-nogoal') })
  })
}
document.querySelectorAll<HTMLDivElement>('[data-profile]').forEach((el) =>
  el.addEventListener('click', (e) => {
    const next = handleProfileClick(e.target as HTMLElement, profile)
    if (!next) return
    profile = next
    renderProfiles()
    renderIdeas()
    // アイデア集で「目的」を変えたら ④ にも反映
    if (purposeOf(profile.goal)) answers.purpose = purposeOf(profile.goal)
    // 条件でアプリ案の候補が変わる。選んでいた案が候補から外れたら選び直してもらう
    if (answers.idea && answers.appType && !ideaPool(answers.appType as AppType).some((i) => i.id === answers.idea)) delete answers.idea
    renderFinder()
  }),
)

let ideaTab: AppType | 'all' = 'all'
const ideaTabsEl = document.querySelector<HTMLDivElement>('#idea-tabs')!
const ideaGridEl = document.querySelector<HTMLDivElement>('#idea-grid')!

let ideaPattern: Pattern | 'all' = 'all'
const ideaPatternsEl = document.querySelector<HTMLDivElement>('#idea-patterns')!
const patternName = (p: Pattern) => patterns.find((x) => x.id === p)!.name

function ideaCard(c: Candidate): string {
  const i = c.idea
  const type = appTypes.find((t) => t.id === i.type)!
  return `
      <article class="relative flex flex-col overflow-hidden rounded-2xl border ${c.exact ? 'border-white/10 bg-white/5' : 'border-dashed border-orange-300/40 bg-orange-300/5'} p-5">
        ${
          c.exact
            ? isActive(profile) || ideaPattern !== 'all'
              ? '<span class="absolute right-3 top-3 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">✓ 条件にぴったり</span>'
              : ''
            : '<span class="absolute right-3 top-3 rounded-full bg-orange-300/20 px-2 py-0.5 text-[10px] font-semibold text-orange-200">🧩 条件に合わせた派生版</span>'
        }
        <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${type.accent}"></div>
        <div class="flex items-start gap-2">
          <p class="text-3xl">${i.icon}</p>
          <span class="mt-1 rounded-full px-2 py-0.5 text-xs ring-1 ${scaleStyle[i.scale]}">${i.scale}</span>
        </div>
        <h3 class="mt-2 font-bold text-white">${variantName(c)}</h3>
        <p class="text-xs text-slate-500">${type.icon} ${type.label}${i.ai ?? type.ai ? '・🧠 AI 使用' : ''}</p>
        <p class="mt-2 text-sm text-slate-300">${i.desc}</p>
        <p class="mt-2 flex-1 text-xs text-sky-200/80">💡 ${i.hint}</p>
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
        <p class="mt-2 text-[11px] text-amber-200/80">🏗️ 向く設計：${suitedPatterns(i).map(patternName).join('・')}</p>
        <button type="button" data-try-idea="${i.id}" class="mt-4 self-start rounded-full bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-200 ring-1 ring-sky-400/40 transition hover:bg-sky-400/30">このアプリで決める →</button>
      </article>`
}

/** 設計パターンでの絞り込みも「外れた理由と調整」として扱う */
function patternCheck(i: AppIdea): { why: string; fix: string } | null {
  if (ideaPattern === 'all' || suitedPatterns(i).includes(ideaPattern)) return null
  const name = patternName(ideaPattern)
  const fix =
    ideaPattern === 'single' ? '1 ファイルに収まるよう、中核の 1 画面だけにする'
      : ideaPattern === 'clean' || ideaPattern === 'ddd' ? `業務ルール・データ層を増やして、${name}で分ける意味がある規模にする`
        : `規模を調整して${name}で作る`
  return { why: `${name}に向く規模ではない`, fix }
}

function renderIdeas(): void {
  const pools = new Map(appTypes.map((t) => [t.id, candidatesFor(t.id, profile, patternCheck)]))
  const shown = (t: AppType | 'all') => (t === 'all' ? [...pools.values()].reduce((n, c) => n + c.length, 0) : pools.get(t)!.length)
  const filtering = isActive(profile) || ideaPattern !== 'all'
  const tabs: [AppType | 'all', string][] = [
    ['all', `すべて <span class="text-[10px] opacity-60">${shown('all')}</span>`],
    ...appTypes.map((t): [AppType, string] => [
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
  ideaPatternsEl.innerHTML = [['all', '指定なし'] as const, ...patterns.map((p) => [p.id, `${p.name}（${ideasForPattern(p.id).length}）`] as const)]
    .map(
      ([id, label]) => `<button type="button" data-idea-pattern="${id}" class="rounded-full px-3 py-1 text-xs transition ${
        id === ideaPattern ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
      }">${label}</button>`,
    )
    .join('')

  // ジャンルごとに必ず 5 件以上。ぴったりの案を先に、調整して作れる案を後に
  ideaGridEl.innerHTML = appTypes
    .filter((t) => ideaTab === 'all' || t.id === ideaTab)
    .map((t) => {
      const items = pools.get(t.id)!
      const exact = items.filter((c) => c.exact)
      const near = items.filter((c) => !c.exact)
      const sorted = profile.goal === 'portfolio' ? [...exact].sort((a, b) => portfolioScore(b.idea) - portfolioScore(a.idea)) : exact
      return `
      <h3 class="mt-4 text-lg font-bold text-white first:mt-0 sm:col-span-2 lg:col-span-3">${t.icon} ${t.label} <span class="text-sm font-normal text-slate-500">${
        filtering
          ? `条件に合う案 ${items.length} 件（${[exact.length ? `そのまま ${exact.length} 件` : '', near.length ? `派生版 ${near.length} 件` : ''].filter(Boolean).join('・')}）`
          : `${items.length} 件`
      }</span></h3>
      ${[...sorted, ...near].map(ideaCard).join('')}`
    })
    .join('')
}

document.querySelector('#ideas')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const pat = el.closest<HTMLButtonElement>('[data-idea-pattern]')
  if (pat) {
    ideaPattern = pat.dataset.ideaPattern as Pattern | 'all'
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
    renderFinder()
    document.querySelector('#result')!.scrollIntoView({ behavior: 'smooth', block: 'start' })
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

/** ④ 目的から「誰が使うか」を決める（趣味・ポートフォリオは個人用、公開・収益化はストア公開） */
const purposeOf = (g: Goal): Purpose | undefined => (g === 'any' ? undefined : g === 'hobby' || g === 'portfolio' ? 'personal' : 'public')

/** ⑤ データの保存とサーバー：チェックしたものだけ結果に出す */
const backend = { local: false, cloud: false, api: false }
/** 独自 API はサーバー側の DB（クラウド）が必須なので、API にチェックがある間はクラウドも必ずオン */
function syncBackend(): void {
  if (backend.api) backend.cloud = true
  answers.api = backend.api ? 'yes' : 'no'
}
syncBackend()

/** ⑧ のおすすめ（アプリ案と ① の機能から判定）。自分で押すまでは自動でおすすめに合わせる */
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
  if (bkAuto && bkRec && (backend.local !== bkRec.local || backend.cloud !== bkRec.cloud || backend.api !== bkRec.api)) {
    backend.local = bkRec.local
    backend.cloud = bkRec.cloud
    backend.api = bkRec.api
    syncBackend()
    renderDbCatalog()
  }
}

/** チェックの見た目と、チェックに応じたセクションの表示・非表示 */
function paintBackend(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-bk]').forEach((b) => {
    const k = b.dataset.bk as keyof typeof backend
    const on = backend[k]
    b.classList.toggle('bg-sky-400', on)
    b.classList.toggle('text-slate-900', on)
    b.classList.toggle('font-semibold', on)
    b.classList.toggle('opacity-70', k === 'cloud' && backend.api)
    b.querySelector('.bk-box')!.textContent = on ? '✓' : ''
    const rec = b.querySelector<HTMLElement>('.bk-rec')!
    rec.hidden = !bkRec?.[k]
  })
  const differs = bkRec && (backend.local !== bkRec.local || backend.cloud !== bkRec.cloud || backend.api !== bkRec.api)
  const recNote = bkRec
    ? bkAuto
      ? `<span class="text-emerald-300">⭐ アプリ案と機能からおすすめを選びました（${bkRec.why.join('、')}）。変えても大丈夫です。</span><br>`
      : differs
        ? `<span class="text-amber-200">⭐ おすすめ：${bkRec.why.join('、')}</span> <button type="button" data-bk-reset class="ml-1 rounded-full border border-white/20 px-2 py-0.5 text-[11px] hover:bg-white/10">おすすめに戻す</button><br>`
        : ''
    : ''
  const note = backend.api
    ? '独自 API を作るため、データはクラウドの DB に置きます（クラウドは外せません）。'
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
const standaloneArch: ArchState = { cloud: 'AWS', patternId: bestPattern('AWS', null).id }

function renderStandaloneArch(): void {
  standaloneEl.innerHTML = archHtml(standaloneArch, null)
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

standaloneEl.addEventListener('click', (e) => {
  if (handleArchClick(e.target as HTMLElement, standaloneArch, null)) renderStandaloneArch()
})

renderStandaloneArch()

// ---------- 状態管理（単独で閲覧） ----------

// アプリ開発に絞るため Web / PWA は出さない
const stateTabs: StateStack[] = ['flutter', 'rn', 'swiftui', 'compose', 'kmp', 'unity', 'godot']
const stateStandaloneEl = document.querySelector<HTMLDivElement>('#state-standalone')!
let stateStandalone: StateState = initState(['flutter'], 'dynamic')

function renderStateStandalone(): void {
  stateStandaloneEl.innerHTML = stateHtml(stateStandalone, stateTabs)
}

stateStandaloneEl.addEventListener('click', (e) => {
  const next = handleStateClick(e.target as HTMLElement, stateStandalone)
  if (next) {
    stateStandalone = next
    renderStateStandalone()
  }
})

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

function renderCaStandalone(): void {
  caStandaloneEl.innerHTML = caHtml(caStandalone, featureName(null), stateTabs)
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
let apiStandalone: ApiState = initialApi(null)

function renderApiStandalone(): void {
  apiStandaloneEl.innerHTML = apiHtml(apiStandalone, null, null)
}

apiStandaloneEl.addEventListener('click', (e) => {
  const next = handleApiClick(e.target as HTMLElement, apiStandalone)
  if (next) {
    apiStandalone = next
    renderApiStandalone()
  }
})

renderApiStandalone()

// ---------- 診断結果：DB 候補の選択 ----------

/** 選んだ候補の id。診断の回答が変わったら先頭候補に戻す */
const selectedDb: Record<DbKind, string | null> = { local: null, cloud: null }

function dbDetail(o: DbOption): string {
  return `
    <div class="mt-3 grid gap-3 rounded-xl bg-black/20 p-4 text-sm sm:grid-cols-2">
      <ul class="space-y-1">${o.pros.map((t) => `<li class="flex gap-2"><span class="text-emerald-400">＋</span>${t}</li>`).join('')}</ul>
      <ul class="space-y-1">${o.cons.map((t) => `<li class="flex gap-2"><span class="text-rose-400">−</span>${t}</li>`).join('')}</ul>
      <p class="text-xs text-slate-400 sm:col-span-2">💰 ${o.cost}</p>
    </div>`
}

function candidateList(kind: DbKind, list: DbCandidate[]): string {
  return `
    <div>
      <h4 class="text-sm font-semibold text-slate-300">${kindLabel[kind]}</h4>
      <div class="mt-3 space-y-3">
        ${list
          .map((c) => {
            const on = selectedDb[kind] === c.option.id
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
/** 診断結果で「AWS / Azure / GCP」系のクラウドを選んだときの構成選択 */
let finderArch: ArchState | null = null
let finderArchSource = ''
/** 診断で「API を作る」を選んだときの API 構成 */
let finderApi: ApiState | null = null
/** 診断結果の状態管理の選択 */
let finderState: StateState | null = null
/** 診断結果の設計パターン・ファイル構成 */
let finderCa: CaState | null = null
/** 決めた内容のまとめ（モーダル用） */
let summary: Summary | null = null
const skillLabel: Record<string, string> = { none: '特になし', web: 'TypeScript / React（React Native）', dart: 'Dart / Flutter', kotlin: 'Kotlin / Java', swift: 'Swift', csharp: 'C# / Unity', python: 'Python', go: 'Go', rust: 'Rust' }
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
    <div class="rounded-xl border border-white/10 bg-white/5 p-4">
      <p class="mb-3 text-sm font-semibold text-slate-300">③ 具体的にはどんなアプリ？ <span class="font-normal text-slate-500">（任意。選ばない場合は先頭の案で判定します。${isActive(profile) ? '① の条件で絞り込み中。🧩 は条件に合わせた派生版' : '① で条件を入れると候補が絞られます'}）</span></p>
      <div class="flex flex-wrap gap-2">
        ${candidatesFor(answers.appType as AppType, profile)
          .map(
            (c) => `<button type="button" data-q="idea" data-v="${c.idea.id}" class="choice rounded-full border ${c.exact ? 'border-white/15' : 'border-dashed border-orange-300/40'} px-3 py-1.5 text-sm transition hover:bg-white/10">${c.exact ? '' : '🧩 '}${c.idea.icon} ${c.idea.name} <span class="ml-1 text-[10px] text-slate-400">${c.idea.scale}</span></button>`,
          )
          .join('')}
      </div>
    </div>`
}

function renderFinder(): void {
  renderIdeaOptions()
  applyBackendRec()
  paintBackend()
  document.querySelectorAll<HTMLButtonElement>('#finder [data-goal]').forEach((b) => {
    const on = profile.goal === b.dataset.goal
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

  // ⑥：対象 OS で使えない得意分野は選べない
  const blockedNotes: string[] = []
  document.querySelectorAll<HTMLButtonElement>('#finder [data-q=skill]').forEach((b) => {
    const why = skillBlocked(answers.target as Target | undefined, b.dataset.v as Skill)
    b.disabled = Boolean(why)
    b.title = why ?? ''
    b.classList.toggle('line-through', Boolean(why))
    b.classList.toggle('opacity-40', Boolean(why))
    b.classList.toggle('cursor-not-allowed', Boolean(why))
    if (why) blockedNotes.push(why)
  })
  document.querySelector('#skill-note')!.textContent = blockedNotes.length
    ? `選べないもの：${blockedNotes.join('。')}。`
    : answers.target === 'both'
      ? '「特になし」の場合は、1 つのコードで両 OS に出せるクロスプラットフォームから選びます。'
      : answers.target
        ? `「特になし」の場合は、${answers.target === 'ios' ? 'iOS 公式の Swift + SwiftUI' : 'Android 公式の Kotlin + Jetpack Compose'}をおすすめします。`
        : ''

  // ⑦ は両 OS に出すとき（ゲーム・自動化以外）だけ聞く
  const need = needs(answers)
  ;(document.querySelector('#q-priority') as HTMLElement).hidden = !need.priority

  if (!isComplete(answers)) {
    resultEl.innerHTML = `<p class="text-sm text-slate-500">選択待ち…</p>`
    return
  }
  const full: Answers = { ...answers, priority: answers.priority ?? 'speed' }
  const r = recommend(full)
  const ideaId = full.idea ?? ideaPool(full.appType as AppType)[0]?.id ?? ideasOf(full.appType as AppType)[0].id
  const chosenIdea = findIdea(ideaId)!

  // 回答が変わったら選択を各リストの先頭（第一候補）に戻す
  const key = JSON.stringify({ full, ideaId })
  const fresh = key !== lastKey
  if (fresh) {
    lastKey = key
    finderArch = null
    finderApi = full.api === 'yes' ? initialApi(full) : null
    finderCombo = comboFor(chosenIdea.type, ideaId, full.target as ComboState['target'], preferredStack(r.stack, full.target))
    finderState = initState([finderCombo.stack], guessComplexity(full))
    finderCa = { ...initCa([finderCombo.stack], guessScale(full, finderState.complexity === 'dynamic')), pattern: finderCombo.pattern }
  }
  const combo = finderCombo!
  const db0 = recommendDb(full, dbStackOf[combo.stack])
  if (fresh) {
    selectedDb.local = null
    selectedDb.cloud = null
  }
  // クラウドにチェックがあるときは「クラウドなし」の候補は出さない
  // 「標準のみ」のときは第三者の端末内 DB を出さない
  const db = {
    local: db0.local.filter((c) => !standardOnly() || !thirdPartyLocal.has(c.option.id)),
    cloud: db0.cloud.filter((c) => c.option.id !== 'none'),
  }

  // チェックの切り替えで、選択中の候補が一覧にないときは先頭の候補にする
  if (!db.local.some((c) => c.option.id === selectedDb.local)) selectedDb.local = db.local[0]?.option.id ?? null
  if (!db.cloud.some((c) => c.option.id === selectedDb.cloud)) selectedDb.cloud = db.cloud[0]?.option.id ?? null

  // AWS / Azure / GCP 系を選んでいれば構成パターンを出す
  const entry = selectedDb.cloud ? archEntry[selectedDb.cloud] : undefined
  if (!entry) {
    finderArch = null
  } else if (!finderArch || finderArchSource !== selectedDb.cloud) {
    finderArch = { cloud: entry.cloud, patternId: entry.patternId ?? bestPattern(entry.cloud, full).id }
  }
  finderArchSource = selectedDb.cloud ?? ''
  const archPattern = finderArch ? archPatterns.find((p) => p.id === finderArch!.patternId) : undefined
  const name = (kind: DbKind) => dbOptions.find((o) => o.id === selectedDb[kind])?.name ?? '—'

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
          goalLabel: profile.goal === 'any' ? '—' : goalInfo[profile.goal].label,
          targetLabel: { ios: 'iOS だけ', android: 'Android だけ', both: 'iOS と Android の両方' }[full.target],
          skillLabel: skillLabel[full.skill],
          priorityLabel: needs(full).priority ? priorityLabel[full.priority] : null,
          recommended: r.pick,
          combo,
          ca: finderCa,
          feature: featureName(full),
          state: finderState,
          standardOnly: standardOnly(),
          backend: { ...backend },
          localName: name('local'),
          cloudName: name('cloud'),
          archName: archPattern ? `${archPattern.cloud} ${archPattern.name}` : null,
          apiName: finderApi ? apiSummary(finderApi) : null,
          profileActive: isActive(profile),
          plan: planFor(chosenIdea, profile),
        })
      : null
  const openBtn = (label: string, extra = '') =>
    `<button type="button" data-open-summary class="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 ${extra}">${label}</button>`

  resultEl.innerHTML = `
    <div class="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm font-semibold text-emerald-300">あなたの構成 <span class="font-normal text-emerald-100/60">（下の各項目で変えると、ここも更新されます）</span></p>
        ${summary ? openBtn('決めた内容をまとめて見る') : ''}
      </div>
      <dl class="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <div><dt class="text-xs text-slate-400">作るアプリ</dt><dd class="mt-0.5 font-semibold text-white">${(() => {
          return `${chosenIdea.icon} ${chosenIdea.name}`
        })()}</dd></div>
        <div><dt class="text-xs text-slate-400">目的</dt><dd class="mt-0.5 font-semibold text-white">${profile.goal === 'any' ? '—' : goalInfo[profile.goal].label}</dd></div>
        <div><dt class="text-xs text-slate-400">対象 OS</dt><dd class="mt-0.5 font-semibold text-white">${{ ios: 'iOS だけ', android: 'Android だけ', both: 'iOS と Android の両方' }[full.target]}</dd></div>
        <div><dt class="text-xs text-slate-400">今の得意分野</dt><dd class="mt-0.5 font-semibold text-white">${skillLabel[full.skill]}</dd></div>
        ${needs(full).priority ? `<div><dt class="text-xs text-slate-400">重視すること</dt><dd class="mt-0.5 font-semibold text-white">${priorityLabel[full.priority]}</dd></div>` : ''}
        <div><dt class="text-xs text-slate-400">言語・フレームワーク</dt><dd class="mt-0.5 font-semibold text-white">${stackLabel[combo.stack]}${combo.stack === preferredStack(r.stack, full.target) ? '' : '<span class="ml-1 text-xs font-normal text-slate-400">（おすすめから変更）</span>'}</dd></div>
        ${finderCa ? `<div><dt class="text-xs text-slate-400">設計・ファイル構成</dt><dd class="mt-0.5 font-semibold text-white">${caSummary(finderCa)}</dd></div>` : ''}
        ${finderState ? `<div><dt class="text-xs text-slate-400">状態管理</dt><dd class="mt-0.5 font-semibold text-white">${stateSummary(finderState)}</dd></div>` : ''}
        ${finderApi && backend.api ? `<div><dt class="text-xs text-slate-400">API</dt><dd class="mt-0.5 font-semibold text-white">${apiSummary(finderApi)}</dd></div>` : ''}
        ${backend.local ? `<div><dt class="text-xs text-slate-400">端末内 DB${backend.api ? '（キャッシュ）' : ''}</dt><dd class="mt-0.5 font-semibold text-white">${name('local')}</dd></div>` : ''}
        ${backend.cloud ? `<div><dt class="text-xs text-slate-400">クラウド・バックエンド</dt><dd class="mt-0.5 font-semibold text-white">${name('cloud')}</dd></div>` : ''}
        ${!backend.local && !backend.cloud ? `<div><dt class="text-xs text-slate-400">データ保存</dt><dd class="mt-0.5 font-semibold text-slate-400">なし（画面だけで完結）</dd></div>` : ''}
        ${
          archPattern && backend.cloud
            ? `<div><dt class="text-xs text-slate-400">クラウド構成</dt><dd class="mt-0.5 font-semibold text-white"><span class="${cloudStyle[archPattern.cloud].text}">${archPattern.cloud}</span> ${archPattern.name}</dd></div>`
            : ''
        }
      </dl>
    </div>

    <div class="mt-8 rounded-2xl bg-sky-400/10 p-6 ring-1 ring-sky-400/40">
      <p class="text-sm text-sky-300">診断のおすすめ</p>
      <p class="mt-1 text-2xl font-bold text-white">${r.pick}</p>
      <p class="mt-2 text-slate-300">${r.reason}</p>
      <ul class="mt-4 space-y-1.5 border-t border-white/10 pt-4 text-sm text-slate-400">
        ${r.notes.map((n) => `<li class="flex gap-2"><span>⚠️</span>${n}</li>`).join('')}
      </ul>
    </div>

    <div class="mt-8 rounded-2xl border border-amber-300/30 bg-slate-950/40 p-6">
      <h3 class="text-lg font-bold text-white">言語と設計パターンを決める</h3>
      <p class="mt-1 text-sm text-slate-400">「${chosenIdea.icon} ${chosenIdea.name}」${full.idea ? '' : '（③ 未選択のため先頭の案）'}を${{ ios: 'iOS', android: 'Android', both: '両 OS' }[full.target]}向けに作る前提で判定しました。おすすめの言語を初期選択しています。<b class="text-slate-200">ここで言語や設計を変えると、下の状態管理・ファイル構成・DB・API も合わせて変わります。</b></p>
      <div class="mt-4">${comboDecideHtml(combo)}</div>
      ${isActive(profile) ? `<div class="mt-4">${planHtml(chosenIdea, profile)}</div>` : ''}
    </div>

    ${
      finderCa
        ? `<div class="mt-8 rounded-2xl border border-amber-300/30 bg-slate-950/40 p-6">
        <h3 class="text-lg font-bold text-white">設計パターンとファイル構成を選ぶ</h3>
        <p class="mt-1 text-sm text-slate-400">回答から「${{ small: '小規模', medium: '中規模', large: '大規模' }[finderCa.scale]}」と推定しました。構成例の機能名は作るアプリに合わせています。</p>
        <div class="mt-4">${caHtml(finderCa, featureName(full))}</div>
      </div>`
        : ''
    }

    ${
      finderState
        ? `<div class="mt-8 rounded-2xl border border-fuchsia-400/30 bg-slate-950/40 p-6">
        <h3 class="text-lg font-bold text-white">状態管理を選ぶ</h3>
        <p class="mt-1 text-sm text-slate-400">回答から「${finderState.complexity === 'static' ? '静的' : '動的'}なアプリ」と推定しました。切り替えるとおすすめが変わります。</p>
        <div class="mt-4">${libToggleHtml()}</div>
        <div class="mt-4">${stateHtml(finderState)}</div>
        ${summary ? `<div class="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4"><p class="text-sm text-slate-300">言語・設計・状態管理まで決まりました。</p>${openBtn('ここまでの内容をまとめて見る')}</div>` : ''}
      </div>`
        : ''
    }

    ${
      backend.local || backend.cloud
        ? `<div class="mt-8">
      <h3 class="text-lg font-bold text-white">データ保存の候補 <span class="text-sm font-normal text-slate-400">（クリックで選択・詳細表示）</span></h3>
      <div class="mt-4 grid gap-6 ${backend.local && backend.cloud ? 'lg:grid-cols-2' : ''}">
        ${
          backend.local
            ? db.local.length
              ? candidateList('local', db.local)
              : `<div><h4 class="text-sm font-semibold text-slate-300">${kindLabel.local}</h4><p class="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">🧱 このフレームワークには標準（公式）の端末内 DB がありません。追加ライブラリが必要です（状態管理の欄の「📦 ライブラリ」で「ライブラリも使う」）。</p></div>`
            : ''
        }
        ${backend.cloud ? candidateList('cloud', db.cloud) : ''}
      </div>
    </div>`
        : `<p class="mt-8 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-500">💾 データ保存・クラウド・独自 API の候補は、⑧ でチェックすると表示されます。</p>`
    }

    ${
      finderArch && backend.cloud
        ? `<div class="mt-8 rounded-2xl border border-white/15 bg-slate-950/40 p-6">
        <h3 class="text-lg font-bold text-white">クラウド構成を選ぶ <span class="text-sm font-normal text-slate-400">（AWS / Azure / GCP を切り替えて比較できます）</span></h3>
        <div class="mt-4">${archHtml(finderArch, full)}</div>
      </div>`
        : ''
    }

    ${
      finderApi && backend.api
        ? `<div class="mt-8 rounded-2xl border border-emerald-400/30 bg-slate-950/40 p-6">
        <h3 class="text-lg font-bold text-white">API の言語・フレームワークを選ぶ</h3>
        <p class="mt-1 text-sm text-slate-400">独自 API を作るので、データはサーバー側の DB（クラウド）に置きます。端末内 DB はオフライン用のキャッシュとして使います。</p>
        <div class="mt-4">${apiHtml(finderApi, full, pickText(combo.stack))}</div>
      </div>`
        : ''
    }
`
}

document.querySelector('#finder')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  if (el.closest('[data-open-summary]')) {
    openSummary()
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
      return
    }
  }
  if (finderApi) {
    const next = handleApiClick(el, finderApi)
    if (next) {
      finderApi = next
      renderFinder()
      return
    }
  }
  if (finderArch && isComplete(answers) && handleArchClick(el, finderArch, { ...answers, priority: answers.priority ?? 'speed' })) {
    renderFinder()
    return
  }
  const dbBtn = el.closest<HTMLButtonElement>('[data-db-id]')
  if (dbBtn) {
    selectedDb[dbBtn.dataset.dbKind as DbKind] = dbBtn.dataset.dbId!
    renderFinder()
    return
  }
  const goalBtn = el.closest<HTMLButtonElement>('[data-goal]')
  if (goalBtn) {
    profile = { ...profile, goal: goalBtn.dataset.goal as Goal }
    answers.purpose = purposeOf(profile.goal)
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
  if (key === 'target' && answers.skill && skillBlocked(value as Target, answers.skill as Skill)) delete answers.skill
  if (key === 'idea' && answers.idea === value) {
    delete answers.idea // もう一度押したら選択解除
  } else {
    ;(answers as Record<string, string>)[key] = value
  }
  renderFinder()
})

renderFinder()

// ---------- ライブラリを使う／標準のみ（ページ全体で共通） ----------

function renderLibSlots(): void {
  document.querySelectorAll<HTMLElement>('[data-lib-slot]').forEach((el) => (el.innerHTML = libToggleHtml()))
}
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-lib]')
  if (!btn) return
  setLibMode(btn.dataset.lib as LibMode)
  // 選択中の状態管理がライブラリなら、標準の中から選び直す
  stateStandalone = initState(stateStandalone.stacks, stateStandalone.complexity)
  if (finderState) finderState = initState(finderState.stacks, finderState.complexity)
  renderLibSlots()
  renderStateStandalone()
  renderBasics()
  renderFinder()
})
renderLibSlots()

// ---------- ⑤ データの保存とサーバー（ページ全体で共通） ----------

document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-bk-reset]')) {
    bkAuto = true
    renderFinder()
    renderDbCatalog()
    paintBackend()
    return
  }
  const bk = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-bk]')
  if (!bk) return
  bkAuto = false
  const k = bk.dataset.bk as keyof typeof backend
  if (k === 'cloud' && backend.api) return // API を作る間はクラウドを外せない
  backend[k] = !backend[k]
  syncBackend()
  renderDbCatalog()
  renderFinder()
  paintBackend()
})
paintBackend()
