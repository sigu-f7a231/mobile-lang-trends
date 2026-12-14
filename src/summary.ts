// 「ステップで決める」で決めた内容のまとめ（モーダル表示とテキストコピー用）

import type { AppIdea } from './appIdeas'
import { comboFacts, type ComboState } from './combo'
import { buildEntries, caSummary, patterns, renderTree, type CaState } from './codeArch'
import { featureInfo, type Plan } from './ideaFilter'
import { basics } from './stackBasics'
import { complexityInfo, fitLevel, stackLabel, stateOptions, type StateState } from './stateMgmt'

export interface SummaryInput {
  idea: AppIdea
  ideaChosen: boolean
  typeLabel: string
  goalLabel: string
  targetLabel: string
  skillLabel: string
  priorityLabel: string | null
  recommended: string
  combo: ComboState
  ca: CaState
  feature: string
  state: StateState
  standardOnly: boolean
  backend: { local: boolean; cloud: boolean; api: boolean }
  localName: string
  cloudName: string
  archName: string | null
  apiName: string | null
  profileActive: boolean
  plan: Plan
}

export interface Summary {
  html: string
  text: string
}

interface Part {
  title: string
  rows: [string, string][]
  lists?: { label: string; items: string[]; tone?: 'plus' | 'minus' | 'todo' }[]
  pre?: { label: string; body: string }
}

export function buildSummary(x: SummaryInput): Summary {
  const st = x.combo.stack
  const f = comboFacts(x.combo)
  const pinfo = patterns.find((p) => p.id === x.combo.pattern)!
  const so = stateOptions.find((o) => o.id === x.state.selected[st])
  const b = basics[st]
  const tree = renderTree(`my_app/  （${stackLabel[st]}）`, buildEntries(st, x.ca.pattern, x.ca.org, x.ca.tdd, x.ca.scale, x.feature))
  const feats = x.plan.features.map((k) => `${featureInfo[k].icon} ${featureInfo[k].label}`)

  const parts: Part[] = [
    {
      title: '作るもの',
      rows: [
        ['アプリ', `${x.idea.icon} ${x.idea.name}（${x.idea.scale}）${x.ideaChosen ? '' : '　※ アプリ案は未選択のため、ジャンルの先頭の案'}`],
        ['ジャンル', x.typeLabel],
        ['目的', x.goalLabel],
        ['対象 OS', x.targetLabel],
        ['入れる機能', feats.length ? feats.join('・') : '特になし'],
      ],
    },
    {
      title: '言語・フレームワーク',
      rows: [
        ['選んだもの', `${stackLabel[st]}　${f.stackLevel}`],
        ['診断のおすすめ', x.recommended],
        ['今の得意分野', x.skillLabel],
        ...(x.priorityLabel ? ([['重視すること', x.priorityLabel]] as [string, string][]) : []),
      ],
      lists: [
        { label: 'このアプリで使うメリット', items: f.plus.slice(0, 3), tone: 'plus' },
        { label: '注意点', items: f.minus.slice(0, 3), tone: 'minus' },
        ...(f.adjustments.length ? [{ label: 'この組み合わせで作るための調整', items: f.adjustments, tone: 'todo' as const }] : []),
      ],
    },
    {
      title: '設計パターン・ファイル構成',
      rows: [
        ['設計パターン', `${pinfo.name}　${f.patternLevel}（${f.patternWhy}）`],
        ['フォルダの分け方', x.ca.pattern === 'single' ? '1 ファイルにまとめる' : x.ca.org === 'feature' ? '機能ごと（feature-first）' : '層ごと（layer-first）'],
        ['開発の進め方', x.ca.tdd ? 'テスト駆動（TDD）' : '通常（テストはあとから）'],
        ['まとめ', caSummary(x.ca)],
      ],
      pre: { label: 'ファイル構成', body: tree },
    },
    {
      title: '状態管理',
      rows: [
        ['選んだもの', so ? `${so.name}（${so.origin === 'standard' ? '標準' : 'ライブラリ'}・${so.trend}）` : '—'],
        ['アプリの性質', `${complexityInfo[x.state.complexity].label}　→ ${so ? fitLevel(so.fit[x.state.complexity]) : ''}`],
        ['ライブラリ', x.standardOnly ? '標準のみ' : 'ライブラリも使う'],
        ...(f.statePair ? ([['設計との相性', f.statePair]] as [string, string][]) : []),
      ],
      lists: so
        ? [
            { label: '良い点', items: so.pros, tone: 'plus' },
            { label: '気をつける点', items: so.cons, tone: 'minus' },
          ]
        : [],
    },
    {
      title: 'データの置き場所',
      rows: [
        ...(x.backend.local ? ([[x.backend.api ? '端末内 DB（キャッシュ）' : '端末内 DB', x.localName]] as [string, string][]) : []),
        ...(x.backend.cloud ? ([['クラウド', x.cloudName]] as [string, string][]) : []),
        ...(x.archName && x.backend.cloud ? ([['クラウド構成', x.archName]] as [string, string][]) : []),
        ...(x.apiName && x.backend.api ? ([['独自 API', x.apiName]] as [string, string][]) : []),
        ...(!x.backend.local && !x.backend.cloud ? ([['保存', 'なし（画面だけで完結）']] as [string, string][]) : []),
      ],
    },
    {
      title: `${stackLabel[st]} で気をつけること`,
      rows: [
        ['画面のライフサイクル', b.lifecycle.screenFlow.join(' → ')],
        ['画面遷移', [...b.navigation.standard, ...b.navigation.trend].map((c) => c.name).join(' / ')],
        ['非同期処理', b.async.keywords.slice(0, 3).join(' / ')],
        ['必要なパソコン', b.dev.machine],
      ],
      lists: [{ label: 'つまずきやすい点', items: b.lifecycle.pitfalls.slice(0, 2), tone: 'minus' }],
    },
    {
      title: '次にやること',
      rows: [['テスト', x.plan.test]],
      lists: [{ label: '作る順番', items: x.plan.todo, tone: 'todo' }],
    },
  ]

  return { html: toHtml(parts), text: toText(x, parts) }
}

const mark = { plus: '＋', minus: '−', todo: '□' } as const
const markColor = { plus: 'text-emerald-400', minus: 'text-rose-400', todo: 'text-amber-300' } as const

function toHtml(parts: Part[]): string {
  return parts
    .map(
      (p, n) => `
    <section class="${n ? 'mt-6 border-t border-white/10 pt-5' : ''}">
      <h3 class="text-base font-bold text-white">${n + 1}. ${p.title}</h3>
      <dl class="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
        ${p.rows.map(([k, v]) => `<dt class="text-slate-500">${k}</dt><dd class="text-slate-200">${v}</dd>`).join('')}
      </dl>
      ${(p.lists ?? [])
        .filter((l) => l.items.length)
        .map(
          (l) => `<div class="mt-3"><p class="text-xs font-semibold text-slate-400">${l.label}</p><ul class="mt-1 space-y-0.5 text-sm text-slate-200">${l.items
            .map((t) => `<li class="flex gap-2"><span class="${markColor[l.tone ?? 'todo']}">${mark[l.tone ?? 'todo']}</span><span>${t}</span></li>`)
            .join('')}</ul></div>`,
        )
        .join('')}
      ${
        p.pre
          ? `<details class="mt-3"><summary class="cursor-pointer text-xs font-semibold text-slate-400">${p.pre.label}を表示</summary><pre class="mt-2 overflow-x-auto rounded-lg bg-black/20 p-3 text-xs leading-relaxed text-slate-200">${p.pre.body}</pre></details>`
          : ''
      }
    </section>`,
    )
    .join('')
}

function toText(x: SummaryInput, parts: Part[]): string {
  const lines = [`# ${x.idea.name} の構成メモ`, '']
  parts.forEach((p, n) => {
    lines.push(`## ${n + 1}. ${p.title}`)
    p.rows.forEach(([k, v]) => lines.push(`- ${k}：${v}`))
    ;(p.lists ?? [])
      .filter((l) => l.items.length)
      .forEach((l) => {
        lines.push(`- ${l.label}`)
        l.items.forEach((t) => lines.push(`  - ${l.tone === 'todo' ? '[ ] ' : ''}${t}`))
      })
    if (p.pre) lines.push('', '```', p.pre.body, '```')
    lines.push('')
  })
  return lines.join('\n')
}
