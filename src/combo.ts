// 組み合わせシミュレーター
// アプリ案 → 対象 OS → フレームワーク（言語）→ 設計パターン の順に選ぶ。
// 前の選択で「選べる / 条件付き / 選べない」が変わり、選べない理由と、その組み合わせで作るメリットを示す。

import { findIdea, ideasOf, type AppIdea, type Scale as IdeaScale } from './appIdeas'
import { appTypes, type AppType } from './appTypes'
import { pairs, patterns, stackFit, type Pattern, type Scale } from './codeArch'
import { stackLabel, type StateStack } from './stateMgmt'
import { basicsSummaryHtml } from './stackBasics'

export type Target = 'ios' | 'android' | 'both'
/** 0: × 選べない / 1: △ 条件付き / 2: ○ 選べる / 3: ◎ 最適 */
export type Lv = 0 | 1 | 2 | 3

export const lvLabel: Record<Lv, string> = { 0: '× 選べない', 1: '△ 条件付き', 2: '○ 選べる', 3: '◎ 最適' }
const lvColor: Record<Lv, string> = { 0: 'text-rose-300', 1: 'text-amber-300', 2: 'text-sky-300', 3: 'text-emerald-300' }

export const targetLabel: Record<Target, string> = { ios: '🍎 iOS だけ', android: '🤖 Android だけ', both: '📱 iOS と Android の両方' }

// アプリ開発に絞るため Web / PWA は候補に入れない
export const comboStacks: StateStack[] = ['flutter', 'rn', 'kmp', 'swiftui', 'compose', 'unity', 'godot']

/**
 * 対象 OS で動かない・使う意味がないもの。調整しても選べない（5 個に満たなくても繰り上げない）
 * KMP は iOS と Android でコードを共有するための仕組みなので、iOS だけなら Swift + SwiftUI を使う
 */
export const osBlocked = (st: StateStack, t: Target) => (st === 'swiftui' && t === 'android') || (st === 'compose' && t === 'ios') || (st === 'kmp' && t === 'ios')

/** フレームワークそのものの長所・短所（どのアプリでも共通） */
const baseMerit: Record<StateStack, { plus: string[]; minus: string[] }> = {
  flutter: { plus: ['1 つのコードで iOS・Android（＋Web）を出せる', 'OS が違っても見た目が完全に同じ'], minus: ['OS 固有の機能はプラグイン頼みで、無ければ Swift / Kotlin を書く', 'アプリサイズがネイティブよりやや大きい'] },
  rn: { plus: ['Web（React / TypeScript）の知識とコードを流用できる', 'Expo で開発・配信が速く、OTA で即時更新もできる'], minus: ['ネイティブモジュールが要る機能で詰まりやすい'] },
  kmp: { plus: ['業務ロジックを共通化しつつ UI はネイティブにもできる', 'Android 開発者の Kotlin 資産をそのまま使える'], minus: ['iOS 側のビルドに Mac・Xcode の知識が要る', 'Flutter / RN より事例・ライブラリが少なめ'] },
  swiftui: { plus: ['iOS の新機能（ウィジェット・Live Activity・App Intents）を初日から使える', '性能・電池効率・操作感が最も iOS らしい'], minus: ['iOS 専用。Android 版は別に作る'] },
  compose: { plus: ['Android の新機能・Google のライブラリを最速で使える', '性能・操作感が最も Android らしい'], minus: ['Android 専用。iOS 版は別に作る'] },
  unity: { plus: ['3D・物理演算・アセットストアが揃い、全プラットフォームに出せる', 'ゲーム向けの広告・課金 SDK の対応が最も多い'], minus: ['アプリサイズが大きく、フォーム・リスト中心の UI は苦手', 'ライセンス条件・料金の確認が必要'] },
  godot: { plus: ['無料・オープンソースで軽量、2D に強い', 'エディタが軽く、小さなゲームを素早く作れる'], minus: ['大規模 3D・広告 SDK などの事例は Unity より少ない'] },
  web: { plus: ['ストア審査なしで URL を送るだけで配布、更新も即時', 'PC のブラウザでもそのまま動く'], minus: ['プッシュ通知・ウィジェット・センサーなど端末機能に制限', 'ストア検索に出ない'] },
}

const has = (id: string, ...ids: string[]) => ids.includes(id)

export interface StackJudge {
  lv: Lv
  /** 判定の理由（このアプリ特有） */
  why: string[]
  plus: string[]
  minus: string[]
}

/** このアプリ × 対象 OS で、このフレームワークを選べるか */
export function judgeStack(i: AppIdea, target: Target, st: StateStack): StackJudge {
  const type = appTypes.find((t) => t.id === i.type)!
  const ai = i.ai ?? type.ai
  const game = i.type === 'game' && i.kind !== 'tool'
  const why: string[] = []
  const plus: string[] = []
  const minus: string[] = []
  let lv: Lv = 2
  // 制約で決まった上限。長所があっても上限は超えない（× は × のまま）
  let ceil: Lv = 3
  const cap = (max: Lv, reason: string) => {
    if (ceil > max) ceil = max
    if (lv > max) lv = max
    why.push(reason)
  }
  const boost = (min: Lv, reason: string) => {
    if (lv === 0) return
    if (lv < min) lv = Math.min(min, ceil) as Lv
    plus.push(reason)
  }

  // ---- 対象 OS ----
  if (st === 'swiftui') {
    if (target === 'android') cap(0, 'SwiftUI は iOS 専用。Android では動かない')
    else if (target === 'both') cap(1, 'iOS 版だけ作れる。Android 版は Kotlin で別に作る（2 本立て）')
    else boost(3, 'iOS だけなら、iOS 専用の SwiftUI が最も素直')
  }
  if (st === 'compose') {
    if (target === 'ios') cap(0, 'Jetpack Compose は Android 専用（iOS も出すなら Kotlin Multiplatform）')
    else if (target === 'both') cap(1, 'Android 版だけ作れる。iOS 版は Swift で別に作る（2 本立て）')
    else boost(3, 'Android だけなら、公式の Jetpack Compose が最も素直')
  }
  if (target === 'both' && !game && (st === 'flutter' || st === 'rn')) boost(3, '両 OS が対象なので、1 本のコードで済む利点が最も大きい')
  if (target === 'both' && !game && st === 'kmp' && ((i.scale !== '小規模' && i.scale !== 'お試し') || i.type === 'business')) boost(3, 'ロジックを共通化しつつ、各 OS のネイティブ UI にもできる')

  // ---- ゲームかどうか ----
  if (game) {
    const big = has(i.id, 'rpg3d', 'online-battle')
    if (st === 'unity') big ? boost(3, '3D・オンライン対戦の実績とアセットが最も豊富') : boost(2, '2D ゲームも作れる（小さなゲームにはやや重い）')
    if (st === 'godot') {
      if (i.id === 'rpg3d') cap(2, '3D も作れるが、大規模 3D の事例は Unity が上')
      else boost(3, '2D ゲームに強く、無料で軽い')
    }
    if (st === 'flutter') {
      if (i.id === 'rpg3d') cap(0, '3D エンジンがない')
      else if (i.id === 'online-battle') cap(1, 'ターン制なら可能。リアルタイム対戦はエンジンの方が向く')
      else plus.push('Flame エンジンで 2D ゲームを作れ、メニューなどの UI は得意')
    }
    if (st === 'rn') {
      if (has(i.id, 'rpg3d', 'online-battle', 'action')) cap(0, '毎秒 60 回描き直すゲームループに向かない')
      else if (i.id === 'idle') cap(1, '放置系は可能だが、演出が増えるとエンジンが必要')
      else plus.push('ノベル・パズルなど、画面の切り替え中心のゲームなら UI 部品で作れる')
    }
    if (st === 'swiftui' && lv > 0) i.id === 'rpg3d' ? cap(1, 'RealityKit で 3D も可能だが、ゲーム向けの機能は Unity に劣る') : plus.push('SpriteKit で 2D ゲームを作れる（iOS のみ）')
    if (st === 'compose' && lv > 0) cap(i.id === 'rpg3d' ? 0 : 1, '公式の 2D ゲームエンジンがなく、自前で描画するか LibGDX が必要')
    if (st === 'kmp') cap(has(i.id, 'rpg3d', 'action', 'online-battle') ? 0 : 1, 'ゲーム向けの描画・物理の仕組みがない')
    if (st === 'web') i.id === 'rpg3d' ? cap(1, 'Three.js などで 3D は可能だが、重いゲームはネイティブアプリに劣る') : plus.push('Phaser で作れば URL ですぐ遊んでもらえる')
  } else {
    if (st === 'unity') cap(i.type === 'game' ? 1 : 0, i.type === 'game' ? 'クイズ程度ならゲームエンジンは過剰（アプリサイズが大きい）' : 'ゲームエンジンなので、フォーム・リスト・通知中心のアプリは部品がなく実用的でない')
    if (st === 'godot') cap(i.type === 'game' ? 1 : 0, i.type === 'game' ? 'クイズ程度ならゲームエンジンは過剰' : 'ゲームエンジンなので、一般的なアプリの UI・OS 連携に向かない')
  }

  // ---- アプリの性質ごとの制約 ----
  if (has(i.id, 'notif-forward', 'auto-input')) {
    if (st === 'swiftui') cap(0, 'iOS は他アプリの通知を読む・画面を操作する API を公開していない')
    else if (st === 'compose') boost(3, '通知リスナー・ユーザー補助（AccessibilityService）で他アプリを扱える')
    else if (st === 'web') cap(0, 'ブラウザから OS や他アプリは操作できない')
    else if (lv > 0) {
      cap(1, 'Android 版のみ実現可能。OS 連携部分は Kotlin で書く')
      if (target === 'ios') cap(0, 'iOS ではこの機能自体が作れない')
    }
  } else if (i.type === 'rpa') {
    if (st === 'web') cap(i.id === 'web-watch' || i.id === 'pc-remote' ? 1 : 0, i.id === 'web-watch' || i.id === 'pc-remote' ? '監視・実行はサーバー側で動かせば可能（バックグラウンドは不可）' : 'ブラウザからはバックグラウンド実行・OS の自動化ができない')
    if (st === 'swiftui' && lv > 0) boost(3, 'ショートカット・App Intents・BackgroundTasks を直接使える')
    if (st === 'compose' && lv > 0) boost(3, 'WorkManager・ジオフェンス・ユーザー補助で自動化の自由度が最も高い')
    if ((st === 'flutter' || st === 'rn') && lv > 0) cap(2, 'バックグラウンド処理・OS 連携はネイティブコードを書く場面が多い')
  }
  if (has(i.id, 'widget', 'timer', 'reminder', 'morning-brief', 'habit')) {
    if (st === 'web') cap(i.id === 'widget' ? 0 : 1, i.id === 'widget' ? 'Web アプリはホーム画面ウィジェットを作れない' : '通知・ウィジェット・ロック画面表示が制限される')
    if ((st === 'swiftui' || st === 'compose') && lv > 0) boost(3, 'ウィジェット（WidgetKit / Glance）・通知をそのまま書ける')
    if ((st === 'flutter' || st === 'rn' || st === 'kmp') && lv > 0) {
      minus.push('ウィジェット部分は Swift / Kotlin で別に書く')
      if (i.id === 'widget') cap(1, 'ウィジェットそのものは Swift / Kotlin でしか作れない')
    }
  }
  if (has(i.id, 'workout', 'sleep', 'meal-ai')) {
    if (st === 'web') cap(0, 'HealthKit / Health Connect に Web からアクセスできない')
    if ((st === 'swiftui' || st === 'compose') && lv > 0) boost(3, 'HealthKit / Health Connect を直接使える')
    if ((st === 'flutter' || st === 'rn') && lv > 0) plus.push('health 系プラグインで両 OS の健康データを読める')
  }
  if (has(i.id, 'qr', 'ocr', 'bg-remove', 'anime-filter', 'inventory', 'receipt', 'meal-ai', 'inspection')) {
    if ((st === 'swiftui' || st === 'compose') && lv > 0) boost(3, '端末内の画像認識（Vision / ML Kit）を最速・オフラインで使える')
    if ((st === 'flutter' || st === 'rn' || st === 'kmp') && lv > 0) plus.push('カメラ・ML Kit のプラグインがあり両 OS で使える')
    if (st === 'web') cap(1, 'カメラは使えるが、画像認識が遅く端末機能も限られる')
  }
  if (has(i.id, 'live', 'podcast', 'voice-music')) {
    if ((st === 'swiftui' || st === 'compose') && lv > 0) boost(3, '低遅延の再生・配信、バックグラウンド再生を OS の機能で作れる')
    if (st === 'web') cap(1, 'バックグラウンド再生・配信が OS に止められやすい')
    if ((st === 'flutter' || st === 'rn') && lv > 0) minus.push('配信・バックグラウンド再生はプラグインの品質に左右される')
  }
  if (has(i.id, 'chat', 'photo-sns', 'bbs', 'matching', 'family-tasks', 'circle') && (st === 'flutter' || st === 'rn') && lv > 0)
    plus.push('Firebase / Supabase の公式 SDK でリアルタイム同期を少ないコードで作れる')
  if (i.type === 'media' && !has(i.id, 'podcast') && st === 'web') boost(2, '記事を読むだけなら PWA で十分。検索エンジンからも流入する')
  if (i.type === 'business' && st === 'web') boost(2, '社内向けならストアを通さず URL で配れる（PC でも使える）')
  if (i.type === 'commerce' && st === 'web') plus.push('Web 決済（Stripe など）なら手数料が低い（ストアのアプリ内課金は 15〜30%）')
  if (ai && lv > 0) plus.push(st === 'rn' || st === 'web' ? 'AI SDK（Vercel AI SDK など）を TypeScript でそのまま使える' : 'AI はクラウド API 経由なので、どの言語でも呼べる（API 側は Python が主流）')
  if (i.scale === '拡張' && (st === 'rn' || st === 'flutter') && lv > 0) minus.push('拡張規模ではネイティブコードを書く場面が増える')
  if ((i.scale === '小規模' || i.scale === 'お試し') && st === 'kmp' && lv > 1) {
    lv = 2
    minus.push('小さなアプリには構成（共有モジュール + 各 OS）が重い')
  }

  if (lv > 0) {
    plus.push(...baseMerit[st].plus)
    minus.push(...baseMerit[st].minus)
  }
  return { lv, why: why.filter(Boolean), plus: [...new Set(plus)], minus: [...new Set(minus)] }
}

const scaleOf: Record<IdeaScale, Scale> = { お試し: 'small', 小規模: 'small', 中規模: 'medium', 拡張: 'large' }

export interface PatternJudge {
  lv: Lv
  why: string
}

/** このアプリ × フレームワークで、この設計パターンを選べるか */
export function judgePattern(i: AppIdea, st: StateStack, p: Pattern): PatternJudge {
  const info = patterns.find((x) => x.id === p)!
  const sc = scaleOf[i.scale]
  const fit = stackFit[st][p]
  const declarative = st === 'flutter' || st === 'swiftui' || st === 'compose' || st === 'kmp' || st === 'rn'
  if (fit === 0) {
    if ((p === 'mvc' || p === 'mvp') && declarative) return { lv: 0, why: '宣言的 UI では View を命令的に更新する Controller / Presenter が噛み合わない' }
    if (st === 'godot' && p === 'mvvm') return { lv: 0, why: 'Godot にはデータバインディングの仕組みがない' }
    if (st === 'godot') return { lv: 0, why: 'シーン + ノード中心で、層を分ける設計の事例がない' }
    if (p === 'single' && st === 'kmp') return { lv: 0, why: '共有モジュール + 各 OS のアプリで最初から複数ファイルになる' }
    if (st === 'unity' && p === 'mvi') return { lv: 0, why: 'ゲームループ（毎フレーム更新）と一方向の Reducer が噛み合わない' }
    return { lv: 0, why: `${stackLabel[st]} では仕組み・事例がほぼない` }
  }
  if (p === 'single' && i.scale === '拡張') return { lv: 0, why: '拡張規模を 1 ファイルで書くと読めなくなる' }
  if (p === 'ddd' && (i.scale === '小規模' || i.scale === 'お試し')) return { lv: 0, why: '業務ルールがほぼなく、DDD で表す対象がない' }
  if (p === 'ddd' && i.type === 'game') return { lv: 1, why: 'ゲームは業務ルールよりゲームループが中心。経済・在庫システムなど一部に限られる' }
  if (p === 'ddd' && !['business', 'commerce'].includes(i.type) && i.scale !== '拡張') return { lv: 1, why: '業務ルールが少なく過剰' }
  if (p === 'single' && i.scale === '中規模') return { lv: 1, why: '試作なら可能。ログイン・通信が入ると分割が必要' }
  if (info.need[sc] === 0) return { lv: 1, why: sc === 'small' ? 'この規模には層が多すぎる' : 'この規模では責務が混ざりやすい' }
  if (info.need[sc] === 2 && fit === 2) return { lv: 3, why: 'この規模・フレームワークの両方に合う' }
  return { lv: 2, why: info.need[sc] === 2 ? '規模には合う' : 'フレームワークとの相性が良い' }
}

// ---------------- 状態と表示 ----------------

// ---------------- 「選べない」を「調整して選べる」にする ----------------

/** 言語・設計で、いつも最低これだけは選べるようにする */
export const MIN_CHOICES = 5

/** × の理由ごとに、その言語で作るための調整 */
const stackFixRules: [string, string][] = [
  ['SwiftUI は iOS 専用', '対象に iOS を加え、iOS 版を SwiftUI で作る（Android 版は Kotlin で別に作る）'],
  ['Jetpack Compose は Android 専用', '対象に Android を加え、Android 版を Compose で作る（iOS 版は Swift で別に作る）'],
  ['3D エンジンがない', '見下ろし型・疑似 3D（2.5D）に変えて Flame で作る'],
  ['毎秒 60 回', 'ターン制・カード型のゲームに変えて UI 部品で作る'],
  ['公式の 2D ゲームエンジンがなく', '2D にして Canvas で自前描画する（または LibGDX）'],
  ['ゲーム向けの描画・物理', 'ルール・状態は KMP で共通化し、描画は各 OS（SpriteKit / Canvas）で作る'],
  ['フォーム・リスト・通知中心', 'レベル・報酬・キャラ育成を入れたゲーム風（ゲーミフィケーション）版として作る'],
  ['一般的なアプリの UI・OS 連携', 'レベル・報酬を入れたゲーム風（ゲーミフィケーション）版として作る'],
  ['iOS は他アプリの通知を読む', '自分のアプリ・メール・Webhook で受けた通知だけを転送・振り分けする形に変える'],
  ['iOS ではこの機能自体が作れない', '自分のアプリ・メール・Webhook で受けた通知だけを扱う形に変える'],
  ['ブラウザから OS や他アプリは操作できない', 'サーバー側（メール・Webhook・定期実行）で自動化し、Web は設定画面にする'],
  ['ブラウザからはバックグラウンド実行', 'サーバー側の定期実行・Webhook で自動化し、Web は設定画面にする'],
  ['ホーム画面ウィジェットを作れない', 'ホーム画面に追加できる PWA + プッシュ通知で代わりにする'],
  ['HealthKit / Health Connect に Web', '健康データ連携をやめ、手入力の記録にする'],
]

const patternFixRules: [string, string][] = [
  ['宣言的 UI では', 'Controller / Presenter を状態ホルダーとして使い、View は状態を表示するだけにする'],
  ['データバインディングの仕組みがない', 'シグナルで ViewModel の変化を View に通知する仕組みを自作する'],
  ['シーン + ノード中心', 'ロジックを Node に依存しないクラス（RefCounted / Resource）に分けて層を作る'],
  ['共有モジュール + 各 OS', '共有モジュールのロジックを 1 ファイルにまとめる（各 OS の UI は別ファイル）'],
  ['ゲームループ', 'メニューなど UI 部分だけを一方向データフロー（R3）にする'],
  ['仕組み・事例がほぼない', 'フレームワークの部品に合わせて役割を読み替えて使う'],
  ['拡張規模を 1 ファイル', '最初の試作だけ 1 ファイルで作り、機能が増えたら分割する'],
  ['業務ルールがほぼなく', '期限・在庫・権限などの業務ルールを足して拡張する前提で作る'],
]

const fixesFor = (why: string[], rules: [string, string][]) => [...new Set(why.flatMap((w) => rules.filter(([k]) => w.includes(k)).map(([, f]) => f)))]

export interface StackOption {
  st: StateStack
  j: StackJudge
  /** × だが、選べる数を 5 件以上にするため「調整して選べる」にしたもの */
  adjusted: boolean
  fixes: string[]
}

/** 言語の候補。選べる言語が 5 件未満なら、× のうち調整しやすい（理由が少ない）ものから「調整して選べる」にする */
const cost = (o: { fixes: string[]; j: StackJudge }) =>
  (o.fixes.length ? 0 : 10) + (o.fixes.some((f) => f.includes('ゲーム風')) ? 4 : 0) + (o.fixes.some((f) => f.startsWith('対象に')) ? 2 : 0) + o.j.why.length * 0.1

export function stackOptions(i: AppIdea, t: Target): StackOption[] {
  const opts = comboStacks.map((st) => {
    const j = judgeStack(i, t, st)
    return { st, j, adjusted: false, fixes: j.lv === 0 ? fixesFor(j.why, stackFixRules) : [] }
  })
  const need = MIN_CHOICES - opts.filter((o) => o.j.lv > 0).length
  if (need > 0)
    opts
      .filter((o) => o.j.lv === 0 && !osBlocked(o.st, t))
      // 調整の大きさ順：アプリの中身を変えない調整 → 対象 OS を変える調整 → ゲーム風に作り替える調整
      .sort((a, b) => cost(a) - cost(b))
      .slice(0, need)
      .forEach((o) => {
        o.adjusted = true
        if (!o.fixes.length) o.fixes = ['機能を絞り、このフレームワークで作れる範囲に合わせる']
      })
  return opts
}

export interface PatternOption {
  id: Pattern
  j: PatternJudge
  adjusted: boolean
  fixes: string[]
}

export function patternOptions(i: AppIdea, st: StateStack): PatternOption[] {
  const opts = patterns.map((p) => {
    const j = judgePattern(i, st, p.id)
    return { id: p.id, j, adjusted: false, fixes: j.lv === 0 ? fixesFor([j.why], patternFixRules) : [] }
  })
  const need = MIN_CHOICES - opts.filter((o) => o.j.lv > 0).length
  if (need > 0)
    opts
      .filter((o) => o.j.lv === 0)
      .slice(0, need)
      .forEach((o) => {
        o.adjusted = true
        if (!o.fixes.length) o.fixes = ['規模を合わせて使う']
      })
  return opts
}

const selectable = (o: { j: { lv: Lv }; adjusted: boolean }) => o.j.lv > 0 || o.adjusted
/** 並び順の点数（調整して選べるものは △ より下） */
const rank = (o: { j: { lv: Lv }; adjusted: boolean }) => (o.j.lv > 0 ? o.j.lv : o.adjusted ? 0.5 : -1)

// ---------------- 状態と表示 ----------------

export interface ComboState {
  type: AppType
  idea: string
  target: Target
  stack: StateStack
  pattern: Pattern
}

const bestStack = (i: AppIdea, t: Target): StateStack => [...stackOptions(i, t)].sort((a, b) => rank(b) - rank(a))[0].st
export const bestPat = (i: AppIdea, st: StateStack): Pattern => [...patternOptions(i, st)].sort((a, b) => rank(b) - rank(a))[0].id

/**
 * 前の選択が変わったとき、後ろの選択を見直す。
 * 選べなくなったものと、△・調整が必要になったものは、その時点の最適な候補に付け替える
 */
function settle(s: ComboState, keepStack = false): ComboState {
  const i = findIdea(s.idea)!
  const so = stackOptions(i, s.target).find((o) => o.st === s.stack)!
  const stack = (keepStack && selectable(so)) || so.j.lv >= 2 ? s.stack : bestStack(i, s.target)
  const po = patternOptions(i, stack).find((o) => o.id === s.pattern)!
  const pattern = po.j.lv >= 2 ? s.pattern : bestPat(i, stack)
  return { ...s, stack, pattern }
}

export function initCombo(): ComboState {
  const i = findIdea('todo')!
  const stack = bestStack(i, 'both')
  return { type: i.type, idea: i.id, target: 'both', stack, pattern: bestPat(i, stack) }
}

const pill = (attr: string, v: string, label: string, on: boolean, extra = '') =>
  `<button type="button" ${attr}="${v}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
    on ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
  } ${extra}">${label}</button>`

const list = (items: string[], mark: string, color: string) =>
  items.map((t) => `<li class="flex gap-1.5"><span class="${color}">${mark}</span><span>${t}</span></li>`).join('')

/** 言語・設計の選択カード（選べる / 調整して選べる / 選べない） */
function optionCard(attr: string, value: string, name: string, o: { j: { lv: Lv }; adjusted: boolean; fixes: string[] }, why: string, on: boolean): string {
  const off = !selectable(o)
  const adj = o.adjusted
  const label = adj ? '🔧 調整して選べる' : lvLabel[o.j.lv]
  const color = adj ? 'text-orange-300' : lvColor[o.j.lv]
  return `<button type="button" ${attr}="${value}" ${off ? 'disabled' : ''} class="rounded-xl border p-3 text-left text-sm transition ${
    on ? 'border-amber-300 bg-amber-300/10' : off ? 'cursor-not-allowed border-white/5 bg-black/20 opacity-60' : adj ? 'border-dashed border-orange-300/40 bg-orange-300/5 hover:bg-orange-300/10' : 'border-white/10 bg-white/5 hover:bg-white/10'
  }">
    <p class="flex items-center justify-between gap-2"><span class="font-semibold ${off ? 'text-slate-500 line-through' : 'text-white'}">${name}</span><span class="shrink-0 text-xs font-semibold ${color}">${label}</span></p>
    <p class="mt-1 text-xs ${off || adj ? 'text-rose-200/70' : 'text-slate-400'}">${why}</p>
    ${adj ? `<p class="mt-1 text-xs text-orange-200">🔧 ${o.fixes.join(' / ')}</p>` : ''}
  </button>`
}

function stackSection(s: ComboState, sopts: StackOption[], title = '③ 言語・フレームワーク'): string {
  const ok = sopts.filter((o) => o.j.lv > 0).length
  const adj = sopts.filter((o) => o.adjusted).length
  const stackCards = sopts.map((o) => optionCard('data-cb-stack', o.st, stackLabel[o.st], o, o.j.why.join(' / ') || (o.j.plus[0] ?? ''), o.st === s.stack)).join('')
  return `<div>
        <p class="text-sm font-semibold text-amber-200">${title} <span class="font-normal text-slate-400">— そのまま選べる ${ok} 個${adj ? ` + 🔧 調整して選べる ${adj} 個` : ''}（必ず ${MIN_CHOICES} 個以上）</span></p>
        <div class="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">${stackCards}</div>
      </div>`
}

function comboHtml_inputs(s: ComboState, i: AppIdea, sopts: StackOption[], pool: Pool): string {
  return `<div class="space-y-6">
      <div>
        <p class="text-sm font-semibold text-amber-200">① 作るアプリ</p>
        <div class="mt-2 flex flex-wrap gap-2">${appTypes
          .map((t) => pill('data-cb-type', t.id, `${t.icon} ${t.label}<span class="ml-1 text-[10px] opacity-60">${pool(t.id).length}</span>`, t.id === s.type))
          .join('')}</div>
        <div class="mt-3 flex flex-wrap gap-2">${[...pool(s.type), ...(pool(s.type).some((x) => x.id === s.idea) ? [] : [i])]
          .map((x) => pill('data-cb-idea', x.id, `${x.icon} ${x.name}<span class="ml-1 text-[10px] opacity-60">${x.scale}</span>`, x.id === s.idea, 'text-xs'))
          .join('')}</div>
        <p class="mt-2 text-xs text-slate-400">${i.desc}　💡 ${i.hint}</p>
      </div>

      <div>
        <p class="text-sm font-semibold text-amber-200">② 対象 OS</p>
        <div class="mt-2 flex flex-wrap gap-2">${(Object.keys(targetLabel) as Target[]).map((t) => pill('data-cb-target', t, targetLabel[t], t === s.target)).join('')}</div>
      </div>

      ${stackSection(s, sopts)}
    </div>`
}

/** ジャンルごとの候補（絞り込み条件で変わる。常に 5 件以上） */
type Pool = (t: AppType) => AppIdea[]
const all: Pool = (t) => ideasOf(t)

/** 絞り込み条件が変わったとき、今のアプリ案が候補から外れたら、同じジャンルの先頭の候補へ移す */
export function applyFilter(s: ComboState, pool: Pool): ComboState {
  const l = pool(s.type)
  if (l.some((x) => x.id === s.idea)) return s
  return l.length ? settle({ ...s, idea: l[0].id }) : s
}

export function comboHtml(s: ComboState, pool: Pool = all): string {
  return comboBody(s, pool)
}

/** ステップ形式の結果用：アプリ・OS は入力済みなので、言語と設計の判定だけ出す */
export function comboDecideHtml(s: ComboState): string {
  return comboBody(s, null)
}

/**
 * 診断の回答から組み合わせを作る。preferred（診断のおすすめ言語）を優先し、
 * このアプリで選べなければ最適な言語に付け替える
 */
export function comboFor(type: AppType, idea: string, target: Target, preferred: StateStack): ComboState {
  const i = findIdea(idea)!
  return settle({ type, idea, target, stack: preferred, pattern: bestPat(i, selectable(stackOptions(i, target).find((o) => o.st === preferred)!) ? preferred : bestStack(i, target)) }, true)
}

// ---------------- ステップ ⑥ 何で作る？ / ⑩ 設計パターン ----------------

export const stackOk = (i: AppIdea, t: Target, st: StateStack): boolean => {
  const o = stackOptions(i, t).find((x) => x.st === st)
  return Boolean(o && !osBlocked(st, t) && selectable(o))
}
export const patternOk = (i: AppIdea, st: StateStack, p: Pattern): boolean => {
  const o = patternOptions(i, st).find((x) => x.id === p)
  return Boolean(o && selectable(o))
}

function stepCard(key: string, value: string, name: string, o: { j: { lv: Lv }; adjusted: boolean; fixes: string[] }, why: string, on: boolean, rec: boolean): string {
  const off = !selectable(o)
  const adj = o.adjusted
  const label = adj ? '🔧 調整して選べる' : lvLabel[o.j.lv]
  const color = adj ? 'text-orange-300' : lvColor[o.j.lv]
  return `<button type="button" data-q="${key}" data-v="${value}" ${off ? 'disabled' : ''} class="relative rounded-xl border p-3 text-left text-sm transition ${
    on ? 'border-amber-300 bg-amber-300/15 ring-1 ring-amber-300' : off ? 'cursor-not-allowed border-white/5 bg-black/20 opacity-60' : adj ? 'border-dashed border-orange-300/40 bg-orange-300/5 hover:bg-orange-300/10' : 'border-white/10 bg-white/5 hover:bg-white/10'
  }">
    <p class="flex items-center justify-between gap-2"><span class="font-semibold ${off ? 'text-slate-500 line-through' : 'text-white'}">${name}</span><span class="shrink-0 text-xs font-semibold ${color}">${label}</span></p>
    ${rec ? '<p class="mt-1 inline-block rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">⭐ おすすめ</p>' : ''}
    <p class="mt-1 text-xs ${off || adj ? 'text-rose-200/70' : 'text-slate-400'}">${why}</p>
    ${adj ? `<p class="mt-1 text-xs text-orange-200">🔧 ${o.fixes.join(' / ')}</p>` : ''}
  </button>`
}

/** ⑥ 何で作る？：対象 OS で動かないものは出さない。このアプリで選べないものは理由付きで薄く出す */
export function stepStackHtml(i: AppIdea, t: Target, chosen: StateStack | undefined, rec: StateStack): string {
  const opts = stackOptions(i, t)
    .filter((o) => !osBlocked(o.st, t))
    .sort((a, b) => (a.st === rec ? -1 : b.st === rec ? 1 : rank(b) - rank(a)))
  return `<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${opts
    .map((o) => stepCard('stack', o.st, stackLabel[o.st], o, o.j.why.join(' / ') || (o.j.plus[0] ?? ''), o.st === chosen, o.st === rec))
    .join('')}</div>`
}

/** ⑩ 設計パターン：⑥ の言語 × アプリの規模で判定 */
export function stepPatternHtml(i: AppIdea, st: StateStack, chosen: Pattern | undefined): string {
  const rec = bestPat(i, st)
  const opts = [...patternOptions(i, st)].sort((a, b) => (a.id === rec ? -1 : b.id === rec ? 1 : rank(b) - rank(a)))
  return `<div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">${opts
    .map((o) => {
      const p = patterns.find((x) => x.id === o.id)!
      return stepCard('pattern', o.id, p.name, o, `${p.short}。${o.j.why}`, o.id === chosen, o.id === rec)
    })
    .join('')}</div>`
}

/** 結果用：⑥・⑩ で決めた組み合わせの説明だけ（ここでは選び直さない） */
export function comboResultHtml(s: ComboState): string {
  return comboBody(s, null, true)
}

function comboBody(s: ComboState, pool: Pool | null, readonly = false): string {
  const i = findIdea(s.idea)!
  const sopts = stackOptions(i, s.target)
  const so = sopts.find((o) => o.st === s.stack)!
  const sj = so.j
  const popts = patternOptions(i, s.stack)
  const po = popts.find((o) => o.id === s.pattern)!
  const pinfo = patterns.find((p) => p.id === s.pattern)!
  const pok = popts.filter((o) => o.j.lv > 0).length
  const padj = popts.filter((o) => o.adjusted).length

  const patternBtns = popts.map((o) => optionCard('data-cb-pattern', o.id, patterns.find((p) => p.id === o.id)!.name, o, o.j.why, o.id === s.pattern)).join('')
  const adjustments = [...(so.adjusted ? so.fixes.map((f) => `言語：${f}`) : []), ...(po.adjusted ? po.fixes.map((f) => `設計：${f}`) : [])]
  const lvText = (o: { j: { lv: Lv }; adjusted: boolean }) =>
    o.adjusted ? '<span class="text-orange-300">🔧 調整して選べる</span>' : `<span class="${lvColor[o.j.lv]}">${lvLabel[o.j.lv]}</span>`

  const others = sopts
    .filter((o) => o.st !== s.stack && selectable(o))
    .sort((a, b) => rank(b) - rank(a))
    .map(
      (o) =>
        `<li><span class="font-semibold text-white">${stackLabel[o.st]}</span> <span class="text-xs">${lvText(o)}</span><br>${
          o.adjusted ? `<span class="text-orange-300">🔧</span> ${o.fixes[0]}` : `<span class="text-emerald-300">＋</span> ${o.j.plus[0] ?? '—'}　<span class="text-rose-300">−</span> ${o.j.minus[0] ?? '—'}`
        }</li>`,
    )
    .join('')
  const ng = sopts.filter((o) => !selectable(o))
  const pair = pairs[s.pattern][s.stack]

  return `
    <div class="space-y-6">
      ${readonly ? '' : pool ? comboHtml_inputs(s, i, sopts, pool) : stackSection(s, sopts, '言語・フレームワーク')}
      ${
        readonly
          ? ''
          : `<div>
        <p class="text-sm font-semibold text-amber-200">${pool ? '④ ' : ''}設計パターン <span class="font-normal text-slate-400">— ${stackLabel[s.stack]} × ${i.scale}で判定。そのまま選べる ${pok} 個${padj ? ` + 🔧 調整して選べる ${padj} 個` : ''}</span></p>
        <div class="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">${patternBtns}</div>
      </div>`
      }

      <div class="rounded-2xl border border-amber-300/40 bg-amber-300/5 p-5">
        <p class="text-xs text-amber-200">この組み合わせ</p>
        <p class="mt-1 text-lg font-bold text-white">${i.icon} ${i.name} × ${stackLabel[s.stack]} × ${pinfo.name}</p>
        <p class="mt-1 text-xs text-slate-400">言語：${lvText(so)}　設計：${lvText(po)}（${po.j.why}）${pair ? `　状態管理：${pair}` : ''}</p>
        ${
          adjustments.length
            ? `<div class="mt-3 rounded-lg border border-orange-300/30 bg-orange-300/10 p-3 text-sm text-orange-100"><p class="font-semibold">この組み合わせで作るための調整</p><ul class="mt-1 space-y-0.5">${adjustments
                .map((t) => `<li>・${t}</li>`)
                .join('')}</ul></div>`
            : ''
        }
        <div class="mt-4 grid gap-4 text-sm md:grid-cols-2">
          <div>
            <p class="font-semibold text-emerald-300">この言語でこのアプリを作るメリット</p>
            <ul class="mt-2 space-y-1 text-slate-200">${list(so.adjusted ? baseMerit[s.stack].plus : sj.plus, '＋', 'text-emerald-400')}${list(pinfo.pros.slice(0, 2).map((t) => `${pinfo.name}：${t}`), '＋', 'text-emerald-400')}</ul>
          </div>
          <div>
            <p class="font-semibold text-rose-300">デメリット・注意点</p>
            <ul class="mt-2 space-y-1 text-slate-200">${list(sj.lv < 2 ? sj.why : [], '!', 'text-amber-300')}${list(so.adjusted ? baseMerit[s.stack].minus : sj.minus, '−', 'text-rose-400')}${list(pinfo.cons.slice(0, 1).map((t) => `${pinfo.name}：${t}`), '−', 'text-rose-400')}</ul>
          </div>
        </div>
        ${basicsSummaryHtml(s.stack)}
        ${
          others
            ? `<div class="mt-5 border-t border-white/10 pt-4 text-sm">
          <p class="font-semibold text-white">ほかの言語を選ぶと何が変わるか${readonly ? '<span class="ml-1 text-xs font-normal text-slate-400">（変えるときは上の ⑦ から）</span>' : ''}</p>
          <ul class="mt-2 grid gap-3 text-xs text-slate-300 md:grid-cols-2">${others}</ul>
        </div>`
            : ''
        }
        ${
          ng.length
            ? `<div class="mt-4 text-xs text-slate-400"><p class="font-semibold text-rose-300">このアプリで選べない言語</p><ul class="mt-1 space-y-0.5">${ng
                .map((o) => `<li>× ${stackLabel[o.st]}：${o.j.why.join(' / ')}</li>`)
                .join('')}</ul></div>`
            : ''
        }
      </div>
    </div>`
}

export function handleComboClick(target: HTMLElement, s: ComboState, pool: Pool = all): ComboState | null {
  const btn = target.closest<HTMLButtonElement>('button')
  if (!btn || btn.disabled) return null
  const d = btn.dataset
  if (d.cbType) {
    const first = pool(d.cbType as AppType)[0] ?? ideasOf(d.cbType as AppType)[0]
    return settle({ ...s, type: d.cbType as AppType, idea: first.id })
  }
  if (d.cbIdea) return settle({ ...s, idea: d.cbIdea })
  if (d.cbTarget) return settle({ ...s, target: d.cbTarget as Target })
  // 自分で選んだ言語は △・調整して選べるでもそのまま（設計パターンだけ見直す）
  if (d.cbStack) return settle({ ...s, stack: d.cbStack as StateStack }, true)
  if (d.cbPattern) return { ...s, pattern: d.cbPattern as Pattern }
  return null
}

/** まとめ表示用：選んだ組み合わせの判定と理由 */
export interface ComboFacts {
  stackLevel: string
  patternLevel: string
  patternWhy: string
  adjustments: string[]
  plus: string[]
  minus: string[]
  statePair: string | undefined
}

export function comboFacts(s: ComboState): ComboFacts {
  const i = findIdea(s.idea)!
  const so = stackOptions(i, s.target).find((o) => o.st === s.stack)!
  const po = patternOptions(i, s.stack).find((o) => o.id === s.pattern)!
  const pinfo = patterns.find((p) => p.id === s.pattern)!
  const lv = (o: { j: { lv: Lv }; adjusted: boolean }) => (o.adjusted ? '🔧 調整して選べる' : lvLabel[o.j.lv])
  return {
    stackLevel: lv(so),
    patternLevel: lv(po),
    patternWhy: po.j.why,
    adjustments: [...(so.adjusted ? so.fixes.map((f) => `言語：${f}`) : []), ...(po.adjusted ? po.fixes.map((f) => `設計：${f}`) : [])],
    plus: [...(so.adjusted ? baseMerit[s.stack].plus : so.j.plus), ...pinfo.pros.slice(0, 1).map((t) => `${pinfo.name}：${t}`)],
    minus: [...(so.j.lv < 2 ? so.j.why : []), ...(so.adjusted ? baseMerit[s.stack].minus : so.j.minus), ...pinfo.cons.slice(0, 1).map((t) => `${pinfo.name}：${t}`)],
    statePair: pairs[s.pattern][s.stack],
  }
}
