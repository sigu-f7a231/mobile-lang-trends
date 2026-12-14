// アプリ案の絞り込み：開発者レベル・AI の知識・作り方・目的・規模・入れる機能

import { appIdeas, type AppIdea, type Scale } from './appIdeas'
import { patterns, suitedPatterns, type Pattern } from './codeArch'

/** 機能 */
export type Feature = 'L' | 'P' | 'N' | 'C' | 'A' | 'R' | 'G' | 'O' | 'X' | 'B'

export const featureInfo: Record<Feature, { icon: string; label: string; appeal: string }> = {
  L: { icon: '🔐', label: 'ログイン', appeal: '認証（Firebase Auth・Sign in with Apple など）' },
  P: { icon: '💳', label: '決済・課金', appeal: '決済（アプリ内課金・Stripe）' },
  N: { icon: '🔔', label: 'プッシュ通知', appeal: 'プッシュ通知' },
  C: { icon: '📷', label: 'カメラ・画像', appeal: 'カメラ・画像処理' },
  A: { icon: '🧠', label: 'AI', appeal: 'AI（LLM・画像生成）の組み込み' },
  R: { icon: '⚡', label: 'リアルタイム通信', appeal: 'リアルタイム同期' },
  G: { icon: '📍', label: '位置情報', appeal: '位置情報・地図' },
  O: { icon: '📴', label: 'オフライン', appeal: 'オフライン対応・端末内 DB' },
  X: { icon: '🌐', label: '外部 API', appeal: '外部 API 連携' },
  B: { icon: '⚙️', label: 'OS 連携・常駐', appeal: 'バックグラウンド処理・OS 連携' },
}
export const featureOrder: Feature[] = ['L', 'P', 'N', 'C', 'A', 'R', 'G', 'O', 'X', 'B']

/** 1: はじめて / 2: 1〜2 本作った / 3: 実務レベル */
export type DevLevel = 1 | 2 | 3
/** 0: 使わない / 1: API を呼べる / 2: RAG・エージェント・プロンプト設計 / 3: モデルを扱える */
export type AiLevel = 0 | 1 | 2 | 3

interface Meta {
  diff: DevLevel
  ai: AiLevel
  /** 必須の機能 */
  req: Feature[]
  /** あとから追加できる機能 */
  opt: Feature[]
}

// id: '難易度 AIレベル 必須機能 追加できる機能'（機能なしは -）
const raw: Record<string, string> = {
  memo: '1 0 O LNA', qr: '1 0 CO X', kakeibo: '1 0 O LAC', timer: '1 0 NOB -', converter: '1 0 O X',
  ocr: '2 1 C AL', checklist: '1 0 O NL', widget: '2 0 BO X',
  todo: '1 0 O LNR', reminder: '1 0 N L', 'voice-memo': '2 1 A LO', 'ai-secretary': '2 2 AL NR',
  'morning-brief': '2 1 NXAB -', 'family-tasks': '2 0 LR N', stock: '3 0 L CNAR', receipt: '3 1 CAL P',
  inventory: '2 0 CL O', reservation: '2 0 LN P', shift: '2 0 L NG', crm: '2 0 L A', inspection: '2 0 CO LG',
  'manual-rag': '3 2 AL -', order: '3 0 L PN',
  'auto-send': '1 0 BN -', 'notif-forward': '2 0 B -', 'photo-organize': '2 0 BC A', 'web-watch': '2 0 XNB -',
  'auto-input': '3 0 B -', 'geo-trigger': '2 0 GBN -', 'pc-remote': '3 0 LR X',
  'illust-gen': '2 1 A LP', yonkoma: '3 2 A LP', stamp: '1 0 C AP', 'anime-filter': '2 3 CA P', 'bg-remove': '1 1 C -',
  'picture-book': '3 2 AL P', 'sns-design': '2 1 A LP', 'voice-music': '3 2 A LP',
  rss: '1 0 XO A', 'news-ai': '2 1 XA NL', weather: '1 0 XG N', 'local-event': '2 0 XG LN', magazine: '1 0 X NL',
  'price-compare': '2 0 X NL', podcast: '3 0 XB LP',
  chat: '2 0 LRN -', 'photo-sns': '3 0 LCR N', bbs: '2 0 L NA', circle: '1 0 L N', matching: '3 0 LRN PG', live: '3 0 LR P',
  'point-card': '1 0 - LN', 'mobile-order': '3 0 LP N', ec: '2 0 P LN', ticket: '2 0 PL N', subscription: '2 0 LP N',
  flea: '3 0 LPCR N',
  workout: '1 0 O GL', 'meal-ai': '2 1 CA L', sleep: '2 0 O B', flashcard: '1 0 O AL', 'ai-tutor': '2 2 A LP', habit: '1 0 NO L',
  quiz: '1 0 O XLA', puzzle: '1 0 O -', novel: '1 0 O -', card: '2 0 O RL', idle: '2 0 ON LP', action: '2 0 O -',
  'online-battle': '3 0 LR P', rpg3d: '3 0 O P',
  'pdf-scan': '3 1 CAL X', 'file-sync': '3 0 LR N', 'photo-search': '3 3 CAO -', 'meeting-minutes': '3 2 AL R',
  'daily-report': '1 0 O LA', 'visitor-log': '1 0 O CLN', 'quote-ai': '2 1 A LP',
  'shop-info': '1 0 X GN', 'ai-shopping': '2 2 AL P', 'listing-ai': '2 1 CA LP',
  'ai-quiz': '1 1 A L', 'ai-trpg': '2 2 A LP',
  'online-lesson': '3 0 LPR N', clinic: '3 0 LNR A',
  'news-rag': '3 2 AX LN', 'video-feed': '3 0 XLR P',
  'shortcut-pack': '1 0 B -', 'ai-mail': '2 2 AXL B', 'ai-agent': '3 2 AB L',
  guestbook: '1 0 LR N', 'ai-counsel': '2 2 AL N', 'ai-character': '2 1 A LP',
}

const feats = (s: string) => (s === '-' ? [] : (s.split('') as Feature[]))
export const ideaMeta: Record<string, Meta> = Object.fromEntries(
  Object.entries(raw).map(([id, v]) => {
    const [d, a, r, o] = v.split(' ')
    return [id, { diff: Number(d) as DevLevel, ai: Number(a) as AiLevel, req: feats(r), opt: feats(o) }]
  }),
)
export const metaOf = (i: AppIdea): Meta => ideaMeta[i.id] ?? { diff: 2, ai: 0, req: [], opt: [] }

// ---------------- 条件 ----------------

export type Goal = 'any' | 'hobby' | 'portfolio' | 'public' | 'money'
export type Build = 'any' | 'quick' | 'design'
export type FeatWant = 'any' | 'yes' | 'no'

export interface Profile {
  dev: DevLevel | 0
  ai: AiLevel | -1
  build: Build
  /** 目的（複数可。空なら指定なし） */
  goals: Exclude<Goal, 'any'>[]
  scale: Scale | 'any'
  want: Partial<Record<Feature, FeatWant>>
}

export const emptyProfile = (): Profile => ({ dev: 0, ai: -1, build: 'any', goals: [], scale: 'any', want: {} })
/** その目的を選んでいるか */
export const hasGoal = (p: Profile, g: Exclude<Goal, 'any'>) => p.goals.includes(g)
/** 目的の表示名（複数なら「・」でつなぐ） */
export const goalsLabel = (p: Profile) => (p.goals.length ? p.goals.map((g) => goalInfo[g].label).join('・') : '')

export const devInfo: Record<DevLevel, { label: string; desc: string }> = {
  1: { label: '🌱 はじめて', desc: 'アプリを作るのは初めて。画面と端末内保存だけで完結するもの' },
  2: { label: '🌿 経験あり', desc: '1〜2 本作ったことがある。ログイン・通信・カメラなどを組み合わせるもの' },
  3: { label: '🌳 実務レベル', desc: '仕事で開発している。決済・リアルタイム・複数ユーザー・業務ルールを扱うもの' },
}
export const aiInfo: Record<AiLevel, { label: string; desc: string }> = {
  0: { label: '使わない・わからない', desc: 'AI 機能なし' },
  1: { label: 'API を呼べる', desc: 'ChatGPT / Claude などの API に送って結果を表示' },
  2: { label: 'RAG・エージェント', desc: 'プロンプト設計・社内文書検索・ツール呼び出し' },
  3: { label: 'モデルを扱える', desc: '端末内モデル・画像モデルの調整' },
}
export const buildInfo: Record<Exclude<Build, 'any'>, { label: string; desc: string }> = {
  quick: { label: '⚡ すぐ作る（試作）', desc: '動くものを先に作り、あとで整える。小規模・中規模' },
  design: { label: '📐 設計から作る', desc: '画面・データ・層を先に設計する。中規模・拡張' },
}
export const goalInfo: Record<Exclude<Goal, 'any'>, { label: string; desc: string }> = {
  hobby: { label: '🎨 趣味・自分用', desc: '自分が使えれば OK' },
  portfolio: { label: '💼 就活・ポートフォリオ', desc: '技術力を見せる。ログイン・API・DB・テストがあると評価されやすい' },
  public: { label: '🌍 多くの人に公開', desc: 'ストアで公開して使ってもらう' },
  money: { label: '💰 収益化・副業', desc: '課金・サブスク・広告で収益を得る' },
}

/** 就活・ポートフォリオでの見せ場の点数（技術の幅） */
export function portfolioScore(i: AppIdea): number {
  const m = metaOf(i)
  const tech = m.req.filter((f) => 'LXRPAC'.includes(f)).length + m.opt.filter((f) => 'LXRA'.includes(f)).length * 0.5
  return m.diff + tech
}

// ---------------- 矛盾する条件の検出と解決 ----------------

export interface Conflict {
  /** 何と何がぶつかっているか */
  text: string
  /** どう解釈したか */
  resolve: string
}

interface Norm {
  p: Profile
  conflicts: Conflict[]
  /** 見せ場の機能をすべて入れない → 設計・テストで見せる */
  showByDesign: boolean
  /** 決済を入れない収益化 → 広告 */
  adsOnly: boolean
  /** 小規模を設計から作る → 設計の練習 */
  designPractice: boolean
}

const SHOWCASE = 'LXRPACB'
const HARD = 'RPB'

/** 条件同士の矛盾を見つけ、作れる形に解釈し直す（何度呼んでも同じ結果） */
export function normalize(p0: Profile): Norm {
  const p: Profile = { ...p0, want: { ...p0.want } }
  const conflicts: Conflict[] = []
  const yes = (f: Feature) => p.want[f] === 'yes'
  const no = (f: Feature) => p.want[f] === 'no'
  if (p.ai === 0 && yes('A')) {
    p.ai = 1
    conflicts.push({ text: 'AI の知識「使わない」と、AI を「入れる」', resolve: 'AI は API を呼ぶだけの範囲で入れる' })
  }
  if (p.ai >= 1 && no('A')) {
    conflicts.push({ text: `AI の知識「${aiInfo[p.ai as AiLevel].label}」と、AI を「入れない」`, resolve: 'AI は入れずに作る（AI の知識の条件は使わない）' })
    p.ai = -1
  }
  if (p.build === 'quick' && p.scale === '拡張') {
    p.build = 'any'
    conflicts.push({ text: '作り方「すぐ作る（試作）」と、規模「拡張」', resolve: '拡張規模を、最初は試作から段階的に作る' })
  }
  const designPractice = p.build === 'design' && p.scale === '小規模'
  if (designPractice) conflicts.push({ text: '作り方「設計から作る」と、規模「小規模」', resolve: '設計の練習として、小規模でも層を分けて作る' })
  const showByDesign = hasGoal(p, 'portfolio') && [...SHOWCASE].every((f) => no(f as Feature))
  if (showByDesign) conflicts.push({ text: '目的「就活・ポートフォリオ」と、見せ場になる機能をすべて「入れない」', resolve: '設計・テスト・UI の作り込みで技術力を見せる' })
  const adsOnly = hasGoal(p, 'money') && no('P')
  if (adsOnly) conflicts.push({ text: '目的「収益化」と、決済を「入れない」', resolve: '広告（AdMob）で収益化する' })
  const hard = [...HARD].filter((f) => yes(f as Feature)) as Feature[]
  if (p.dev === 1 && hard.length)
    conflicts.push({ text: `レベル「はじめて」と、難しい機能（${hard.map((f) => featureInfo[f].label).join('・')}）を「入れる」`, resolve: 'まず画面と保存を作り、難しい機能は最後に 1 つずつ足す' })
  return { p, conflicts, showByDesign, adsOnly, designPractice }
}

export interface Verdict {
  /** 派生版の名前に付けるラベル（例：実務版・AI 版・ログインなし版） */
  tags: string[]
  ok: boolean
  /** 条件に合わせて作るための調整（why と同じ順） */
  fixes: string[]
  /** 条件からの遠さ（0 = ぴったり） */
  distance: number
  /** 外れた理由（ok=false のとき） */
  why: string[]
  /** 合う理由・メモ */
  notes: string[]
}

export function judgeIdea(i: AppIdea, p0: Profile, extra?: (i: AppIdea) => { why: string; fix: string; tag?: string } | null): Verdict {
  const n = normalize(p0)
  const p = n.p
  const m = metaOf(i)
  const why: string[] = []
  const fixes: string[] = []
  const tags: string[] = []
  const notes: string[] = []
  let distance = 0
  /** 条件から外れた理由と、条件に合わせて作るための調整。weight は候補の並び順（近い順）に使う */
  const miss = (w: string, fix: string, weight = 1, tag = '') => {
    why.push(w)
    fixes.push(fix)
    if (tag) tags.push(tag)
    distance += weight
  }
  const adds = m.opt.filter((f) => 'LNXA'.includes(f)).map((f) => featureInfo[f].label)

  // レベルは「そのレベル向けの案だけ」。下のレベル向けは簡単すぎ、上は難しすぎるので出さない
  if (p.dev && m.diff !== p.dev) {
    const gap = Math.abs(m.diff - p.dev)
    if (m.diff < p.dev)
      miss(`${devInfo[p.dev].label}には簡単すぎる（${devInfo[m.diff].label}向け）`, p.dev === 3 ? `実務版に拡張：${adds.length ? adds.join('・') + 'を追加し、' : ''}複数ユーザー・テスト・CI まで作る` : `${adds.length ? adds.slice(0, 2).join('・') + 'を足して' : 'クラウド保存を足して'}一段上の機能にする`, gap, p.dev === 3 ? '実務版' : 'ステップアップ版')
    else
      miss(`難易度が高い（${devInfo[m.diff].label}向け）`, p.dev === 1 ? '縮小版：1 人用・端末内保存の画面だけを先に作る（通信・決済・常駐は後回し）' : '中核の機能に絞り、リアルタイム・決済は後から足す', gap, p.dev === 1 ? '入門版' : '機能を絞った版')
  }
  if (p.ai >= 0) {
    const addable = p.ai >= 1 && m.ai === 0 && m.opt.includes('A') && p.want.A !== 'no'
    if (p.ai === 0 && m.ai > 0) miss('AI が必須', 'AI 部分を外し、手入力・テンプレート・ルールで代わりにする', 1.5, 'AI なし版')
    else if (p.ai >= 1 && m.ai !== p.ai && !addable) {
      if (m.ai === 0) miss('AI を使わない', `AI 機能を新しく足す（例：${i.type === 'game' ? '問題・セリフの自動生成' : '要約・提案・自動分類'}）`, 1, 'AI 版')
      else if (m.ai > p.ai) miss(`AI の知識が足りない（${aiInfo[m.ai].label}が必要）`, `AI は${aiInfo[p.ai as AiLevel].label}範囲の簡易版にする`, m.ai - p.ai, 'AI 簡易版')
      else miss(`AI の使い方が${aiInfo[p.ai as AiLevel].label}より浅い`, p.ai >= 3 ? 'AI を端末内モデル・画像モデルで動かす' : 'AI に文書検索（RAG）・ツール呼び出しを加える', p.ai - m.ai, p.ai >= 3 ? '端末内 AI 版' : 'AI 強化版')
    }
    if (addable) notes.push(`AI 機能（${aiInfo[p.ai as AiLevel].label}）を足して作る`)
  }
  if (p.build === 'quick' && i.scale === '拡張') miss('拡張規模は試作向きではない', '最初は中核の 1 機能だけで試作する', 1, '試作版')
  if (p.build === 'design' && i.scale === '小規模' && !n.designPractice) miss('小さすぎて設計の効果が出にくい', '設計の練習として、層を分け機能を足す前提で作る', 1, '設計練習版')
  if (p.scale !== 'any' && i.scale !== p.scale) {
    const order = ['小規模', '中規模', '拡張']
    const gap = Math.abs(order.indexOf(i.scale) - order.indexOf(p.scale))
    miss(`規模が${i.scale}`, order.indexOf(i.scale) > order.indexOf(p.scale) ? `${p.scale}に縮めて中核の機能だけ作る` : `${p.scale}に広げる（ログイン・クラウド保存・管理機能を足す）`, gap, `${p.scale}版`)
  }
  if (hasGoal(p, 'portfolio') && n.showByDesign) notes.push('アピール：設計・テスト・UI の作り込み')
  else if (hasGoal(p, 'portfolio')) {
    // 条件で足す機能も含めて、端末内だけで終わらない技術（認証・通信・AI など）があるか
    const planned = planFor(i, p).features.filter((f) => SHOWCASE.includes(f))
    if (!planned.length) miss('技術の幅を見せにくい', 'ログインとクラウド保存、または外部 API 連携を足して見せ場を作る', 1, 'ポートフォリオ版')
    else notes.push(`アピール：${planned.map((f) => featureInfo[f].appeal).slice(0, 3).join('、')}`)
  }
  if (hasGoal(p, 'money') && n.adsOnly) notes.push('広告で収益化する')
  else if (hasGoal(p, 'money')) {
    const canPay = m.req.includes('P') || m.opt.includes('P')
    const ads = i.type === 'game' || i.type === 'media' || i.type === 'tool'
    if (!canPay && !ads) miss('課金・広告の入れどころが少ない', '有料プラン（上限解除・広告非表示）を付ける', 1, '有料プラン付き')
    else notes.push(canPay ? '課金・サブスクを入れられる' : '広告で収益化しやすいジャンル')
  }
  if (hasGoal(p, 'public') && m.req.includes('B')) notes.push('OS 連携はストア審査で理由の説明を求められやすい')
  for (const f of featureOrder) {
    const w = p.want[f]
    if (w === 'yes' && !m.req.includes(f) && !m.opt.includes(f)) miss(`${featureInfo[f].label}を入れる余地がない`, `${featureInfo[f].label}を新しく組み込む`, 1, `${featureInfo[f].label}付き`)
    if (w === 'yes' && !m.req.includes(f) && m.opt.includes(f)) notes.push(`${featureInfo[f].label}は追加機能として入れる`)
    if (w === 'no' && m.req.includes(f)) miss(`${featureInfo[f].label}が必須`, `${featureInfo[f].label}を使わない形に変える${f === 'L' ? '（端末内・匿名で使う）' : f === 'P' ? '（無料で提供）' : ''}`, 1.5, `${featureInfo[f].label}なし版`)
  }
  const ex = extra?.(i)
  if (ex) miss(ex.why, ex.fix, 1, ex.tag ?? '')
  return { ok: why.length === 0, why, notes, fixes, distance, tags: [...new Set(tags)] }
}

// ---------------- 条件から作る内容（プラン）を決める ----------------

export interface Plan {
  features: Feature[]
  /** 条件で追加した機能 */
  added: Feature[]
  /** 入れないことにした機能 */
  dropped: Feature[]
  pattern: string
  test: string
  todo: string[]
}

export function planFor(i: AppIdea, p0: Profile): Plan {
  const n = normalize(p0)
  const p = n.p
  const m = metaOf(i)
  const level = p.dev || m.diff
  const want = (f: Feature) => p.want[f] ?? 'any'
  const added = new Set<Feature>()
  const addIf = (f: Feature) => {
    if (m.opt.includes(f) && want(f) !== 'no') added.add(f)
  }
  // 「入れる」にした機能は、元の案になくても組み込む
  featureOrder.filter((f) => want(f) === 'yes').forEach((f) => added.add(f))
  // 条件に合わせて必須機能も外す：入れない指定、AI を使わない、はじめて向けの縮小版
  const shrink = p.dev === 1 && m.diff > 1 ? 'RPBG' : ''
  // ただし「入れる」にした機能は、縮小版でも必ず残す
  const reqDropped = m.req.filter((f) => want(f) !== 'yes' && (want(f) === 'no' || (f === 'A' && p.ai === 0) || shrink.includes(f)))
  const req = m.req.filter((f) => !reqDropped.includes(f))
  // AI の知識を選んだら、AI を使わない案にも AI 機能を足して作る
  if (p.ai >= 1 && p.want.A !== 'no') added.add('A')
  if (level === 3) m.opt.forEach(addIf)
  if (level === 2 && !p.build.startsWith('q')) m.opt.filter((f) => 'LNX'.includes(f)).forEach(addIf)
  if (p.ai >= 1) addIf('A')
  if (hasGoal(p, 'portfolio')) ['L', 'X', 'A'].forEach((f) => addIf(f as Feature))
  if (hasGoal(p, 'public')) addIf('N')
  if (hasGoal(p, 'money')) {
    // 課金も広告も入れにくい案は「有料プラン」を足す調整をするので、決済を作る内容に入れる
    const ads = i.type === 'game' || i.type === 'media' || i.type === 'tool'
    if (m.opt.includes('P') || !ads) {
      if (want('P') !== 'no') added.add('P')
    }
  }
  if (p.build === 'quick' && level < 3) (['R', 'B', 'G'] as Feature[]).filter((f) => want(f) !== 'yes').forEach((f) => added.delete(f))
  // ポートフォリオで見せ場がない案は、ログイン（クラウド保存）を足して作る
  // 見せ場が 1 つもないときは、条件で使える機能（入れない・AI 不使用・縮小で外した機能を除く）から 1 つ足す
  const canShow = (f: Feature) => want(f) !== 'no' && !(f === 'A' && p.ai === 0) && !reqDropped.includes(f)
  const visibleNow = [...req, ...added].filter((f) => canShow(f) || req.includes(f))
  let portfolioByDesign = n.showByDesign
  if (hasGoal(p, 'portfolio') && !n.showByDesign && !visibleNow.some((f) => SHOWCASE.includes(f))) {
    const pick = ([...'LXCAR'] as Feature[]).find(canShow)
    if (pick) added.add(pick)
    else portfolioByDesign = true
  }
  // 「入れない」にした機能は、どこから来ても必ず外す
  const dropped = [...new Set([...reqDropped, ...m.opt.filter((f) => want(f) === 'no')])]
  const features = [...req, ...[...added].filter((f) => !req.includes(f) && !reqDropped.includes(f))].filter((f) => want(f) !== 'no')

  const sp = suitedPatterns(i)
  const pick = (...ps: Pattern[]) => patterns.find((x) => x.id === (ps.find((q) => sp.includes(q)) ?? sp[0]))!.name
  const big = features.length >= 4
  const pattern =
    p.build === 'quick' ? (level === 1 ? pick('single', 'mv') : pick('mv', 'mvvm', 'mvc'))
      : p.build === 'design' ? pick('ddd', 'clean', 'mvvm', 'mvi', 'mvp')
        : level === 1 && hasGoal(p, 'portfolio') ? pick('mvvm', 'mv')
          : level === 1 ? pick('single', 'mv', 'mvc')
          : level === 3 || big ? pick('clean', 'ddd', 'mvvm', 'mvp') : pick('mvvm', 'mvi', 'mvc', 'mv')

  const test =
    level === 1 && !hasGoal(p, 'portfolio') ? '手動で動作確認（慣れたらロジックの単体テストを 1 つ書く）'
      : level === 1 ? 'ロジックの単体テストを数本（テストを書けることを見せる）'
      : level === 3 || p.build === 'design' ? '単体テスト + UI テスト + CI（GitHub Actions で自動実行）。設計からなら TDD も'
        : 'ViewModel・ロジックの単体テスト'

  const todo: string[] = []
  if (p.build === 'design') todo.push('先に画面遷移図・データモデル（ER 図）・層構成を書く')
  if (p.build === 'quick') todo.push('まず 1 画面で動かし、使いながら機能を足す')
  if (features.includes('L')) todo.push('ログイン（Firebase Auth / Supabase Auth、iOS は Sign in with Apple も）')
  if (features.includes('P')) todo.push(i.type === 'commerce' ? '決済（物販は Stripe、デジタル商品はアプリ内課金）' : 'アプリ内課金・サブスク（StoreKit / Play Billing、RevenueCat）')
  if (features.includes('A')) todo.push(`AI：${aiInfo[(p.ai >= 1 ? p.ai : Math.max(1, m.ai)) as AiLevel].desc}（API キーはサーバー側に置く）`)
  if (features.includes('R')) todo.push('リアルタイム同期（Firestore / Supabase Realtime）')
  if (hasGoal(p, 'portfolio')) todo.push('README に目的・構成図・工夫した点、デモ動画、GitHub で公開')
  if (hasGoal(p, 'public')) todo.push('ストア申請・プライバシーポリシー・クラッシュ収集（Crashlytics など）')
  if (hasGoal(p, 'money') && !features.includes('P')) todo.push('広告（AdMob）で収益化')
  if (portfolioByDesign) todo.push('設計図・テスト・UI の作り込みで技術力を見せる')
  const hardYes = features.filter((f) => HARD.includes(f) && want(f) === 'yes')
  if (p.dev === 1 && hardYes.length) todo.push(`${hardYes.map((f) => featureInfo[f].label).join('・')}ははじめてには難しいので、最後に 1 つずつ足す`)
  if (level === 3) todo.push('CI/CD・エラー監視・分析で運用まで作る')
  return { features, added: features.filter((f) => !m.req.includes(f)), dropped, pattern, test, todo }
}

export function planHtml(i: AppIdea, p: Profile, compact = false): string {
  const pl = planFor(i, p)
  const f = (x: Feature, cls: string) => `<span class="rounded px-1.5 py-0.5 ${cls}">${featureInfo[x].icon} ${featureInfo[x].label}</span>`
  return `
    <div class="mt-3 rounded-lg border border-emerald-400/25 bg-emerald-400/5 p-2.5 text-[11px] text-slate-300">
      <p class="font-semibold text-emerald-200">この条件で作る内容</p>
      <div class="mt-1.5 flex flex-wrap gap-1">${pl.features.map((x) => f(x, pl.added.includes(x) ? 'bg-emerald-400/20 text-emerald-100' : 'bg-white/10')).join('')}${pl.dropped
        .map((x) => f(x, 'bg-rose-400/10 text-rose-200/70 line-through'))
        .join('')}${pl.features.length ? '' : '<span class="text-slate-500">画面だけで完結</span>'}</div>
      <p class="mt-1.5">設計：<b class="text-white">${pl.pattern}</b>　テスト：${pl.test}</p>
      ${compact ? '' : `<ul class="mt-1 list-disc space-y-0.5 pl-4">${pl.todo.map((t) => `<li>${t}</li>`).join('')}</ul>`}
    </div>`
}

export interface Candidate {
  idea: AppIdea
  exact: boolean
  verdict: Verdict
}

/** 1 ジャンルで必ず出す候補の数 */
export const MIN_PER_GENRE = 5

/**
 * ジャンルの候補。条件にぴったり合う案をすべて出し、5 件に満たなければ
 * 「調整すれば作れる」近い案（条件からの遠さが小さい順）で 5 件まで補う
 */
export function candidatesFor(type: AppIdea['type'], p: Profile, extra?: Parameters<typeof judgeIdea>[2]): Candidate[] {
  const all = appIdeas
    .filter((i) => i.type === type)
    .map((idea) => {
      const verdict = judgeIdea(idea, p, extra)
      return { idea, exact: verdict.ok, verdict }
    })
  const exact = all.filter((c) => c.exact)
  const near = all.filter((c) => !c.exact).sort((a, b) => a.verdict.distance - b.verdict.distance)
  return [...exact, ...near.slice(0, Math.max(0, MIN_PER_GENRE - exact.length))]
}

/** 派生版の名前（元の案を条件に合わせて作り替えたもの） */
export function variantName(c: Candidate): string {
  return c.exact ? c.idea.name : `${c.idea.name}【${(c.verdict.tags.length ? c.verdict.tags : ['条件に合わせた版']).slice(0, 3).join('・')}】`
}

/** 全ジャンルの候補数と、そのまま作れる案の数 */
export function totals(p: Profile): { all: number; exact: number } {
  const types = [...new Set(appIdeas.map((i) => i.type))]
  const cs = types.flatMap((t) => candidatesFor(t, p))
  return { all: cs.length, exact: cs.filter((c) => c.exact).length }
}

export const isActive = (p: Profile): boolean =>
  p.dev !== 0 || p.ai !== -1 || p.build !== 'any' || p.goals.length > 0 || p.scale !== 'any' || Object.values(p.want).some((w) => w && w !== 'any')

export const matches = (p: Profile) => (i: AppIdea) => judgeIdea(i, p).ok

export function matchCount(p: Profile): number {
  return appIdeas.filter(matches(p)).length
}

// ---------------- 表示 ----------------

const chip = (attr: string, v: string | number, label: string, on: boolean, title = '') =>
  `<button type="button" ${attr}="${v}" ${title ? `title="${title}"` : ''} class="rounded-full px-3 py-1 text-xs transition ${
    on ? 'bg-amber-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
  }">${label}</button>`

const row = (label: string, body: string) =>
  `<div class="flex flex-col gap-1.5 sm:flex-row sm:items-start"><p class="w-32 shrink-0 pt-1 text-xs font-semibold text-slate-300">${label}</p><div class="flex flex-wrap gap-1.5">${body}</div></div>`

/** 条件パネル。クリックは data-pf-* で受け取る */
/** noGoal：目的の行を出さない（ステップ形式では ② で聞くため） */
export function profileHtml(p: Profile, opts: { noGoal?: boolean; noFeat?: boolean; featOnly?: boolean; simple?: boolean } = {}): string {
  const featBtns = featureOrder
    .map((f) => {
      const w = p.want[f] ?? 'any'
      const style =
        w === 'yes' ? 'bg-emerald-400 font-semibold text-slate-900' : w === 'no' ? 'bg-rose-400/80 font-semibold text-slate-900 line-through' : 'border border-white/15 hover:bg-white/10'
      const mark = w === 'yes' ? '入れる' : w === 'no' ? '入れない' : opts.simple ? '' : 'どちらでも'
      return `<button type="button" data-pf-feat="${f}" class="rounded-full px-3 py-1 text-xs transition ${style}">${featureInfo[f].icon} ${featureInfo[f].label}<span class="ml-1 text-[10px] opacity-70">${mark}</span></button>`
    })
    .join('')
  const t = totals(p)
  const conflicts = normalize(p).conflicts
  if (opts.featOnly) return `<div class="flex flex-wrap gap-1.5">${featBtns}</div>`
  return `
    <div class="space-y-2.5">
      ${row('開発者レベル', [chip('data-pf-dev', 0, '指定なし', p.dev === 0), ...([1, 2, 3] as DevLevel[]).map((d) => chip('data-pf-dev', d, devInfo[d].label, p.dev === d, devInfo[d].desc))].join(''))}
      ${row('AI の知識', [chip('data-pf-ai', -1, '指定なし', p.ai === -1), ...([0, 1, 2, 3] as AiLevel[]).map((a) => chip('data-pf-ai', a, aiInfo[a].label, p.ai === a, aiInfo[a].desc))].join(''))}
      ${row('作り方', [chip('data-pf-build', 'any', '指定なし', p.build === 'any'), ...(Object.keys(buildInfo) as Exclude<Build, 'any'>[]).map((b) => chip('data-pf-build', b, buildInfo[b].label, p.build === b, buildInfo[b].desc))].join(''))}
      ${opts.noGoal ? '' : row('目的<br><span class="font-normal text-slate-500">複数可</span>', [chip('data-pf-goal', 'any', '指定なし', !p.goals.length), ...(Object.keys(goalInfo) as Exclude<Goal, 'any'>[]).map((g) => chip('data-pf-goal', g, goalInfo[g].label, hasGoal(p, g), goalInfo[g].desc))].join(''))}
      ${row('規模', [chip('data-pf-scale', 'any', '指定なし', p.scale === 'any'), ...(['小規模', '中規模', '拡張'] as Scale[]).map((s) => chip('data-pf-scale', s, s, p.scale === s))].join(''))}
      ${opts.noFeat ? '' : row('入れる機能<br><span class="font-normal text-slate-500">押すたびに切り替え</span>', featBtns)}
      <div class="flex flex-wrap items-center gap-3 pt-1 text-xs">
        <span class="text-slate-300">条件に合うアプリ案：<b class="text-base text-amber-200">${t.all}</b> 件<span class="text-slate-500">（全ジャンル ${MIN_PER_GENRE} 件以上${
          isActive(p) && t.exact ? `・そのまま作れる案 ${t.exact} 件` : ''
        }${isActive(p) && t.all > t.exact ? `・🧩 条件に合わせた派生版 ${t.all - t.exact} 件` : ''}）</span></span>
        ${isActive(p) ? '<button type="button" data-pf-reset class="rounded-full border border-white/15 px-3 py-1 hover:bg-white/10">条件をリセット</button>' : ''}
        ${p.goals.length > 0 && !opts.noGoal ? `<span class="text-slate-500">${p.goals.map((g) => goalInfo[g].desc).join(' ／ ')}</span>` : ''}
      </div>
      ${
        conflicts.length
          ? `<div class="rounded-lg border border-sky-400/30 bg-sky-400/10 p-2.5 text-xs text-sky-100"><p class="font-semibold">ぶつかる条件をこう解釈しました</p><ul class="mt-1 space-y-0.5">${conflicts
              .map((c) => `<li>・${c.text} → <b>${c.resolve}</b></li>`)
              .join('')}</ul></div>`
          : ''
      }
    </div>`
}

/** twoState：機能を「入れる ↔ どちらでも」の 2 段階で切り替える（はじめてモードの ⑦ 用） */
export function handleProfileClick(target: HTMLElement, p: Profile, opts: { twoState?: boolean } = {}): Profile | null {
  const btn = target.closest<HTMLButtonElement>('button')
  if (!btn) return null
  const d = btn.dataset
  if (d.pfReset !== undefined) return emptyProfile()
  if (d.pfDev) return { ...p, dev: Number(d.pfDev) as Profile['dev'] }
  if (d.pfAi) return { ...p, ai: Number(d.pfAi) as Profile['ai'] }
  if (d.pfBuild) return { ...p, build: d.pfBuild as Build }
  if (d.pfGoal) {
    if (d.pfGoal === 'any') return { ...p, goals: [] }
    const g = d.pfGoal as Exclude<Goal, 'any'>
    return { ...p, goals: hasGoal(p, g) ? p.goals.filter((x) => x !== g) : [...p.goals, g] }
  }
  if (d.pfScale) return { ...p, scale: d.pfScale as Profile['scale'] }
  if (d.pfFeat) {
    const f = d.pfFeat as Feature
    const cur = p.want[f] ?? 'any'
    const next: FeatWant = opts.twoState ? (cur === 'yes' ? 'any' : 'yes') : cur === 'any' ? 'yes' : cur === 'yes' ? 'no' : 'any'
    return { ...p, want: { ...p.want, [f]: next } }
  }
  return null
}

/** カードに付けるバッジ（難易度・AI・機能） */
export function ideaBadges(i: AppIdea, p: Profile): string {
  const m = metaOf(i)
  const v = judgeIdea(i, p)
  const feat = (f: Feature, req: boolean) =>
    `<span title="${featureInfo[f].label}${req ? '（必須）' : '（追加できる）'}" class="rounded px-1 ${req ? 'bg-white/10' : 'opacity-40'}">${featureInfo[f].icon}</span>`
  return `
    <div class="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
      <span class="rounded bg-white/5 px-1.5">${devInfo[m.diff].label}</span>
      ${m.ai ? `<span class="rounded bg-violet-500/15 px-1.5 text-violet-200">AI：${aiInfo[m.ai].label}</span>` : ''}
      <span class="ml-1">${m.req.map((f) => feat(f, true)).join('')}${m.opt.map((f) => feat(f, false)).join('')}</span>
    </div>
    ${v.notes.length ? `<p class="mt-1.5 text-[11px] text-emerald-200/80">✓ ${v.notes.join(' / ')}</p>` : ''}`
}
