// 「ライブラリを使う／標準のみ」の切り替え（ページ全体で共通）
// 標準 = OS・フレームワーク・その公式チームが提供するもの（第三者の追加ライブラリを使わない）

export type LibMode = 'all' | 'standard'

let mode: LibMode = 'all'
export const libMode = (): LibMode => mode
export const setLibMode = (m: LibMode): void => {
  mode = m
}
export const standardOnly = (): boolean => mode === 'standard'

/** 切り替えボタン。クリックは data-lib で受け取る（main.ts でページ全体を描き直す） */
export function libToggleHtml(): string {
  const btn = (m: LibMode, label: string) =>
    `<button type="button" data-lib="${m}" class="rounded-full px-3.5 py-1.5 text-sm transition ${
      mode === m ? 'bg-white font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'
    }">${label}</button>`
  return `
    <div class="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
      <span class="text-sm font-semibold text-slate-300">📦 ライブラリ</span>
      ${btn('all', '🔥 ライブラリも使う')}
      ${btn('standard', '🧱 標準のみ')}
      <span class="text-xs text-slate-500">${
        mode === 'standard' ? '公式（OS・フレームワーク・その開発チーム）が提供するものだけ表示中' : '標準と、追加ライブラリの両方を表示中'
      }</span>
    </div>`
}

export const noStandardNote = (what: string) =>
  `<p class="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">🧱 ${what}は標準（公式）の仕組みがありません。作るには追加ライブラリが必要です（「ライブラリも使う」で候補を表示）。</p>`
