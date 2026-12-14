# mobile-lang-trends

iOS / Android アプリを作るときの技術選びをまとめたページです。「何を作るか」から順に答えていくと、言語・設計パターン・状態管理・データの置き場所（端末内 DB・クラウド・独自 API）までひと通り決まります。

## 公開ページ

**https://sigu-f7a231.github.io/mobile-lang-trends/**

`develop` ブランチに push すると、GitHub Actions でビルドして GitHub Pages に自動で公開されます。

## 主な内容

- ステップで決める：条件・ジャンル・アプリ案・目的・対象 OS などに答えると、構成がまとめて決まる
- アプリのアイデア集（開発レベル・目的・入れる機能で絞り込み）
- 言語の比較、ネイティブとクロス開発の比較
- 設計パターンとファイル構成、状態管理、ライフサイクルなどの基礎
- DB・クラウド構成・API の言語
- 2008〜2026 年の年表

内容は 2026 年 12 月時点の公開情報をもとにした編集上の目安です。

## 手元で動かす

```bash
npm install
npm run dev
```

ビルド：

```bash
npm run build
```

使っているもの：Vite・TypeScript・Tailwind CSS
