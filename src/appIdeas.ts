// ジャンルごとの具体的なアプリ案（「どんなアプリを作るか」をイメージするための参考候補）

import type { AppKind, AppType } from './appTypes'

export type Scale = '小規模' | '中規模' | '拡張'

export interface AppIdea {
  id: string
  type: AppType
  icon: string
  name: string
  desc: string
  scale: Scale
  /** 技術選びのヒント（診断結果の注意点にも表示） */
  hint: string
  /** ジャンルの既定と違う判定をしたい場合（例：クイズはゲームでもエンジン不要） */
  kind?: AppKind
  /** AI（LLM・画像生成）を使うか。未指定ならジャンルの既定 */
  ai?: boolean
}

export const scaleStyle: Record<Scale, string> = {
  小規模: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  中規模: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  拡張: 'bg-violet-500/15 text-violet-300 ring-violet-500/30',
}

export const scaleNote: Record<Scale, string> = {
  小規模: '1 人・数週間で作れる。最初の 1 本におすすめ',
  中規模: 'ログイン・クラウド保存など複数の機能を組み合わせる',
  拡張: '小規模アプリを育てた先にある本格的なサービス',
}

export const appIdeas: AppIdea[] = [
  // ---------- ツール・ユーティリティ ----------
  { id: 'memo', type: 'tool', icon: '📝', name: 'メモ帳・クイックメモ', scale: '小規模', desc: '思いついたことをすぐ書いて、タグや検索で探せるメモ', hint: '端末内 DB だけで完結。最初の 1 本に最適' },
  { id: 'qr', type: 'tool', icon: '🔳', name: 'QR・バーコード読み取り', scale: '小規模', desc: 'カメラで読み取って URL を開く・履歴を残す', hint: 'カメラと ML Kit / Vision を使う。各フレームワークにプラグインあり' },
  { id: 'kakeibo', type: 'tool', icon: '💰', name: '家計簿', scale: '小規模', desc: '支出を記録してグラフ化。レシート撮影で自動入力すれば中規模に', hint: 'グラフ表示と端末内 DB が中心。AI 読み取りを足すと API が必要' },
  { id: 'timer', type: 'tool', icon: '⏱️', name: 'タイマー・ポモドーロ', scale: '小規模', desc: '作業と休憩を繰り返す集中タイマー', hint: 'バックグラウンド通知とウィジェット・ロック画面表示がポイント' },
  { id: 'converter', type: 'tool', icon: '🧮', name: '計算機・単位換算', scale: '小規模', desc: '割り勘・単位変換・税込計算などの便利計算', hint: '画面だけで完結。UI の作り込みが差別化' },
  { id: 'ocr', type: 'tool', icon: '🔤', name: '写真から文字起こし（OCR）', scale: '中規模', desc: '書類やホワイトボードを撮影してテキスト化・翻訳', hint: '端末内 OCR（ML Kit / Vision）なら無料。高精度なら AI API' },
  { id: 'checklist', type: 'tool', icon: '✅', name: '持ち物・チェックリスト', scale: '小規模', desc: '旅行・出張・買い物などのテンプレート付きチェックリスト', hint: '端末内保存のみで OK。家族と共有するならクラウド同期' },
  { id: 'widget', type: 'tool', icon: '🧩', name: 'ホーム画面ウィジェット集', scale: '中規模', desc: 'カウントダウン・名言・天気などをホーム画面に表示', hint: 'ウィジェットは各 OS ネイティブ（WidgetKit / Glance）で実装が必要' },

  // ---------- 秘書・タスク管理 ----------
  { id: 'todo', type: 'assistant', icon: '☑️', name: 'TODO リスト', scale: '小規模', desc: 'やることを登録して期限通知。秘書アプリの出発点', hint: '端末内 DB + 通知だけで作れる。ここから AI・共有・在庫へ拡張できる', ai: false, kind: 'tool' },
  { id: 'reminder', type: 'assistant', icon: '⏰', name: '予定・リマインダー', scale: '小規模', desc: 'カレンダーと連携して予定前に通知', hint: 'EventKit（iOS）/ CalendarContract（Android）との連携が鍵', ai: false },
  { id: 'voice-memo', type: 'assistant', icon: '🎙️', name: '音声メモ → AI 要約', scale: '中規模', desc: '話した内容を文字起こしして、要点とやることを自動抽出', hint: '音声認識は端末内、要約は AI API。API キーはサーバー側に置く' },
  { id: 'ai-secretary', type: 'assistant', icon: '🤵', name: 'AI チャット秘書', scale: '中規模', desc: '「明日 10 時に会議」と話しかけると予定登録まで代行', hint: 'LLM のツール呼び出し（Function Calling）でカレンダー操作をつなぐ' },
  { id: 'morning-brief', type: 'assistant', icon: '🌅', name: '朝のまとめ通知', scale: '中規模', desc: '今日の予定・天気・ニュースを AI がまとめて毎朝通知', hint: 'サーバー側の定期実行（Cloud Scheduler / EventBridge）と通知' },
  { id: 'family-tasks', type: 'assistant', icon: '👨‍👩‍👧', name: '家族の共有タスク・買い物リスト', scale: '中規模', desc: '家族で同じリストをリアルタイムに共有', hint: 'リアルタイム同期のクラウド（Firestore / Supabase）が必須', ai: false },
  { id: 'stock', type: 'assistant', icon: '📦', name: '在庫管理（TODO の拡張）', scale: '拡張', desc: '家の日用品ストックから始めて、お店の在庫・発注管理まで広げられる', hint: 'TODO の「やること」を「物と数量」に変えた発展形。複数人・SQL が必要になったら業務アプリへ', ai: false },
  { id: 'receipt', type: 'assistant', icon: '🧾', name: '経費・領収書管理', scale: '拡張', desc: '領収書を撮るだけで AI が金額・日付・科目を読み取り', hint: '画像 → AI で構造化データにする処理をサーバー側で行う' },

  // ---------- 業務・管理 ----------
  { id: 'inventory', type: 'business', icon: '🏷️', name: '在庫管理（バーコード入出庫）', scale: '中規模', desc: '商品のバーコードを読んで入庫・出庫・棚卸し', hint: 'バーコード読み取り + SQL（数量の整合性）が重要' },
  { id: 'reservation', type: 'business', icon: '📅', name: '予約・受付管理', scale: '中規模', desc: '美容室・教室・クリニックの予約枠と受付', hint: '同時予約の取り合いを防ぐトランザクションが必要 → SQL 系 DB が向く' },
  { id: 'shift', type: 'business', icon: '🕘', name: '勤怠・シフト管理', scale: '中規模', desc: '出退勤打刻とシフト希望の提出・調整', hint: '位置情報・打刻の改ざん対策。管理者用 Web 画面もセットで' },
  { id: 'crm', type: 'business', icon: '🤝', name: '顧客管理・営業日報', scale: '中規模', desc: '顧客情報と商談メモ・日報を記録して共有', hint: '権限管理（誰がどのデータを見られるか）の設計が重要' },
  { id: 'inspection', type: 'business', icon: '📋', name: '現場点検・報告書', scale: '中規模', desc: '写真付きでチェック項目を入力し、PDF 報告書を出力', hint: 'オフラインで入力 → 電波のある所で同期する設計' },
  { id: 'manual-rag', type: 'business', icon: '📚', name: '社内マニュアル AI 検索', scale: '拡張', desc: '社内文書を読み込ませて質問に答える AI', hint: 'RAG（ベクトル検索 + LLM）。Python + LangChain / LlamaIndex が定番', ai: true },
  { id: 'order', type: 'business', icon: '🧾', name: '受発注・見積もり', scale: '拡張', desc: '取引先からの注文受付と見積書・請求書の発行', hint: '会計・基幹システムとの連携 API が必要になる' },

  // ---------- RPA・自動化 ----------
  { id: 'auto-send', type: 'rpa', icon: '📨', name: '定時メッセージ・通知の自動送信', scale: '小規模', desc: '決まった時間に自分や家族へ通知・メッセージを送る', hint: 'Android は WorkManager、iOS はショートカットのオートメーション連携' },
  { id: 'notif-forward', type: 'rpa', icon: '🔀', name: '通知の自動転送・振り分け', scale: '小規模', desc: '特定アプリの通知を Slack / LINE / メールへ転送', hint: 'Android の NotificationListenerService で実現。iOS では不可' },
  { id: 'photo-organize', type: 'rpa', icon: '🗃️', name: '写真・ファイルの自動整理', scale: '小規模', desc: '日付・場所・内容で写真を自動分類・バックアップ', hint: '端末内で完結させるとプライバシー面でも安心' },
  { id: 'web-watch', type: 'rpa', icon: '👀', name: 'Web ページの更新監視', scale: '中規模', desc: '価格・在庫・予約の空きを定期チェックして通知', hint: '監視処理はサーバー側の定期実行の方が確実（スマホは制限が多い）' },
  { id: 'auto-input', type: 'rpa', icon: '⌨️', name: '定型操作・フォーム入力の自動化', scale: '中規模', desc: '毎日同じアプリ操作をボタン 1 つで再現（Android）', hint: 'AccessibilityService を使う。Google Play では用途の申告が必要' },
  { id: 'geo-trigger', type: 'rpa', icon: '📍', name: '場所・時間で自動実行', scale: '中規模', desc: '帰宅したら照明 ON、会社に着いたらマナーモードなど', hint: 'ジオフェンスとスマート家電 API の連携' },
  { id: 'pc-remote', type: 'rpa', icon: '🖥️', name: 'スマホから PC 作業を実行', scale: '拡張', desc: 'スマホのボタンで PC 側の RPA・スクリプトを起動', hint: 'スマホ → API → PC 側エージェントの構成。独自 API が必要' },

  // ---------- 画像生成・クリエイティブ ----------
  { id: 'illust-gen', type: 'creative', icon: '🖼️', name: 'イメージしたイラストを生成', scale: '中規模', desc: '言葉やラフスケッチから、思い描いたイラストを AI が描く', hint: '画像生成 API（Imagen / Bedrock / Azure OpenAI など）をサーバー経由で呼ぶ' },
  { id: 'yonkoma', type: 'creative', icon: '🗯️', name: '4コマ漫画メーカー', scale: '中規模', desc: 'ネタを入れると AI が起承転結のセリフとコマ画像を作る', hint: '文章生成（LLM）→ 画像生成 → コマ割り合成の 3 段階。キャラの見た目を揃える工夫が鍵' },
  { id: 'stamp', type: 'creative', icon: '😺', name: 'アイコン・スタンプ・壁紙メーカー', scale: '小規模', desc: '写真や文字から SNS アイコン・スタンプ・壁紙を作る', hint: 'テンプレート合成なら端末内だけで作れる。AI 生成を足すと中規模' },
  { id: 'anime-filter', type: 'creative', icon: '🎭', name: '写真をアニメ風・イラスト風に変換', scale: '中規模', desc: '撮った写真を好きな画風に変換', hint: '画像変換 API か、端末内の軽量モデル（Core ML / TensorFlow Lite）' },
  { id: 'bg-remove', type: 'creative', icon: '✂️', name: '写真の背景消し・切り抜き', scale: '小規模', desc: '人物や商品を自動で切り抜いて背景を差し替え', hint: 'iOS の Vision / Android の ML Kit で端末内処理できる', ai: false, kind: 'tool' },
  { id: 'picture-book', type: 'creative', icon: '📖', name: '絵本・ストーリー生成', scale: '拡張', desc: '子どもの名前や好きなものから、文章と挿絵つきの絵本を作る', hint: '長い文章生成 + 複数枚の画像生成。生成コストの管理が重要' },
  { id: 'sns-design', type: 'creative', icon: '📣', name: 'SNS 投稿画像・チラシ自動デザイン', scale: '中規模', desc: '文章を入れると投稿用画像やチラシのレイアウトを提案', hint: 'LLM でレイアウト案を JSON 生成 → アプリ側で描画する方法が安い' },
  { id: 'voice-music', type: 'creative', icon: '🎵', name: 'ナレーション・BGM 生成', scale: '拡張', desc: '文章の読み上げ音声や動画用の BGM を生成', hint: '音声合成 API。著作権・利用規約の確認が必須' },

  // ---------- ニュース・情報 ----------
  { id: 'rss', type: 'media', icon: '🗞️', name: 'ニュースまとめ（RSS 集約）', scale: '小規模', desc: '好きなサイトの新着記事を 1 か所で読む', hint: '端末で RSS を直接読むだけなら DB は端末内で OK' },
  { id: 'news-ai', type: 'media', icon: '🧠', name: 'AI がニュースを 3 行要約', scale: '中規模', desc: '長い記事を AI が要約し、興味に合わせて並べ替え', hint: '記事収集と要約はサーバー側の定期処理。記事の著作権に注意', ai: true },
  { id: 'weather', type: 'media', icon: '⛅', name: '天気・防災・交通情報', scale: '小規模', desc: '現在地の天気・警報・電車の遅延をまとめて表示', hint: '公開 API の利用 + プッシュ通知。ウィジェットとの相性が良い' },
  { id: 'local-event', type: 'media', icon: '🎪', name: '地域・イベント情報', scale: '中規模', desc: '近くのイベント・お店の情報を地図と一緒に配信', hint: '地図 SDK と位置情報。投稿機能をつけると SNS に近づく' },
  { id: 'magazine', type: 'media', icon: '📰', name: 'ブログ・Web マガジンアプリ', scale: '中規模', desc: '自社メディアの記事配信と新着プッシュ通知', hint: 'CMS（microCMS / WordPress など）の API を読む構成が手軽' },
  { id: 'price-compare', type: 'media', icon: '🏷️', name: '価格比較・セール情報', scale: '中規模', desc: '欲しい商品の値下がりやセールを通知', hint: '価格の収集はサーバー側。各サイトの利用規約を確認' },
  { id: 'podcast', type: 'media', icon: '🎧', name: 'ポッドキャスト・動画プレイヤー', scale: '拡張', desc: '音声・動画の配信、バックグラウンド再生、オフライン保存', hint: 'バックグラウンド再生とダウンロード管理はネイティブ機能の比重が大きい' },

  // ---------- SNS・コミュニティ ----------
  { id: 'chat', type: 'social', icon: '💬', name: 'グループチャット', scale: '中規模', desc: '友人・チーム向けのメッセージアプリ', hint: 'リアルタイム通信（Firestore / Supabase Realtime / WebSocket）が必須' },
  { id: 'photo-sns', type: 'social', icon: '📷', name: '写真共有 SNS', scale: '中規模', desc: '写真を投稿していいね・コメント', hint: '画像の保存・縮小（Cloud Storage / S3）と不適切画像の対策' },
  { id: 'bbs', type: 'social', icon: '🗣️', name: '掲示板・Q&A コミュニティ', scale: '中規模', desc: '話題ごとのスレッドで質問・回答', hint: '通報・ブロック機能はストア審査でも求められる' },
  { id: 'circle', type: 'social', icon: '🙋', name: 'サークル・イベント出欠管理', scale: '小規模', desc: 'イベントの日程調整と出欠・連絡', hint: '小さく始められる SNS。認証 + 共有リストが中心' },
  { id: 'matching', type: 'social', icon: '💞', name: 'マッチング（趣味・仕事）', scale: '拡張', desc: '条件の合う人を探してメッセージ', hint: '本人確認・安全対策・通報対応など運用面の負担が大きい' },
  { id: 'live', type: 'social', icon: '📡', name: 'ライブ配信・音声ルーム', scale: '拡張', desc: 'リアルタイムの映像・音声配信', hint: 'WebRTC やマネージドな配信サービス（Agora / Amazon IVS など）を利用' },

  // ---------- EC・予約・決済 ----------
  { id: 'point-card', type: 'commerce', icon: '💳', name: 'ポイントカード・会員証', scale: '小規模', desc: 'お店の会員証を QR で表示してポイントを貯める', hint: 'QR 表示 + 会員 DB。Apple / Google ウォレット連携も検討' },
  { id: 'mobile-order', type: 'commerce', icon: '🍔', name: 'モバイルオーダー', scale: '中規模', desc: '飲食店で席から注文・事前決済', hint: '決済は Stripe などの決済サービス。店舗側の管理画面もセット' },
  { id: 'ec', type: 'commerce', icon: '🛍️', name: 'ネットショップ', scale: '中規模', desc: '商品一覧・カート・決済・注文履歴', hint: 'Shopify などの API を使うと在庫・決済を自作せずに済む' },
  { id: 'ticket', type: 'commerce', icon: '🎟️', name: 'チケット・予約販売', scale: '中規模', desc: 'イベントや教室の予約と事前決済、QR 入場', hint: '残席の取り合い対策にトランザクション（SQL）が必要' },
  { id: 'subscription', type: 'commerce', icon: '🔁', name: 'サブスク会員アプリ', scale: '中規模', desc: '月額課金で限定コンテンツを提供', hint: 'デジタルコンテンツはアプリ内課金（StoreKit / Play Billing）が必須。RevenueCat が定番' },
  { id: 'flea', type: 'commerce', icon: '♻️', name: 'フリマ・個人間売買', scale: '拡張', desc: '出品・購入・取引メッセージ・評価', hint: '決済のエスクロー、本人確認、不正対策など法令・運用の検討が必要' },

  // ---------- 健康・学習 ----------
  { id: 'workout', type: 'health', icon: '🏋️', name: '筋トレ・ランニング記録', scale: '小規模', desc: 'トレーニング内容と記録をグラフで振り返り', hint: 'HealthKit / Health Connect 連携はネイティブ側の対応が必要' },
  { id: 'meal-ai', type: 'health', icon: '🍱', name: '食事記録（AI カロリー推定）', scale: '中規模', desc: '料理の写真から AI が栄養とカロリーを推定', hint: '画像認識 AI をサーバー経由で。健康情報の扱いに注意', ai: true },
  { id: 'sleep', type: 'health', icon: '😴', name: '睡眠・体重グラフ', scale: '中規模', desc: 'ヘルスケアデータを取り込んで傾向を可視化', hint: 'HealthKit / Health Connect の読み取り権限と審査' },
  { id: 'flashcard', type: 'health', icon: '🗂️', name: '単語帳・暗記カード', scale: '小規模', desc: '忘れる頃に出題する暗記アプリ', hint: '端末内 DB だけで作れる。出題ロジックが差別化ポイント' },
  { id: 'ai-tutor', type: 'health', icon: '👩‍🏫', name: 'AI 家庭教師・英会話相手', scale: '中規模', desc: '質問に答えたり、音声で英会話の相手をしたり', hint: 'LLM + 音声認識・音声合成。ストリーミングで返答を表示', ai: true },
  { id: 'habit', type: 'health', icon: '🔥', name: '習慣トラッカー', scale: '小規模', desc: '毎日の習慣を記録して連続日数を可視化', hint: 'ウィジェットと通知で続けやすくする' },

  // ---------- ゲーム ----------
  { id: 'quiz', type: 'game', icon: '❓', name: 'クイズアプリ', scale: '小規模', desc: '4 択クイズ・ご当地クイズ・資格試験クイズ', hint: 'ゲームエンジン不要。Flutter / React Native / SwiftUI で十分作れる', kind: 'tool' },
  { id: 'puzzle', type: 'game', icon: '🧩', name: 'パズル（数独・2048 系）', scale: '小規模', desc: '1 画面で遊べるロジックパズル', hint: 'Flutter + Flame や Godot で手軽に作れる' },
  { id: 'novel', type: 'game', icon: '📜', name: '脱出ゲーム・ノベルゲーム', scale: '小規模', desc: '画像と文章で進む謎解き・物語', hint: '画像とテキストの切り替えが中心。アプリ開発の技術でも作れる', kind: 'tool' },
  { id: 'card', type: 'game', icon: '🃏', name: 'カード・ボードゲーム', scale: '中規模', desc: 'トランプ・将棋・オリジナルカードゲーム', hint: '対 CPU なら端末内。オンライン対戦を足すと拡張' },
  { id: 'idle', type: 'game', icon: '🌱', name: '放置・育成ゲーム', scale: '中規模', desc: 'キャラや街を育てて時間経過で成長', hint: 'セーブデータのクラウド保存と課金・広告の組み込み' },
  { id: 'action', type: 'game', icon: '🚀', name: '2D アクション・シューティング', scale: '中規模', desc: '操作感が重要なリアルタイムのゲーム', hint: 'Unity / Godot の物理演算・アニメーション機能を活用' },
  { id: 'online-battle', type: 'game', icon: '⚔️', name: 'オンライン対戦', scale: '拡張', desc: '他のプレイヤーとリアルタイムで対戦', hint: 'ゲームサーバー（Nakama / Photon / 自作 WebSocket）が必要' },
  { id: 'rpg3d', type: 'game', icon: '🗡️', name: '3D RPG', scale: '拡張', desc: '3D の世界を冒険するゲーム', hint: 'Unity / Unreal Engine。アセット制作の比重が大きい' },
  // ---------- 追加：レベル・AI の知識ごとに各ジャンルの候補を揃える ----------
  { id: 'pdf-scan', type: 'tool', icon: '🗂️', name: '書類スキャン・PDF 管理', scale: '拡張', desc: '紙の書類を撮って PDF 化し、AI が自動で名前付け・分類。クラウド同期で家族と共有', hint: '書類検出（VisionKit / ML Kit）+ OCR + クラウド保存。権限と暗号化まで考えると実務レベル', ai: true },
  { id: 'file-sync', type: 'tool', icon: '🔄', name: 'クラウドファイル同期・共有', scale: '拡張', desc: '端末間でファイルを同期し、リンクで共有。オフライン編集の競合も解決する', hint: 'オフライン同期と競合解決が難所。認証・ストレージ・リアルタイム通知を組み合わせる' },
  { id: 'photo-search', type: 'tool', icon: '🔍', name: '写真の AI 検索（端末内）', scale: '拡張', desc: '「海で撮った犬」のように言葉で写真を探す。写真を外に出さず端末内で処理', hint: '端末内の画像埋め込みモデル（Core ML / LiteRT）でベクトル検索。プライバシーが売り', ai: true },
  { id: 'meeting-minutes', type: 'assistant', icon: '🎙️', name: '会議の議事録 AI', scale: '拡張', desc: '録音から文字起こし → 要点・決定事項・TODO を抽出してチームに共有', hint: '音声認識 + LLM で要約・抽出。社内文書と照らすなら RAG。共有にはログイン・同期が必要' },
  { id: 'daily-report', type: 'business', icon: '🗒️', name: '日報・作業記録テンプレート', scale: '小規模', desc: 'テンプレートを選んで今日の作業を記録。週ごとに一覧で振り返れる', hint: '端末内 DB とフォームだけで作れる。後からログインと共有を足すと業務アプリへ', ai: false },
  { id: 'visitor-log', type: 'business', icon: '🛎️', name: '来客受付・記録', scale: '小規模', desc: 'タブレットで来客が名前と用件を入力し、受付履歴を残す', hint: '1 画面のフォーム + 端末内保存。通知やカメラ撮影を足して拡張できる', ai: false },
  { id: 'quote-ai', type: 'business', icon: '🧾', name: '見積書・提案書の AI 作成', scale: '中規模', desc: '箇条書きの要件から見積書・提案文の下書きを AI が作り、PDF で出力', hint: 'LLM の API を呼ぶだけで始められる。テンプレートと金額計算はアプリ側で正確に', ai: true },
  { id: 'shop-info', type: 'commerce', icon: '🏪', name: '店舗情報・クーポン', scale: '小規模', desc: 'お店の営業時間・地図・クーポンを表示。お知らせを通知で届ける', hint: '表示中心で作りやすい。位置情報と通知を足すと来店促進に', ai: false },
  { id: 'ai-shopping', type: 'commerce', icon: '🛍️', name: 'AI ショッピング相談', scale: '中規模', desc: '「予算 3 万でキャンプ用品」と聞くと、商品データから AI が提案・比較', hint: '商品データを検索して LLM に渡す RAG 構成。購入はリンクか決済で', ai: true },
  { id: 'listing-ai', type: 'commerce', icon: '🏷️', name: '商品撮影 → 出品文 AI 生成', scale: '中規模', desc: '商品を撮ると AI がタイトル・説明文・カテゴリ・相場を提案', hint: '画像を受け取れる LLM の API に送るだけ。出品先の API 連携を足すと実用的', ai: true },
  { id: 'ai-quiz', type: 'game', icon: '♾️', name: 'AI が作る無限クイズ', scale: '小規模', desc: '好きなテーマを入れると AI が問題と解説を作り続ける', hint: 'LLM の API で問題を JSON 生成。ゲームエンジン不要', kind: 'tool', ai: true },
  { id: 'ai-trpg', type: 'game', icon: '🎲', name: 'AI ゲームマスターの TRPG', scale: '中規模', desc: 'AI が物語を進行し、プレイヤーの行動に応じて展開とイベントが変わる', hint: 'プロンプト設計とゲーム状態の管理（ツール呼び出し）が肝。UI はチャット形式で作れる', kind: 'tool', ai: true },
  { id: 'online-lesson', type: 'health', icon: '🧑‍🏫', name: 'オンラインレッスン・予約', scale: '拡張', desc: '講師の空き枠を予約・決済し、ビデオ通話でレッスン', hint: '予約・決済・ビデオ通話（WebRTC / Agora）・通知を組み合わせる実務レベル' },
  { id: 'clinic', type: 'health', icon: '💊', name: '通院・服薬管理（家族共有）', scale: '拡張', desc: '服薬時間の通知、通院予定、家族への共有と見守り', hint: '通知の確実性とプライバシー（医療情報）の扱いが重要。家族共有に認証と同期' },
  { id: 'news-rag', type: 'media', icon: '🗞️', name: 'ニュースに質問できる AI', scale: '拡張', desc: '集めた記事をもとに「この件の経緯は？」と質問すると出典付きで答える', hint: '記事をベクトル DB に入れて検索する RAG。出典の表示と更新頻度の設計が肝', ai: true },
  { id: 'video-feed', type: 'media', icon: '🎞️', name: '短尺動画フィード', scale: '拡張', desc: '縦スクロールで短い動画を次々再生。おすすめ順に並べる', hint: '動画配信（CDN・HLS）とプリロード、推薦ロジックが難所' },
  { id: 'shortcut-pack', type: 'rpa', icon: '🔘', name: 'ワンタップ操作集', scale: '小規模', desc: 'よく使う操作（Wi-Fi 設定を開く・定型文コピーなど）をボタン 1 つに', hint: 'iOS はショートカット・App Intents、Android はインテントで作れる入門向け' },
  { id: 'ai-mail', type: 'rpa', icon: '📬', name: 'メール自動仕分け・返信下書き AI', scale: '中規模', desc: '届いたメールを AI が分類し、返信の下書きまで作る', hint: 'Gmail などの API 連携（OAuth）+ LLM。分類ルールをプロンプトで設計する', ai: true },
  { id: 'ai-agent', type: 'rpa', icon: '🦾', name: '作業を代行する AI エージェント', scale: '拡張', desc: '「来週の会議を調整して」と頼むと、カレンダーやメールの API を使って実行', hint: 'LLM のツール呼び出しで外部 API を操作。実行前の確認と権限管理が必須', ai: true },
  { id: 'guestbook', type: 'social', icon: '💌', name: '寄せ書き・メッセージボード', scale: '小規模', desc: '送別会や誕生日に、みんなでメッセージを書き込める 1 ページ', hint: '書き込みと一覧だけのシンプルな構成。Firebase などで最初の共有アプリに' },
  { id: 'ai-counsel', type: 'social', icon: '🫶', name: 'AI がモデレートする匿名相談', scale: '中規模', desc: '匿名で相談を投稿し、みんなが回答。不適切な投稿は AI が判定して止める', hint: 'LLM で投稿をモデレーション。誹謗中傷対策と通報の仕組みは公開前に必須', ai: true },
  { id: 'ai-character', type: 'social', icon: '🧸', name: 'AI キャラクターとのチャット', scale: '中規模', desc: '性格を設定したキャラクターと会話。会話の記憶で関係が深まる', hint: 'LLM の API + 会話履歴の保存。キャラ設定はプロンプトで作る', ai: true },
]

export function ideasOf(type: AppType): AppIdea[] {
  return appIdeas.filter((i) => i.type === type)
}

export function findIdea(id: string | undefined): AppIdea | undefined {
  return id ? appIdeas.find((i) => i.id === id) : undefined
}
