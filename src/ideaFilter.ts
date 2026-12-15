// アプリ案の絞り込み：開発者レベル・AI の知識・作り方・目的・規模・入れる機能

import { appIdeas, type AppIdea, type Scale } from './appIdeas'
import { patterns, setRequiredFeatures, suitedPatterns, type Pattern } from './codeArch'
import { featMatch, featUse, fwGroups, osFeatures, shortName, type OsFeature } from './platform'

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
  // 初心者・初学者向け
  counter: '1 0 O -', 'split-calc': '1 0 - -', stopwatch: '1 0 O -', 'random-pick': '1 0 O -', countdown: '1 0 O NB',
  'shopping-list': '1 0 O L', 'one-line-diary': '1 0 O N', 'morning-routine': '1 0 O N', 'gift-memo': '1 0 O N', 'bucket-list': '1 0 O C',
  'travel-expense': '1 0 O -', 'contact-memo': '1 0 O C', 'meeting-timer': '1 0 - N', 'equipment-lend': '1 0 O -', 'work-hours': '1 0 O N',
  'template-copy': '1 0 OB -', launcher: '1 0 B -', 'share-save': '1 0 OB -', 'text-cleaner': '1 0 - B', 'trash-day': '1 0 NO B',
  'drawing-pad': '1 0 - C', 'photo-frame': '1 0 C -', 'color-palette': '1 0 O -', 'pixel-art': '1 0 O -', collage: '1 0 C -',
  'daily-quote': '1 0 O N', 'book-log': '1 0 O X', 'watch-list': '1 0 O X', 'wiki-random': '1 0 X O', 'recipe-book': '1 0 O C',
  'qr-profile': '1 0 CO -', 'group-split': '1 0 O -', 'quick-poll': '1 0 - R', 'friend-memo': '1 0 O -', 'mood-share': '1 0 R L',
  'price-memo': '1 0 O C', 'menu-app': '1 0 - X', 'cart-calc': '1 0 - -', 'subscription-tracker': '1 0 O N', 'coupon-wallet': '1 0 CO N',
  'water-log': '1 0 O N', 'stretch-timer': '1 0 - N', 'mood-log': '1 0 O N', 'study-timer': '1 0 O -', 'math-drill': '1 0 - O',
  janken: '1 0 - -', 'tap-game': '1 0 O -', 'number-guess': '1 0 - -', 'memory-game': '1 0 - -', 'block-breaker': '1 0 - O',
  // ちょっと経験あり向け・ポートフォリオ向け
  'sync-memo': '2 0 LO RA',
  'barcode-books': '2 0 CX OA',
  'currency-rate': '2 0 X OA',
  'map-memo': '2 0 GO CA',
  'image-resize': '2 0 C BA',
  'calendar-todo': '2 0 OB NAP',
  'focus-log': '2 0 ON AP',
  'goal-breakdown': '2 0 O LNAP',
  'voice-todo': '2 0 O NAP',
  'place-reminder': '2 0 GN OAP',
  'qr-checkin': '2 0 CL RAP',
  'sales-graph': '2 0 L OAP',
  'kanban': '2 0 LR NAP',
  'invoice-pdf': '2 0 O LA',
  'room-booking': '2 0 LN RA',
  'keyword-alert': '2 0 XNB AP',
  'nfc-action': '2 0 B AP',
  'auto-backup': '2 0 BCL AP',
  'webhook-button': '2 0 XB AP',
  'morning-report': '2 0 XNB AP',
  'filter-camera': '2 0 C AP',
  'gif-maker': '2 0 C AP',
  'voice-changer': '2 0 - AP',
  'ai-caption': '2 1 CA LP',
  'shared-canvas': '2 0 LR A',
  'news-category': '2 0 X NOA',
  'audio-player': '2 0 XB OA',
  'trend-words': '2 0 X NA',
  'offline-reader': '2 0 XO A',
  'spot-map': '2 0 GX OA',
  'group-album': '2 0 LCR NAP',
  'date-poll': '2 0 LR NAP',
  'book-club': '2 0 L RNAP',
  'local-board': '2 0 LG NAP',
  'friend-ranking': '2 0 LR NAP',
  'salon-booking': '2 0 LN PA',
  'catalog-search': '2 0 X LA',
  'qr-stamp': '2 0 CL NA',
  'iap-unlock': '2 0 P A',
  'delivery-tracker': '2 0 XN A',
  'run-map': '2 0 GO BAP',
  'meal-diary': '2 0 CO NAP',
  'srs-cards': '2 0 OL NAP',
  'health-graph': '2 0 B OAP',
  'med-reminder': '2 0 NO AP',
  'endless-runner': '2 0 O A',
  'physics-puzzle': '2 0 O A',
  'word-shuffle': '2 0 O A',
  'reversi-cpu': '2 0 O A',
  'daily-puzzle': '2 0 OL RA',
  'offline-notes': '3 0 OLR A',
  'a11y-calc': '2 0 - A',
  'widget-kakeibo': '2 0 OB A',
  'scan-search': '3 1 CO A',
  'mp-todo': '3 0 OLR A',
  'ai-planner': '2 2 AO LP',
  'smart-todo': '2 0 ON LP',
  'gcal-sync': '3 0 LXN -',
  'voice-control': '2 0 BO N',
  'notes-rag': '3 2 AO L',
  'admin-roles': '3 0 L RNA',
  'offline-check': '3 0 OCL G',
  'approval-flow': '3 0 LN R',
  'barcode-pos': '3 0 CL P',
  'report-export': '2 0 L O',
  'rule-builder': '3 0 BN OAP',
  'mail-to-task': '3 1 XA LP',
  'chat-bot-ops': '3 0 XL NAP',
  'receipt-auto': '3 1 CA OP',
  'intents-app': '2 0 B AP',
  'layer-editor': '3 0 C A',
  'ai-studio': '2 1 A L',
  'beat-maker': '3 0 - LA',
  'ar-gallery': '3 0 C A',
  'design-catalog': '2 0 - A',
  'clean-news': '2 0 XO NA',
  'pip-player': '3 0 XB OA',
  'recommend-feed': '3 1 XA O',
  'open-data-map': '2 0 GX OA',
  'i18n-reader': '2 0 X O',
  'chat-pro': '3 0 LRN CAP',
  'photo-feed': '3 0 LCX RAP',
  'safe-board': '3 0 LN RAP',
  'event-checkin': '3 0 LCN GA',
  'collab-list': '3 0 LR NA',
  'ec-demo': '3 0 LP NA',
  'slot-booking': '3 0 LN PA',
  'paywall': '3 0 P LA',
  'loyalty-rank': '3 0 LC NA',
  'order-stock': '3 0 LR NA',
  'health-dashboard': '3 0 BO AP',
  'srs-algo': '2 0 O LAP',
  'watch-workout': '3 0 BO AP',
  'ai-coach': '2 2 A LO',
  'pronounce': '3 1 A O',
  'ranking-mini': '2 0 LO RA',
  'level-editor': '3 0 O LA',
  'buzzer-quiz': '3 0 LR A',
  'roguelike': '3 0 O A',
  'ar-target': '3 0 C A',
  // AI アプリと、条件ごとの追加
  'ai-chat-simple': '1 1 A OP',
  'ai-summary': '1 1 A P',
  'ai-translate': '1 1 A OP',
  'ai-proofread': '1 1 A P',
  'ai-recipe': '1 1 A CP',
  'ai-name': '1 1 A P',
  'teachable-classifier': '1 3 CA P',
  'sound-classify': '1 3 A P',
  'pose-counter': '1 3 CA P',
  'plant-id': '1 3 CA XP',
  'ai-diary-feedback': '2 1 A OL',
  'ai-flashcard': '2 1 A OL',
  'pdf-chat': '2 2 AO L',
  'ai-agent-todo': '2 2 A ON',
  'voice-assistant-ai': '2 2 A B',
  'ai-meeting-prep': '2 2 AX L',
  'ai-form-fill': '2 2 A O',
  'ondevice-llm': '2 3 A O',
  'ondevice-transcribe': '2 3 A O',
  'style-transfer': '2 3 CA -',
  'ai-support-bot': '3 1 AL RN',
  'ai-content-studio': '3 1 AL XP',
  'multi-agent': '3 2 AX L',
  'rag-knowledge': '3 2 AL R',
  'ai-eval': '3 2 A L',
  'ai-travel-agent': '3 2 AX LP',
  'mcp-client': '3 2 AX L',
  'finetune-app': '3 3 A L',
  'realtime-vision': '3 3 CA -',
  'speech-to-speech': '3 3 A R',
  'bmi-calc': '1 0 - A',
  'pass-gen': '1 0 - A',
  'dice': '1 0 - -',
  'block-notes': '3 0 LR AN',
  'password-vault': '3 0 OL -',
  'file-manager': '3 0 XL O',
  'camera-translate': '3 2 CA O',
  'home-panel': '3 0 XB L',
  'today-three': '1 0 O NA',
  'alarm-list': '1 0 N A',
  'weekly-plan': '1 0 O NA',
  'household': '3 0 LRN AP',
  'travel-planner': '3 0 LXR AP',
  'life-log': '3 0 GBO AP',
  'team-tasks': '3 0 LRN AP',
  'smart-notify': '3 2 BA P',
  'service-menu': '1 0 O AP',
  'pre-checklist': '1 0 O AP',
  'stock-count': '1 0 O CAP',
  'sales-mgmt': '3 0 LR NAP',
  'field-service': '3 0 LGC NAP',
  'hr-portal': '3 0 LN RAP',
  'fleet': '3 0 LGR NP',
  'queue-reception': '3 0 LRN P',
  'shop-calendar': '1 0 X NP',
  'order-memo': '1 0 O AP',
  'points-memo': '1 0 O NP',
  'mall': '3 0 LPR N',
  'food-delivery': '3 0 LPGR N',
  'rental': '3 0 LPN G',
  'auction': '3 0 LPR N',
  'cloud-pos': '3 0 LPC A',
  'emoji-art': '1 0 - AP',
  'gradient-wall': '1 0 - AP',
  'sound-board': '1 0 - P',
  'video-editor': '3 0 C AP',
  'comic-studio': '3 0 LC AP',
  'collab-music': '3 0 LR P',
  'ai-video': '3 2 A LP',
  'photo-3d': '3 3 CA P',
  'trivia-daily': '1 0 O NAP',
  'local-links': '1 0 X NA',
  'holiday-calendar': '1 0 XO N',
  'news-platform': '3 0 LXN AP',
  'music-stream': '3 0 LXB P',
  'paid-magazine': '3 0 LPX N',
  'live-score': '3 0 XRN P',
  'podcast-host': '3 0 LX AP',
  'qr-launcher': '1 0 CB AP',
  'morning-open': '1 0 B NA',
  'text-expand': '1 0 B A',
  'workflow-hub': '3 0 XLB N',
  'expense-auto': '3 1 XLA P',
  'home-rules': '3 0 XB N',
  'report-bot': '3 0 XLB A',
  'doc-to-sheet': '3 1 CAX L',
  'compliment-box': '1 0 O -',
  'team-roster': '1 0 O L',
  'event-roles': '1 0 O LR',
  'community-hub': '3 0 LRN GP',
  'video-call': '3 0 LR N',
  'qa-service': '3 0 LN AP',
  'fan-club': '3 0 LPN R',
  'lang-exchange': '3 0 LRN AP',
  'eye-break': '1 0 N A',
  'steps-memo': '1 0 O NA',
  'reading-timer': '1 0 O NA',
  'fitness-community': '3 0 LRN GP',
  'learning-platform': '3 0 LPX N',
  'diet-coach': '3 0 LCN AP',
  'school-portal': '3 0 LN RP',
  'sleep-analysis': '3 1 BA O',
  'tic-tac-toe': '1 0 - A',
  'whack': '1 0 O A',
  'slide-puzzle': '1 0 O C',
  'farm-sim': '3 0 OL P',
  'card-battle': '3 0 LR P',
  'rhythm-game': '3 0 O LP',
  'coop-2d': '3 0 LR P',
  'city-builder': '3 0 O P',
  // お試し
  'hello-button': '1 0 - -',
  'tip-calc': '1 0 - -',
  'flashlight': '1 0 B -',
  'unit-one': '1 0 - -',
  'char-count': '1 0 - -',
  'level-tool': '1 0 B -',
  'qr-make': '1 0 - -',
  'color-pick': '1 0 - -',
  'age-calc': '1 0 - -',
  'battery-info': '1 0 B -',
  'one-todo': '1 0 - O',
  'tomorrow-memo': '1 0 O -',
  'remind-once': '1 0 N -',
  'priority-sort': '1 0 - O',
  'pomodoro-mini': '1 0 - N',
  'date-diff': '1 0 - O',
  'habit-check': '1 0 O -',
  'note-voice': '1 0 - O',
  'calendar-peek': '1 0 B -',
  'ai-todo-split': '1 1 A -',
  'clock-in': '1 0 O -',
  'price-list': '1 0 - O',
  'quote-calc': '1 0 - -',
  'visitor-count': '1 0 O -',
  'meeting-cost': '1 0 - -',
  'biz-card': '1 0 - -',
  'shift-note': '1 0 O -',
  'checklist-open': '1 0 - O',
  'tax-calc': '1 0 - -',
  'ai-mail-draft': '1 1 A -',
  'share-copy': '1 0 B -',
  'url-open': '1 0 - -',
  'auto-dark': '1 0 - -',
  'repeat-notify': '1 0 N -',
  'text-replace': '1 0 - -',
  'clip-format': '1 0 - -',
  'shortcut-hello': '1 0 B -',
  'deeplink': '1 0 B -',
  'batch-rename': '1 0 - -',
  'ai-classify-mini': '1 1 A -',
  'finger-paint': '1 0 - -',
  'photo-filter': '1 0 C -',
  'text-image': '1 0 - -',
  'emoji-stamp': '1 0 C -',
  'random-color': '1 0 - -',
  'shape-draw': '1 0 - -',
  'meme-maker': '1 0 C -',
  'beat-pad': '1 0 - -',
  'ai-image-once': '1 1 A -',
  'ai-photo-comment': '1 1 CA -',
  'rss-one': '1 0 X -',
  'weather-now': '1 0 X -',
  'quote-api': '1 0 X -',
  'cat-image': '1 0 X -',
  'radio-one': '1 0 X -',
  'word-day': '1 0 - N',
  'news-headline': '1 0 X -',
  'podcast-one': '1 0 X -',
  'exchange-now': '1 0 X -',
  'ai-news-3line': '1 1 XA -',
  'share-text': '1 0 - -',
  'profile-card': '1 0 - -',
  'vote-local': '1 0 - -',
  'team-random': '1 0 - -',
  'birthday-list': '1 0 O N',
  'thanks-card': '1 0 - -',
  'link-tree': '1 0 - -',
  'chat-ui': '1 0 - -',
  'nearby-share': '1 0 B -',
  'ai-reply-idea': '1 1 A -',
  'price-per': '1 0 - -',
  'discount-calc': '1 0 - -',
  'menu-board': '1 0 - -',
  'change-calc': '1 0 - -',
  'point-calc': '1 0 - -',
  'barcode-read': '1 0 C -',
  'cart-ui': '1 0 - -',
  'open-hours': '1 0 - -',
  'pay-test': '1 0 P -',
  'ai-product-copy': '1 1 A -',
  'water-one': '1 0 O -',
  'breath': '1 0 - -',
  'bmi-one': '1 0 - -',
  'pushup-count': '1 0 B -',
  'quiz-one': '1 0 - -',
  'flash-one': '1 0 - O',
  'step-read': '1 0 B -',
  'interval': '1 0 - -',
  'sleep-time': '1 0 - -',
  'ai-quiz-one': '1 1 A -',
  'coin-flip': '1 0 - -',
  'reaction': '1 0 - -',
  'hi-low': '1 0 - -',
  'color-match': '1 0 - -',
  'type-race': '1 0 - -',
  'tap-target': '1 0 - -',
  'simon': '1 0 - -',
  'bounce-ball': '1 0 - -',
  'jump-one': '1 0 - -',
  'ai-riddle': '1 1 A -',
  'ai-hello': '1 1 A -',
  'ai-emoji': '1 1 A -',
  'ai-haiku': '1 1 A -',
  'ai-json': '1 1 A -',
  'ai-image-desc': '1 1 CA -',
  'ai-tool-call': '1 2 AX -',
  'ai-mini-rag': '1 2 A -',
  'ai-stream': '1 2 A -',
  'ondevice-hello': '1 3 A -',
  'ml-label': '1 3 CA -',
  // ストアのカテゴリから追加したジャンル
  'scan-pdf': '2 0 CL AP',
  'hobby-circle': '2 0 LN CAP',
  // 設計パターン（MVI・MVP・DDD）に向く案
  'gm-item-shop': '3 0 LP RN',
  'gm-trade': '3 0 LRP N',
  'gm-battle-pass': '2 0 LP N',
  'gm-guild': '3 0 LRP N',
  'gm-auction-house': '3 0 LRP N',
  'gm-card-collect': '3 0 LP RN',
  'gm-tycoon': '3 0 LRP N',
  // AI の知識・目的・作り方・規模（くわしく）に合わせた案と、開発者ツール
  'ai-gen-sticker': '2 1 AC LP',
  'ai-ar-char': '3 2 ACB LP',
  'ai-community-qa': '3 2 AL RN',
  'ai-shop-assist': '2 2 ALX N',
  'ai-form-nocode': '1 1 AO L',
  'ai-ui-mock': '2 1 A LP',
  'ai-team-work': '2 2 AL XN',
  'as-voice-ondevice': '2 3 AO B',
  'as-agent-mcp': '3 2 ALX BN',
  'as-learn-habit': '2 3 AO NB',
  'as-safe-ai': '3 2 AL N',
  'as-widget-anim': '1 0 OB A',
  'as-gen-plan': '2 1 A OP',
  'as-community': '1 0 NX A',
  'bz-voice-report': '2 1 ACO LN',
  'bz-mcp-agent': '3 2 ALX N',
  'bz-doc-check': '3 2 ACL P',
  'bz-ondevice-ocr': '2 3 ACO L',
  'bz-train-defect': '3 3 ACO L',
  'bz-ar-guide': '3 0 CO LA',
  'bz-local-shops': '3 0 LP NA',
  'bz-gen-pop': '1 1 A P',
  'cm-voice-order': '2 2 ALX P',
  'cm-rag-faq': '2 2 ALX P',
  'cm-try-on': '3 2 ACL P',
  'cm-fraud': '3 3 ALP N',
  'cm-ondevice-scan': '2 3 ACX O',
  'cm-local-market': '3 0 LPG N',
  'cm-sales-graph': '2 0 LX AP',
  'cm-mcp-shop': '3 2 ALPX N',
  'cr-voice-story': '2 2 A OP',
  'cr-agent-design': '3 2 AXL P',
  'cr-ondevice-style': '2 3 ACO P',
  'cr-train-style': '3 3 AL P',
  'cr-safe-gallery': '3 2 ALC N',
  'cr-ar-anim': '2 0 C AP',
  'cr-shop-signs': '1 0 O AP',
  'cr-school-art': '2 0 LC AN',
  'en-gen-music': '2 1 A LP',
  'en-voice-quiz': '2 1 A LR',
  'en-agent-ticket': '3 2 ALX N',
  'en-ondevice-rec': '2 3 AO P',
  'en-train-taste': '3 3 AL P',
  'en-comment-guard': '3 2 ALR P',
  'en-ar-live': '3 0 CL P',
  'en-stats-fan': '2 0 XO A',
  'en-community-event': '2 0 XGN A',
  'en-staff': '2 0 LN R',
  'en-oss-player': '1 0 OB -',
  'fm-gen-picture': '2 2 AC P',
  'fm-voice-story': '2 1 A P',
  'fm-agent-family': '3 2 ALX N',
  'fm-ondevice-photo': '2 3 ACO -',
  'fm-safe-chat': '3 2 AL N',
  'fm-train-cry': '3 3 AO B',
  'fm-growth-graph': '2 0 OL A',
  'fm-ar-zoo': '2 0 C AP',
  'fm-oss-template': '1 0 O A',
  'fm-work-share': '2 0 LR NA',
  'fi-voice-kakeibo': '2 3 AO B',
  'fi-receipt-ai': '1 1 AC O',
  'fi-agent-bills': '3 2 ACLX N',
  'fi-fraud-ai': '2 1 A N',
  'fi-train-budget': '3 3 AO L',
  'fi-gen-report': '2 1 A OP',
  'fi-local-coin': '3 0 LPR N',
  'fi-ar-coins': '1 0 C A',
  'fo-gen-recipe-img': '1 1 A P',
  'fo-voice-cook': '2 2 AO B',
  'fo-agent-order': '3 2 ALX P',
  'fo-ondevice-food': '2 3 ACO -',
  'fo-train-taste': '3 3 AO L',
  'fo-allergy-guard': '2 2 AC O',
  'fo-shop-stats': '2 0 LO A',
  'fo-food-bank': '3 0 LGN R',
  'fo-oss-recipe': '1 0 O A',
  'fo-ar-plate': '2 0 C A',
  'gm-ai-npc': '3 2 AL P',
  'gm-voice-cmd': '2 3 AO P',
  'gm-gen-stage': '2 2 A P',
  'gm-train-ai': '3 3 AO P',
  'gm-photo-monster': '2 2 AC P',
  'gm-agent-coach': '2 2 AX P',
  'gm-watch-game': '1 0 OB P',
  'gm-stats': '2 0 LO A',
  'gm-school-quiz': '2 0 LR AN',
  'gm-sensor': '1 0 BC N',
  'gm-team-build': '2 0 LR P',
  'gm-oss-engine': '1 0 O -',
  'he-gen-avatar': '2 1 A OP',
  'he-voice-coach': '2 2 AB P',
  'he-agent-clinic': '3 2 ALX N',
  'he-ondevice-pose': '2 3 ACO -',
  'he-train-sleep': '3 3 ABO L',
  'he-safe-mental': '3 2 AL N',
  'he-elder-walk': '2 0 LGN B',
  'he-office-health': '2 0 LR B',
  'he-mcp-health': '3 2 ABL -',
  'li-gen-interior': '2 2 AC P',
  'li-voice-home': '2 2 ABX -',
  'li-agent-moving': '3 2 ALX N',
  'li-ondevice-sort': '1 3 ACO -',
  'li-train-energy': '3 3 AXB L',
  'li-safe-share': '3 2 ALG N',
  'li-ar-measure': '2 0 C A',
  'li-maintenance-co': '2 0 LCO N',
  'li-energy-graph': '1 0 O A',
  'me-gen-thumb': '1 1 A P',
  'me-voice-news': '2 2 AX B',
  'me-rag-archive': '2 2 ALX -',
  'me-agent-clip': '3 2 AXL N',
  'me-ondevice-sum': '2 3 AO X',
  'me-train-topic': '3 3 AXL -',
  'me-fact-check': '3 2 AXL -',
  'me-local-news': '2 0 XN LR',
  'me-company-news': '2 0 LN A',
  'me-oss-reader': '1 0 XO A',
  'me-trend-graph': '2 0 X A',
  'rp-gen-banner': '2 1 AX BP',
  'rp-voice-trigger': '1 1 AB -',
  'rp-rag-manual': '2 2 ALX -',
  'rp-ondevice-ocr': '2 3 ACO X',
  'rp-train-sort': '3 3 AXL -',
  'rp-guard': '3 2 ALX -',
  'rp-dashboard': '2 0 LO A',
  'rp-ui-builder': '2 0 O A',
  'rp-school-notice': '2 1 AX N',
  'rp-nocode-form': '1 0 O A',
  'so-gen-avatar': '1 1 AC P',
  'so-voice-room-ai': '2 1 ALR -',
  'so-agent-event': '2 2 ALX N',
  'so-ondevice-filter': '2 3 ACO R',
  'so-train-match': '3 3 ALR P',
  'so-mcp-community': '3 2 ALX -',
  'so-rag-wiki': '2 2 AL -',
  'so-ar-meet': '2 0 CGR -',
  'so-volunteer': '2 0 LN GR',
  'so-work-team': '2 0 LN R',
  'sp-gen-poster': '1 1 A P',
  'sp-voice-score': '1 1 AO -',
  'sp-agent-tour': '3 2 ALX P',
  'sp-ondevice-form': '2 3 ACO -',
  'sp-train-predict': '3 3 AXL -',
  'sp-safe-chat': '2 2 ALR N',
  'sp-ar-tactics': '2 0 C L',
  'sp-local-club': '2 0 LN R',
  'sp-oss-timer': '1 0 O -',
  'sp-ui-card': '2 0 C AP',
  'tl-gen-icon': '1 1 A P',
  'tl-voice-memo-ai': '2 3 AO B',
  'tl-agent-files': '2 2 AX O',
  'tl-train-gesture': '2 3 ACO -',
  'tl-safe-paste': '1 1 A O',
  'tl-ar-ruler': '1 0 C -',
  'tl-usage-graph': '2 0 BO A',
  'tl-disaster': '1 0 OG N',
  'tl-team-clip': '2 0 LR A',
  'tv-gen-postcard': '1 2 AC P',
  'tv-voice-guide': '2 2 AGX -',
  'tv-ondevice-trans': '2 3 AO C',
  'tv-train-trip': '3 3 AXL -',
  'tv-safe-review': '3 2 ALX -',
  'tv-ar-history': '3 0 CG X',
  'tv-data-trip': '2 0 OG A',
  'tv-biz-trip': '2 0 LO PA',
  'tv-local-guide': '2 0 LGN R',
  'tv-oss-shiori': '1 0 O A',
  'tv-ui-shiori': '2 0 CGO AL',
  'dv-json': '1 0 - -',
  'dv-regex': '1 0 - A',
  'dv-prompt-memo': '1 0 O A',
  'dv-uuid': '1 0 - -',
  'dv-base64': '1 0 - -',
  'dv-http': '1 0 X -',
  'dv-cron': '1 0 - A',
  'dv-vibe-hello': '1 0 - A',
  'dv-ai-ask': '1 1 A -',
  'dv-unit-conv': '1 0 - -',
  'dv-snippet': '1 0 O A',
  'dv-prompt-lib': '1 0 O AL',
  'dv-claude-md': '1 0 O A',
  'dv-git-cheat': '1 0 O -',
  'dv-dev-pomodoro': '1 0 ON A',
  'dv-icon-export': '1 0 - P',
  'dv-api-client': '1 0 XO A',
  'dv-log-viewer': '1 0 O A',
  'dv-ai-commit': '1 1 A O',
  'dv-shortcut': '1 0 B A',
  'dv-agent-log': '2 0 LRB AP',
  'dv-ci-status': '2 0 LXB NP',
  'dv-pr-review': '2 2 ALX NP',
  'dv-mcp-tester': '2 2 AX LP',
  'dv-vibe-studio': '2 1 ALX P',
  'dv-prompt-eval': '2 2 AL P',
  'dv-crash': '2 0 LXNB P',
  'dv-remote-agent': '2 2 ALRB P',
  'dv-token-cost': '2 1 ALP X',
  'dv-design-tokens': '2 0 LO AP',
  'dv-harness-hub': '3 2 ALRPB -',
  'dv-team-agents': '3 2 ALRPB -',
  'dv-feature-flag': '3 0 LRPB A',
  'dv-app-analytics': '3 0 LXPB A',
  'dv-beta': '3 0 LRPB AC',
  'dv-mcp-market': '3 2 ALPXR B',
  'dv-eval-platform': '3 2 ALRP B',
  'dv-oncall': '3 0 LRNPB A',
  'dv-store-ops': '3 0 LXPB A',
  'dv-ondevice-bench': '3 3 AOP L',
  'rp-ar-marker': '2 0 CB A',
  'rp-anim-flow': '1 0 O A',
  'me-ar-explain': '2 0 CX A',
  'me-anim-news': '1 0 X A',
  'dv-voice-agent': '2 1 ALR B',
  'dv-voice-standup': '1 1 A O',
  'dv-3d-asset': '2 0 LO A',
  'dv-ar-debug': '2 0 C A',
  'dv-school-code': '2 0 LO AN',
  'dv-volunteer-it': '3 0 LN RA',
  // OS・ライブラリーの機能を使う案
  'tl-3d-measure': '2 0 C OB',
  'tl-nfc-belongings': '1 0 - NB',
  'bz-ar-maint': '2 0 C LO',
  'bz-health-team': '2 0 L NB',
  'bz-handwrite-form': '1 0 - O',
  'as-ar-place': '2 0 C O',
  'as-ar-memo': '1 0 C O',
  'as-sleep-plan': '2 1 - NAB',
  'as-hand-plan': '1 0 - O',
  'ai-hand-tutor': '2 2 A O',
  'ai-health-coach': '2 1 A NB',
  'ai-mini-game': '1 1 A -',
  'ai-3d-gen': '2 2 AX O',
  'ai-nfc-ask': '1 1 AX -',
  'me-ar-museum': '2 0 CX B',
  'me-hand-clip': '1 0 - OB',
  'me-quiz-game': '1 0 - NB',
  'me-nfc-poster': '1 0 - X',
  'so-ar-stamp': '2 0 CL N',
  'so-nfc-card': '1 0 L -',
  'so-walk-club': '1 0 L NG',
  'cm-ar-try': '2 0 CP X',
  'cm-nfc-shelf': '1 0 - NB',
  'cm-gacha-game': '1 0 P N',
  'he-ar-form': '2 0 C NB',
  'he-ar-stretch': '1 0 C O',
  'he-hand-diary': '1 0 - NO',
  'he-hand-drill': '1 0 - O',
  'fo-ar-cake': '1 0 CP -',
  'fo-nfc-table': '1 0 P N',
  'fo-hand-recipe': '1 0 - O',
  'fm-study-rank': '1 0 - L',
  'fm-maze-walk': '1 0 - O',
  'fm-scan-letter': '1 0 C NB',
  'fm-face-book': '1 0 C -',
  'gm-walk-pet': '1 0 - N',
  'gm-ar-hunt': '2 0 CG R',
  'gm-draw-path': '1 0 - -',
  'fi-voice-book': '1 0 - O',
  'fi-ic-balance': '1 0 - O',
  'tv-alarm-transit': '1 0 G N',
  'tv-stamp-rally': '1 0 G N',
  'tv-hand-journal': '1 0 - O',
  'en-live-alarm': '1 0 - NB',
  'en-nfc-goods': '1 0 - X',
  'en-sugoroku': '1 0 - O',
  'li-sleep-room': '1 0 - NB',
  'li-nfc-chore': '1 0 - O',
  'sp-tactics-hand': '1 0 - O',
  'sp-nfc-checkin': '1 0 L N',
  'sp-browser-game': '1 0 - -',
  'sp-hand-score': '1 0 - O',
  'rp-voice-nfc': '1 0 - B',
  'dv-nfc-test': '1 0 - O',
  'dv-nfc-approve': '2 0 LN -',
  'cr-tile-town': '1 0 - O',
  // OS・ライブラリーの機能 × 設計パターンを埋める案
  'gx-bowl-try': '1 0 - P',
  'gx-ar-stack': '1 0 C P',
  'gx-tile-maze': '1 0 - OP',
  'gx-magic-mini': '1 0 - P',
  'gx-xr-target': '1 0 C -',
  'gx-photo-stage': '1 0 C P',
  'gx-one-minute': '1 0 - LPO',
  'gx-bowling': '1 0 - CP',
  'gx-score-board': '1 0 - CP',
  'gx-fx-lab': '1 0 - C',
  'gx-stage-edit': '1 0 - OP',
  'gx-ar-launcher': '1 0 C P',
  'gx-dice-board': '2 0 R PO',
  'gx-daily-drop': '2 0 - PCO',
  'gx-deck-online': '2 0 R PCO',
  'gx-hand-janken': '2 1 C AP',
  'gx-online-town': '3 0 LPR OC',
  'gx-action-rpg': '3 0 LP ROC',
  'gx-sports-league': '3 0 LRP OC',
  'gx-card-battle': '3 0 LP ROC',
  'gx-alchemy': '2 1 A PO',
  'gx-ar-treasure': '2 0 CG LRP',
  'gx-dungeon-rule': '2 0 O LP',
  'gx-xr-coop': '3 0 LR CPO',
  'nx-gym-nfc': '3 0 LO NCPB',
  'nx-asset-nfc': '3 0 LO NCB',
  'nx-live-nfc': '3 0 LPO NCB',
  'nx-work-nfc': '3 0 LO NCB',
  'nx-trip-nfc': '3 0 LO NGPCB',
  'nx-lesson-nfc': '3 0 LO NPCB',
  'nx-calm-nfc': '2 0 O NCB',
  'nx-timer-nfc': '2 0 O NCB',
  'nx-goods-nfc': '2 0 O NCPB',
  'nx-museum-nfc': '3 0 LO NCPB',
  'nx-3d-view': '1 0 - -',
  'nx-3d-art': '1 0 - -',
  'nx-3d-food': '1 0 - -',
  'nx-quiz-rank': '1 0 - -',
  'nx-step-rank': '1 0 - -',
  'nx-family-rank': '1 0 - -',
  'nx-sports-rank': '1 0 - -',
  'gx-ar-ruler': '2 0 C O',
  'gx-ar-figure': '2 0 C O',
  'gx-online-janken': '1 0 R -',
  'gx-online-quiz': '1 0 R -',
  'gx-online-tictac': '1 0 R -',
  'gx-ai-referee': '3 1 AL PR',
  'gx-geo-walk': '1 0 G N',
  'gx-geo-hunt': '1 0 G N',
  'gx-geo-dash': '1 0 G -',
  'gx-geo-map': '1 0 G O',
  'gx-geo-route': '1 0 G O',
  'gx-geo-raid': '2 0 GR LN',
  'gx-geo-collect': '2 0 G LO',
  'gx-geo-quest': '2 0 G LX',
  'gx-geo-empire': '3 0 GLP RN',
  'gx-geo-league': '3 0 GLR PN',
  'gx-geo-market': '3 0 GLP O',
  'gx-daily-notice': '1 0 N -',
  'gx-login-save': '1 0 L O',
  'gx-fx-view': '2 0 - O',
  'gx-ar-room': '2 0 C O',
  'gx-ar-pet-shop': '3 0 CLP RO',
  'tl-scan-try': '1 0 C A',
  'tl-scan-edit': '2 1 CA O',
  'tl-mac-today': '1 0 - B',
  'as-mac-memo': '1 0 - B',
  'gx-ar-board': '2 0 C O',
  // 機能なしでも全部入れても作れる案
  'fx-tool-1': '1 0 - LPNCARGOXB',
  'fx-tool-2': '1 0 - LPNCARGOXB',
  'fx-tool-3': '2 0 - LPNCARGOXB',
  'fx-tool-4': '3 0 - LPNCARGOXB',
  'fx-tool-5': '3 0 - LPNCARGOXB',
  'fx-as-1': '1 0 - LPNCARGOXB',
  'fx-as-2': '1 0 - LPNCARGOXB',
  'fx-as-3': '2 0 - LPNCARGOXB',
  'fx-as-4': '3 0 - LPNCARGOXB',
  'fx-as-5': '3 0 - LPNCARGOXB',
  'fx-bz-1': '1 0 - LPNCARGOXB',
  'fx-bz-2': '1 0 - LPNCARGOXB',
  'fx-bz-3': '2 0 - LPNCARGOXB',
  'fx-bz-4': '3 0 - LPNCARGOXB',
  'fx-bz-5': '3 0 - LPNCARGOXB',
  'fx-rp-1': '1 0 - LPNCARGOXB',
  'fx-rp-2': '1 0 - LPNCARGOXB',
  'fx-rp-3': '2 0 - LPNCARGOXB',
  'fx-rp-4': '3 0 - LPNCARGOXB',
  'fx-rp-5': '3 0 - LPNCARGOXB',
  'fx-cr-1': '1 0 - LPNCARGOXB',
  'fx-cr-2': '1 0 - LPNCARGOXB',
  'fx-cr-3': '2 0 - LPNCARGOXB',
  'fx-cr-4': '3 0 - LPNCARGOXB',
  'fx-cr-5': '3 0 - LPNCARGOXB',
  'fx-me-1': '1 0 - LPNCARGOXB',
  'fx-me-2': '1 0 - LPNCARGOXB',
  'fx-me-3': '2 0 - LPNCARGOXB',
  'fx-me-4': '3 0 - LPNCARGOXB',
  'fx-me-5': '3 0 - LPNCARGOXB',
  'fx-so-1': '1 0 - LPNCARGOXB',
  'fx-so-2': '1 0 - LPNCARGOXB',
  'fx-so-3': '2 0 - LPNCARGOXB',
  'fx-so-4': '3 0 - LPNCARGOXB',
  'fx-so-5': '3 0 - LPNCARGOXB',
  'fx-cm-1': '1 0 - LPNCARGOXB',
  'fx-cm-2': '1 0 - LPNCARGOXB',
  'fx-cm-3': '2 0 - LPNCARGOXB',
  'fx-cm-4': '3 0 - LPNCARGOXB',
  'fx-cm-5': '3 0 - LPNCARGOXB',
  'fx-he-1': '1 0 - LPNCARGOXB',
  'fx-he-2': '1 0 - LPNCARGOXB',
  'fx-he-3': '2 0 - LPNCARGOXB',
  'fx-he-4': '3 0 - LPNCARGOXB',
  'fx-he-5': '3 0 - LPNCARGOXB',
  'fx-gm-1': '1 0 - LPNCARGOXB',
  'fx-gm-2': '1 0 - LPNCARGOXB',
  'fx-gm-3': '2 0 - LPNCARGOXB',
  'fx-gm-4': '3 0 - LPNCARGOXB',
  'fx-gm-5': '3 0 - LPNCARGOXB',
  'fx-ai-1': '1 0 - LPNCARGOXB',
  'fx-ai-2': '1 0 - LPNCARGOXB',
  'fx-ai-3': '2 0 - LPNCARGOXB',
  'fx-ai-4': '3 0 - LPNCARGOXB',
  'fx-ai-5': '3 0 - LPNCARGOXB',
  'fx-fi-1': '1 0 - LPNCARGOXB',
  'fx-fi-2': '1 0 - LPNCARGOXB',
  'fx-fi-3': '2 0 - LPNCARGOXB',
  'fx-fi-4': '3 0 - LPNCARGOXB',
  'fx-fi-5': '3 0 - LPNCARGOXB',
  'fx-tv-1': '1 0 - LPNCARGOXB',
  'fx-tv-2': '1 0 - LPNCARGOXB',
  'fx-tv-3': '2 0 - LPNCARGOXB',
  'fx-tv-4': '3 0 - LPNCARGOXB',
  'fx-tv-5': '3 0 - LPNCARGOXB',
  'fx-fo-1': '1 0 - LPNCARGOXB',
  'fx-fo-2': '1 0 - LPNCARGOXB',
  'fx-fo-3': '2 0 - LPNCARGOXB',
  'fx-fo-4': '3 0 - LPNCARGOXB',
  'fx-fo-5': '3 0 - LPNCARGOXB',
  'fx-en-1': '1 0 - LPNCARGOXB',
  'fx-en-2': '1 0 - LPNCARGOXB',
  'fx-en-3': '2 0 - LPNCARGOXB',
  'fx-en-4': '3 0 - LPNCARGOXB',
  'fx-en-5': '3 0 - LPNCARGOXB',
  'fx-li-1': '1 0 - LPNCARGOXB',
  'fx-li-2': '1 0 - LPNCARGOXB',
  'fx-li-3': '2 0 - LPNCARGOXB',
  'fx-li-4': '3 0 - LPNCARGOXB',
  'fx-li-5': '3 0 - LPNCARGOXB',
  'fx-fm-1': '1 0 - LPNCARGOXB',
  'fx-fm-2': '1 0 - LPNCARGOXB',
  'fx-fm-3': '2 0 - LPNCARGOXB',
  'fx-fm-4': '3 0 - LPNCARGOXB',
  'fx-fm-5': '3 0 - LPNCARGOXB',
  'fx-sp-1': '1 0 - LPNCARGOXB',
  'fx-sp-2': '1 0 - LPNCARGOXB',
  'fx-sp-3': '2 0 - LPNCARGOXB',
  'fx-sp-4': '3 0 - LPNCARGOXB',
  'fx-sp-5': '3 0 - LPNCARGOXB',
  'fx-dv-1': '1 0 - LPNCARGOXB',
  'fx-dv-2': '1 0 - LPNCARGOXB',
  'fx-dv-3': '2 0 - LPNCARGOXB',
  'fx-dv-4': '3 0 - LPNCARGOXB',
  'fx-dv-5': '3 0 - LPNCARGOXB',
  'as-expense-trip': '3 0 LRPB N',
  'as-salon-book': '2 0 LPB RN',
  'li-utility-plan': '2 0 LPB XN',
  'me-ticket-news': '3 0 LRPB N',
  'sp-gym-member': '3 0 LRPB CN',
  'sp-ticket-fan': '3 0 LRPB N',
  'ai-team-chat': '3 1 LRPB N',
  'ai-live-caption': '3 2 LRPB N',
  'ai-tutor-live': '2 1 LRPB N',
  'ai-agent-shop': '3 2 LRPXB N',
  'ai-voice-order': '3 2 LRPB N',
  'ai-usage-billing': '2 1 LRPB N',
  'ai-collab-writer': '3 1 LRPB N',
  'ai-moderation': '3 2 LRPB N',
  'ai-ondevice-sub': '2 3 RPB LO',
  'ai-interview': '2 1 LRPB N',
  'as-shared-cal': '3 0 LRPB N',
  'as-meeting-book': '3 0 LRPB N',
  'as-task-board': '2 0 LRPB AN',
  'as-concierge': '3 0 LRPB AN',
  'as-focus-team': '2 0 LRB PN',
  'as-errand': '3 0 LRPGB N',
  'as-watch-tasks': '2 0 LRB PN',
  'as-coaching': '2 0 LRPB N',
  'as-shared-list': '2 0 LRPB N',
  'as-reception': '3 0 LRPB N',
  'bz-approval-live': '3 0 LRPB N',
  'bz-dispatch': '3 0 LRPGB N',
  'bz-kitchen-display': '2 0 LRPB N',
  'bz-time-clock': '2 0 LRPB N',
  'bz-meeting-room': '2 0 LRPB N',
  'bz-sales-live': '3 0 LRPB AN',
  'bz-site-report': '2 0 LORB CPN',
  'bz-helpdesk': '3 0 LRPB AN',
  'bz-widget-kpi': '2 0 LRPB N',
  'bz-inspection-live': '2 0 LRPB CN',
  'cm-live-shop': '3 0 LRPB N',
  'cm-flash-sale': '3 0 LRPB N',
  'cm-table-order': '2 0 LRPB N',
  'cm-queue-pay': '2 0 LRPB N',
  'cm-pickup': '2 0 LRPB N',
  'cm-subscription-box': '3 0 LRPB N',
  'cm-auction-live': '3 0 LRPB N',
  'cm-wallet-pass': '2 0 LRPB N',
  'cm-group-buy': '3 0 LRPB N',
  'cm-delivery-track': '2 0 LRPGB N',
  'cr-collab-canvas': '3 0 LRPB AN',
  'cr-commission': '3 0 LRPB AN',
  'cr-stamp-shop': '2 0 LRPB AN',
  'cr-live-draw': '3 0 LRPB N',
  'cr-template-store': '2 0 LRPB AN',
  'cr-ai-credits': '2 2 LRPB N',
  'cr-photo-contest': '3 0 LRPB CN',
  'cr-music-collab': '2 0 LRPB N',
  'cr-print-order': '3 0 LRPB CN',
  'cr-wallpaper-sub': '2 0 LRPB N',
  'en-trivia-live': '3 0 LRPB N',
  'en-seat-select': '3 0 LRPB N',
  'en-fan-vote': '2 0 LRPB N',
  'en-karaoke-room': '2 0 LRPB N',
  'en-escape-team': '3 0 LRPB GN',
  'en-music-room': '2 0 LRPB N',
  'fm-chat-family': '2 0 LRPB N',
  'fm-pickup-live': '2 0 LRPGB N',
  'fm-allowance-bank': '3 0 LRPB AN',
  'fm-lesson-book': '3 0 LRPB N',
  'fm-chore-market': '2 0 LRPB AN',
  'fm-sitter-live': '3 0 LRPB CN',
  'fm-school-pay': '3 0 LRPB N',
  'fm-watch-kids': '2 0 LRB GPN',
  'fi-split-live': '2 0 LRPB AN',
  'fi-budget-team': '3 0 LRPB AN',
  'fi-pay-request': '2 0 LRPB N',
  'fi-price-alert': '2 0 LRXB PN',
  'fi-shared-goal': '2 0 LRPB N',
  'fi-shop-ledger': '3 0 LRPB AN',
  'fi-point-exchange': '3 0 LRPB N',
  'fi-allowance-card': '2 0 LRPB N',
  'fo-table-share': '2 0 LRPB N',
  'fo-kitchen-live': '3 0 LRPB N',
  'fo-reserve-live': '3 0 LRPB GN',
  'fo-wait-list': '2 0 LRPB GN',
  'fo-meal-share': '3 0 LRPGB N',
  'fo-recipe-sub': '2 0 LRPB AN',
  'fo-order-status': '2 0 LRPB N',
  'gm-party-quiz': '2 0 LRB PN',
  'gm-board-online': '2 0 LR PN',
  'gm-word-battle': '2 0 LR PN',
  'gm-coop-puzzle': '3 0 LRP N',
  'gm-realtime-race': '3 0 LRP N',
  'gm-live-bingo': '2 0 LRP N',
  'he-live-class': '3 0 LRPB N',
  'he-clinic-queue': '3 0 LRPB N',
  'he-challenge-live': '2 0 LRPB N',
  'he-tutor-match': '3 0 LRPB N',
  'he-med-family': '2 0 LRPB N',
  'he-study-room': '2 0 LRPB N',
  'he-diet-coach-live': '2 0 LRPB CN',
  'he-quiz-battle': '2 0 LRPB N',
  'li-chore-live': '2 0 LRPB N',
  'li-laundry-shared': '2 0 LRPB N',
  'li-parking': '3 0 LRPGB N',
  'li-repair-live': '2 0 LRPB N',
  'li-community-board': '3 0 LRPB N',
  'li-smart-energy': '2 0 LRXB PN',
  'li-cleaning-book': '3 0 LRPB CN',
  'li-share-car': '3 0 LRPGB N',
  'me-live-blog': '2 0 LRPB N',
  'me-paywall': '3 0 LRPB AN',
  'me-podcast-live': '3 0 LRPB N',
  'me-comment-live': '2 0 LRPB N',
  'me-election': '3 0 LRPB N',
  'me-quiz-news': '2 0 LRPB N',
  'me-newsletter': '3 0 LRPB N',
  'me-radio-live': '2 0 LRPB N',
  'rp-approval-bot': '3 0 LRPB N',
  'rp-order-sync': '3 0 LRPXB N',
  'rp-monitor-live': '2 0 LRPB N',
  'rp-invoice-auto': '3 0 LRPB N',
  'rp-shift-auto': '3 0 LRPB AN',
  'rp-alert-route': '2 0 LRPB N',
  'rp-expense-flow': '3 0 LRPB AN',
  'rp-booking-sync': '3 0 LRPXB N',
  'rp-iot-rule': '2 0 LRPB N',
  'rp-team-macro': '2 0 LRPB N',
  'so-event-ticket': '3 0 LRPB N',
  'so-tip-chat': '2 0 LRPB N',
  'so-group-buy': '2 0 LRPB N',
  'so-widget-friends': '2 0 LRPB N',
  'so-club-member': '3 0 LRPB N',
  'so-mentor': '3 0 LRPB N',
  'so-watch-reply': '2 0 LRB PN',
  'so-local-swap': '3 0 LRPGB N',
  'so-voice-room': '3 0 LRPB N',
  'so-fan-letter': '2 0 LRPB N',
  'sp-live-score-pro': '3 0 LRPB N',
  'sp-court-book': '3 0 LRPB N',
  'sp-team-fee': '2 0 LRPB N',
  'sp-race-entry': '3 0 LRPB N',
  'sp-live-run': '2 0 LRPGB N',
  'sp-ref-signal': '2 0 LRPB N',
  'tl-shared-notes': '2 0 LRPB N',
  'tl-license-mgr': '3 0 LRPB N',
  'tl-remote-ctrl': '3 0 LRPB N',
  'tl-clipboard-sync': '2 0 LRPB N',
  'tl-backup-plan': '3 0 LRPB N',
  'tl-device-mgr': '3 0 LRPB GN',
  'tl-timer-share': '2 0 LRPB N',
  'tl-scanner-team': '2 0 LRPB CN',
  'tl-vpn-like': '3 0 LRPB N',
  'tl-smart-alarm': '2 0 LRPB N',
  'tv-trip-wallet': '2 0 LRPB N',
  'tv-tour-book': '3 0 LRPGB N',
  'tv-group-guide': '3 0 LRPGB N',
  'tv-checkin': '2 0 LRPB N',
  'tv-transfer': '3 0 LRPGB N',
  'tv-lost-item': '2 0 LRPB N',
  'tv-guide-live': '2 0 LRPB N',
  'tv-rail-pass': '2 0 LRPB N',
  'fin-split': '1 0 - -',
  'fin-tax': '1 0 - -',
  'fin-coin-jar': '1 0 O -',
  'fin-interest': '1 0 - -',
  'fin-currency': '1 0 - -',
  'fin-loan': '1 0 - -',
  'fin-budget-left': '1 0 O -',
  'fin-receipt-sum': '1 0 - -',
  'fin-wish': '1 0 O -',
  'fin-percent': '1 0 - -',
  'fin-kakeibo-easy': '1 0 O NA',
  'fin-sub': '1 0 O NA',
  'fin-allowance': '1 0 O A',
  'fin-goal': '1 0 O NA',
  'fin-debt-memo': '1 0 O NA',
  'fin-point': '1 0 O NA',
  'fin-bill-calendar': '1 0 O NA',
  'fin-cash-count': '1 0 - O',
  'fin-price-history': '1 0 O A',
  'fin-category-chart': '1 0 O A',
  'fin-sync-kakeibo': '2 0 LR NAP',
  'fin-receipt-ocr': '2 0 CO AP',
  'fin-asset': '2 0 LO AP',
  'fin-fx': '2 0 XN AP',
  'fin-group-wallet': '2 0 LR NAP',
  'fin-widget': '2 0 OB AP',
  'fin-invoice': '2 0 LO AP',
  'fin-tax-memo': '2 0 OC AP',
  'fin-ai-advice': '2 0 O AP',
  'fin-subscription-detect': '2 0 O AP',
  'fin-bank-link': '3 0 LX AP',
  'fin-e2e': '3 0 LO AP',
  'fin-invest-log': '3 0 LXO AP',
  'fin-family-budget': '3 0 LRN AP',
  'fin-p2p-split': '3 0 LXN AP',
  'fin-expense-company': '3 0 LCN AP',
  'fin-ai-categorize': '3 0 LO AP',
  'fin-crowdfund': '3 0 LPN A',
  'fin-pos-small': '3 0 LOP A',
  'fin-watch': '3 0 BO LAP',
  'tr-countdown': '1 0 - -',
  'tr-packing': '1 0 - O',
  'tr-timezone': '1 0 - -',
  'tr-phrase': '1 0 - -',
  'tr-compass': '1 0 B -',
  'tr-distance': '1 0 - -',
  'tr-tip': '1 0 - -',
  'tr-mylocation': '1 0 G -',
  'tr-currency-tr': '1 0 - X',
  'tr-weather-dest': '1 0 X -',
  'tr-shiori': '1 0 O NA',
  'tr-spot-list': '1 0 GO A',
  'tr-photo-log': '1 0 CO A',
  'tr-expense': '1 0 O AP',
  'tr-visited': '1 0 O A',
  'tr-stamp': '1 0 G NA',
  'tr-transit-memo': '1 0 O NA',
  'tr-souvenir': '1 0 O A',
  'tr-hotel-memo': '1 0 O NA',
  'tr-timer-check': '1 0 N A',
  'tr-plan-share': '2 0 LR NAP',
  'tr-offline-map': '2 0 GOX AP',
  'tr-route': '2 0 GX AP',
  'tr-live': '2 0 BN AP',
  'tr-ai-plan': '2 0 X AP',
  'tr-scan-ticket': '2 0 CO AP',
  'tr-geo-memo': '2 0 GN AP',
  'tr-review': '2 0 LC AP',
  'tr-translate-cam': '2 0 CX AP',
  'tr-weather-trip': '2 0 XO AP',
  'tr-booking': '3 0 LPX N',
  'tr-guide-match': '3 0 LRP N',
  'tr-ar-guide': '3 0 CGX A',
  'tr-tracker': '3 0 GBO AP',
  'tr-group-live': '3 0 LGR N',
  'tr-flight': '3 0 LXN AP',
  'tr-ai-concierge': '3 0 LXA P',
  'tr-local-event': '3 0 LGX NAP',
  'tr-ev-charge': '3 0 GX AP',
  'tr-carpool': '3 0 LGRP N',
  'fd-timer': '1 0 - N',
  'fd-measure': '1 0 - -',
  'fd-random-menu': '1 0 - -',
  'fd-calorie-one': '1 0 - -',
  'fd-servings': '1 0 - -',
  'fd-egg': '1 0 - -',
  'fd-tea': '1 0 - -',
  'fd-shopping-one': '1 0 - O',
  'fd-ratio': '1 0 - -',
  'fd-wine': '1 0 O -',
  'fd-recipe-note': '1 0 O CA',
  'fd-fridge': '1 0 O NA',
  'fd-menu-week': '1 0 O A',
  'fd-food-log': '1 0 CO A',
  'fd-cafe-list': '1 0 O GA',
  'fd-bento': '1 0 O A',
  'fd-allergy': '1 0 O A',
  'fd-baking': '1 0 O NA',
  'fd-coffee-log': '1 0 O A',
  'fd-leftover': '1 0 O A',
  'fd-recipe-share': '2 0 LC NAP',
  'fd-ai-recipe': '2 0 O AP',
  'fd-barcode-food': '2 0 CXO AP',
  'fd-shop-search': '2 0 GX AP',
  'fd-family-shopping': '2 0 LR NAP',
  'fd-nutrition': '2 0 OX AP',
  'fd-cook-mode': '2 0 B AP',
  'fd-reservation': '2 0 LN AP',
  'fd-photo-calorie': '2 0 C AP',
  'fd-widget-menu': '2 0 OB AP',
  'fd-mobile-order': '3 0 LPRN A',
  'fd-delivery': '3 0 LPGR N',
  'fd-meal-kit': '3 0 LPN A',
  'fd-restaurant-pos': '3 0 LPO RA',
  'fd-food-loss': '3 0 LGPN A',
  'fd-ai-chef': '3 0 CL AP',
  'fd-review-app': '3 0 LCG NAP',
  'fd-farm-direct': '3 0 LPN A',
  'fd-diet-plan': '3 0 LRC NAP',
  'fd-kitchen-iot': '3 0 XB AP',
  'en-fortune': '1 0 - -',
  'en-quiz-trivia': '1 0 - -',
  'en-metronome': '1 0 - -',
  'en-tuner': '1 0 B -',
  'en-playlist-memo': '1 0 O -',
  'en-movie-roulette': '1 0 - -',
  'en-video-one': '1 0 - -',
  'en-karaoke-score': '1 0 O -',
  'en-applause': '1 0 - -',
  'en-birthday-song': '1 0 - -',
  'en-music-player': '1 0 B A',
  'en-oshi': '1 0 O NAP',
  'en-watch-log': '1 0 O A',
  'en-event-calendar': '1 0 O NA',
  'en-setlist': '1 0 O A',
  'en-goods-list': '1 0 CO A',
  'en-practice-log': '1 0 O NA',
  'en-lyrics-note': '1 0 O A',
  'en-podcast-list': '1 0 O A',
  'en-ticket-wallet': '1 0 CO A',
  'en-stream-player': '2 0 XB AP',
  'en-pip': '2 0 XB AP',
  'en-oshi-share': '2 0 LR NAP',
  'en-recommend': '2 0 LO AP',
  'en-ticket-lottery': '2 0 O NAP',
  'en-karaoke': '2 0 B AP',
  'en-live-react': '2 0 LR AP',
  'en-movie-api': '2 0 X AP',
  'en-quiz-online': '2 0 LR AP',
  'en-fortune-ai': '2 0 - AP',
  'en-video-platform': '3 0 LXP NA',
  'en-live-stream': '3 0 LRP N',
  'en-music-share': '3 0 LRX P',
  'en-fanclub-app': '3 0 LPN RA',
  'en-event-ticket': '3 0 LPC N',
  'en-audio-book': '3 0 LOB P',
  'en-ai-music': '3 0 L AP',
  'en-watch-party': '3 0 LR P',
  'en-vtuber': '3 0 CR AP',
  'en-escape-ar': '3 0 CG AP',
  'lf-trash-one': '1 0 - -',
  'lf-light': '1 0 B -',
  'lf-noise': '1 0 B -',
  'lf-laundry': '1 0 - -',
  'lf-plant-water': '1 0 - N',
  'lf-room-size': '1 0 - -',
  'lf-key-check': '1 0 O -',
  'lf-power': '1 0 - -',
  'lf-clean-check': '1 0 - O',
  'lf-mirror': '1 0 C -',
  'lf-chore': '1 0 O NA',
  'lf-trash-calendar': '1 0 N OA',
  'lf-plant': '1 0 CO NA',
  'lf-stock': '1 0 O NA',
  'lf-warranty': '1 0 CO NA',
  'lf-interior': '1 0 O A',
  'lf-move': '1 0 O NA',
  'lf-wardrobe': '1 0 CO A',
  'lf-meter': '1 0 O A',
  'lf-routine-home': '1 0 O NA',
  'lf-family-chore': '2 0 LRN AP',
  'lf-smart-light': '2 0 XB AP',
  'lf-ai-clean': '2 0 O AP',
  'lf-room-scan': '2 0 C AP',
  'lf-weather-laundry': '2 0 XN AP',
  'lf-ar-furniture': '2 0 C AP',
  'lf-neighbor': '2 0 LN AP',
  'lf-energy': '2 0 XL AP',
  'lf-recycle-cam': '2 0 C AP',
  'lf-shortcut-home': '2 0 B OAP',
  'lf-home-hub': '3 0 XBL NP',
  'lf-housework-market': '3 0 LPN GA',
  'lf-share-items': '3 0 LGR NP',
  'lf-property': '3 0 LGX NAP',
  'lf-repair': '3 0 LCRP N',
  'lf-home-ai': '3 0 LXB AP',
  'lf-move-service': '3 0 LX NAP',
  'lf-security-cam': '3 0 LCRN P',
  'lf-energy-auto': '3 0 XBL NP',
  'lf-community': '3 0 LGRN P',
  'fm-height': '1 0 O -',
  'fm-countdown': '1 0 - -',
  'fm-lullaby': '1 0 - -',
  'fm-feed-timer': '1 0 O -',
  'fm-chore-star': '1 0 O -',
  'fm-abc': '1 0 - -',
  'fm-number': '1 0 - -',
  'fm-tooth': '1 0 - -',
  'fm-allowance-kid': '1 0 O -',
  'fm-family-call': '1 0 B -',
  'fm-baby-log': '1 0 O NA',
  'fm-growth': '1 0 O A',
  'fm-vaccine': '1 0 O NA',
  'fm-school-print': '1 0 CO NA',
  'fm-first': '1 0 CO A',
  'fm-lunch': '1 0 O A',
  'fm-picture-book': '1 0 CO A',
  'fm-routine-kid': '1 0 O NA',
  'fm-pickup': '1 0 O NA',
  'fm-handwriting': '1 0 - A',
  'fm-share-album': '2 0 LC NAP',
  'fm-family-calendar': '2 0 LRN AP',
  'fm-quiz-kids': '2 0 O AP',
  'fm-ai-story': '2 0 - AP',
  'fm-baby-share': '2 0 LR NAP',
  'fm-screen-time': '2 0 B NAP',
  'fm-ar-picture': '2 0 C AP',
  'fm-voice-diary': '2 0 O AP',
  'fm-pta': '2 0 LN AP',
  'fm-meal-baby': '2 0 O AP',
  'fm-watch-location': '3 0 LGRN P',
  'fm-nursery': '3 0 LCN RP',
  'fm-tutor': '3 0 LRP N',
  'fm-kids-learn': '3 0 LPN OA',
  'fm-babysit': '3 0 LPRN G',
  'fm-family-ai': '3 0 LRN AP',
  'fm-health-kids': '3 0 LCR NP',
  'fm-photo-book': '3 0 LCP A',
  'fm-chore-reward': '3 0 LRN AP',
  'fm-elderly': '3 0 LNB RP',
  'sp-score': '1 0 - -',
  'sp-timer': '1 0 - -',
  'sp-coin': '1 0 - -',
  'sp-team-split': '1 0 - -',
  'sp-pace': '1 0 - -',
  'sp-whistle': '1 0 - -',
  'sp-stretch': '1 0 - -',
  'sp-jump-count': '1 0 B -',
  'sp-golf-score': '1 0 O -',
  'sp-bowling': '1 0 - -',
  'sp-run-log': '1 0 O NA',
  'sp-practice': '1 0 O NA',
  'sp-match-log': '1 0 O A',
  'sp-stats': '1 0 O A',
  'sp-gear': '1 0 O NA',
  'sp-weight': '1 0 O NA',
  'sp-swim': '1 0 O A',
  'sp-climb': '1 0 CO A',
  'sp-schedule-team': '1 0 O NA',
  'sp-rules': '1 0 O A',
  'sp-gps-run': '2 0 GOB AP',
  'sp-team-app': '2 0 LN RAP',
  'sp-live-score-team': '2 0 LR NAP',
  'sp-form-check': '2 0 C AP',
  'sp-pose': '2 0 C AP',
  'sp-watch-workout': '2 0 BO AP',
  'sp-tournament': '2 0 O AP',
  'sp-court': '2 0 LR NAP',
  'sp-health-link': '2 0 BO AP',
  'sp-ai-menu': '2 0 O AP',
  'sp-league': '3 0 LN RAP',
  'sp-coach': '3 0 LCRP N',
  'sp-live-stream': '3 0 LCR NP',
  'sp-match-making': '3 0 LGR NP',
  'sp-venue-booking': '3 0 LPN GA',
  'sp-sensor-analysis': '3 0 BO LAP',
  'sp-run-social': '3 0 LGR NP',
  'sp-scout': '3 0 LO AP',
  'sp-fan': '3 0 LXN RP',
  'sp-ar-measure': '3 0 C AP',
}

const feats = (s: string) => (s === '-' ? [] : (s.split('') as Feature[]))
export const ideaMeta: Record<string, Meta> = Object.fromEntries(
  Object.entries(raw).map(([id, v]) => {
    const [d, a, r, o] = v.split(' ')
    return [id, { diff: Number(d) as DevLevel, ai: Number(a) as AiLevel, req: feats(r), opt: feats(o) }]
  }),
)
export const metaOf = (i: AppIdea): Meta => ideaMeta[i.id] ?? { diff: 2, ai: 0, req: [], opt: [] }
setRequiredFeatures((i) => metaOf(i).req)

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
  /** くわしい AI の知識（複数可。空なら指定なし） */
  aiSkills: AiSkill[]
  /** 開発者レベル・目的・作り方・規模のくわしい条件（複数可） */
  details: Partial<Record<DimKey, string[]>>
  /** OS（iPhone・Android）とライブラリー・エンジンならではの機能（⑦ と共通） */
  platform: string[]
}

export const emptyProfile = (): Profile => ({ dev: 0, ai: -1, build: 'any', goals: [], scale: 'any', want: {}, aiSkills: [], details: {}, platform: [] })

// ---------------- 開発者レベル・目的・作り方・規模（くわしく） ----------------

export type DimKey = 'dev' | 'goal' | 'build' | 'scale'
interface Ctx {
  i: AppIdea
  m: Meta
  t: string
  has: (f: Feature) => boolean
  can: (f: Feature) => boolean
  small: boolean
  mid: boolean
  big: boolean
  engine: boolean
  data: number
}
export interface DetailItem {
  icon: string
  label: string
  desc: string
  use: string
  fix: string
  fits: (c: Ctx) => boolean
}
const UI_RE = /デザイン|UI|アニメーション|ウィジェット|壁紙|見た目|カード|イラスト|写真|動画/
export const detailDims: Record<DimKey, { title: string; items: Record<string, DetailItem> }> = {
  dev: {
    title: '開発者レベル（くわしく）',
    items: {
      first: { icon: '🌱', label: 'プログラミングがはじめて', desc: 'コードを書くのがはじめて', use: '画面と手元のデータだけで作れる', fix: '画面を 1〜3 枚・端末内保存だけに縮める', fits: (c) => c.m.diff === 1 && c.small },
      web: { icon: '🌐', label: 'Web 開発の経験', desc: 'HTML / JavaScript / React などの経験がある', use: 'フォーム・一覧・API の呼び出しなど Web と同じ考え方が活きる（React Native / Flutter が近い）', fix: '一覧・フォーム・外部 API を中心にした形にする', fits: (c) => !c.engine && (c.can('X') || c.has('L') || /フォーム|一覧|検索|管理画面|予約|投稿/.test(c.t)) },
      backend: { icon: '🗄️', label: 'サーバー・API の経験', desc: 'サーバーや DB、API を作った経験がある', use: 'ログイン・同期・決済などサーバー側の設計を活かせる', fix: 'ログインとクラウド同期・独自 API を足す', fits: (c) => !c.small && (c.has('L') || c.has('R') || c.has('P') || c.has('X')) },
      native: { icon: '📱', label: 'iOS / Android の経験', desc: 'Swift / Kotlin などで片方の OS のアプリを作った', use: 'ウィジェット・通知・センサー・カメラなど OS の機能を深く使える', fix: 'ウィジェット・通知・センサーなど OS の機能を足す', fits: (c) => c.can('B') || c.has('C') || c.has('N') || /ウィジェット|ウォッチ|センサー|ロック画面|Siri/.test(c.t) },
      game: { icon: '🎮', label: 'ゲーム制作の経験', desc: 'Unity / Godot などでゲームを作った', use: 'ゲームエンジン・アニメーション・3D / AR の経験が活きる', fix: 'アニメーション・AR・ゲーム要素（スコア・ステージ）を足す', fits: (c) => c.engine || c.i.type === 'game' || /AR|3D|アニメーション|物理|キャラクター/.test(c.t) },
      ui: { icon: '🎨', label: 'デザイン・UI が得意', desc: 'Figma などで画面を作れる・見た目にこだわりたい', use: '見た目と操作感が価値になる案なので、UI の作り込みが活きる', fix: 'ウィジェット・アニメーションなど見た目の作り込みを足す', fits: (c) => ['creative', 'entertainment', 'family', 'lifestyle'].includes(c.i.type) || UI_RE.test(c.t) },
      data: { icon: '📊', label: 'データ分析・Python の経験', desc: 'Python・データ分析・機械学習の経験がある', use: '集計・グラフ・予測など、データを扱う処理が活きる', fix: '記録を集計してグラフ・傾向を出す機能を足す', fits: (c) => /分析|グラフ|集計|統計|推移|ランキング|予測|傾向/.test(c.t) || c.m.ai >= 2 },
      team: { icon: '👥', label: 'チーム・実務の経験', desc: '仕事でチーム開発をしている', use: '規模が大きいので、設計・レビュー・CI などチーム開発の経験が活きる', fix: '複数人で分担できる規模に広げ、CI とレビューを入れる', fits: (c) => c.big || (c.mid && c.m.req.length >= 3) },
    },
  },
  goal: {
    title: '目的（くわしく）',
    items: {
      lang: { icon: '🔤', label: '言語・フレームワークを学ぶ', desc: '新しい言語や UI フレームワークを覚えたい', use: '基本の部品（画面・状態・保存・通信）を一通り使える', fix: '画面・保存・通信を 1 つずつ使う小さな形にする', fits: (c) => c.m.diff <= 2 && !c.big },
      os: { icon: '📲', label: 'OS の機能を試す', desc: 'カメラ・センサー・ウィジェット・通知などを触りたい', use: 'OS の機能を使うのが中心の案', fix: 'カメラ・通知・ウィジェットなど OS の機能を 1 つ足す', fits: (c) => c.can('B') || c.has('C') || c.has('N') || c.has('G') },
      newgrad: { icon: '🎓', label: '就活（新卒・未経験）', desc: '学生・未経験からの就職で見せる作品', use: 'ログイン・API・AI など一通りの技術を見せられる中くらいの大きさ', fix: 'ログインと外部 API（または AI）を足して見せ場を作る', fits: (c) => c.mid && (c.can('L') || c.can('X') || c.can('A')) },
      change: { icon: '💼', label: '転職（経験者）', desc: '経験者として設計・品質を見せたい', use: '設計・テスト・運用まで見せられる規模', fix: '規模を広げ、設計・テスト・CI を作り込む', fits: (c) => c.big || (c.mid && c.data >= 2) },
      side: { icon: '💴', label: '副業で収益化', desc: '課金や広告で収入を得たい', use: '課金や広告を入れやすい', fix: '有料プラン（上限解除・広告非表示）を付ける', fits: (c) => c.can('P') || ['game', 'media', 'tool'].includes(c.i.type) },
      startup: { icon: '🚀', label: '起業・新サービスの検証', desc: '新しいサービスの需要を確かめたい', use: '利用者同士をつなぐ・取引するなど、サービスとして検証できる', fix: 'ログインと利用者同士のやり取り（予約・投稿・取引）を足す', fits: (c) => !c.small && c.has('L') && (c.has('R') || c.has('P') || /マッチング|予約|配達|取引|出品|会員/.test(c.t)) },
      self: { icon: '🙋', label: '自分の困りごとを解決', desc: '自分が毎日使う道具を作りたい', use: 'ひとりで使えて、ログインやサーバーがいらない', fix: 'ログイン・共有を外し、自分の端末だけで使う形にする', fits: (c) => !c.big && !c.has('L') && !c.has('R') },
      family: { icon: '👪', label: '家族・友だちと使う', desc: '身近な人と共有して使いたい', use: '身近な人と共有して使える', fix: '家族・友だちと共有する機能（招待・同期）を足す', fits: (c) => /家族|友だち|仲間|共有|グループ|夫婦|みんな/.test(c.t) || (c.has('R') && !c.big) },
      work: { icon: '🏢', label: '仕事・業務の効率化', desc: '職場やお店の作業を楽にしたい', use: '職場・お店の作業を減らせる', fix: '業務の記録・承認・集計を中心にした形にする', fits: (c) => ['business', 'rpa', 'finance'].includes(c.i.type) || /業務|会社|チーム|お店|店舗|現場|社内|請求|勤怠/.test(c.t) },
      good: { icon: '🌍', label: '地域・社会の役に立つ', desc: '地域・子ども・高齢者・環境などの役に立ちたい', use: '地域や身近な社会の課題につながる', fix: '地域・家族の見守りや助け合いの要素を足す', fits: (c) => /地域|ご近所|見守り|防災|助け合い|食品ロス|子ども|こども|高齢|学校|保育|リサイクル|分別/.test(c.t) },
      hack: { icon: '⚡', label: 'ハッカソン・コンテスト', desc: '短い期間で目を引くものを作りたい', use: '短い期間でも AI・カメラ・AR などで目を引くデモにできる', fix: '中核の 1 機能に AI かカメラ・AR を組み合わせてデモにする', fits: (c) => !c.big && (c.can('A') || c.has('C') || /AR|リアルタイム|対戦/.test(c.t)) },
      oss: { icon: '🐙', label: 'OSS・技術発信', desc: 'コードを公開したり、作り方を記事にしたい', use: '仕組みが面白く、コードや記事として公開しやすい', fix: '課金を外し、仕組みを説明しやすい形にして公開する', fits: (c) => !c.has('P') && (['tool', 'ai', 'devtools', 'rpa'].includes(c.i.type) || /ライブラリ|テンプレート|開発者|自動|端末内/.test(c.t)) },
    },
  },
  build: {
    title: '作り方（くわしく）',
    items: {
      oneday: { icon: '⏱️', label: '1 日で動くものを作る', desc: 'まず 1 日で動かしてみたい', use: '1 日で中核が動く', fix: '中核の 1 画面だけにしぼる', fits: (c) => c.i.scale === 'お試し' || (c.i.scale === '小規模' && c.m.req.length <= 1) },
      mvp: { icon: '🧪', label: 'MVP で検証して育てる', desc: '最小限で出して、使われ方を見て育てる', use: '最小限の形で出して、反応を見ながら機能を足せる', fix: '中核の機能だけで出し、残りは反応を見て足す', fits: (c) => c.mid || (c.i.scale === '小規模' && c.can('L')) },
      tdd: { icon: '✅', label: 'テストを書きながら作る', desc: '計算やルールをテストで守りながら作る', use: '計算・ルール・判定が多く、テストを先に書く効果が大きい', fix: '計算・判定のロジックを切り出し、テストを先に書く', fits: (c) => /計算|ルール|判定|集計|精算|点数|スコア|勝ち|期限|残高|在庫|予約/.test(c.t) || c.has('P') },
      uifirst: { icon: '🖼️', label: '画面設計（Figma）から', desc: '先に画面のデザインと遷移を作る', use: '画面数が多く、見た目と遷移を先に決めると迷わない', fix: '画面一覧と遷移図を先に作り、画面を足す', fits: (c) => !c.small && (UI_RE.test(c.t) || ['creative', 'commerce', 'media', 'entertainment', 'food', 'travel'].includes(c.i.type)) },
      datafirst: { icon: '🗃️', label: 'データ設計（DB）から', desc: '先にテーブル・データの形を決める', use: '保存するデータの種類が多く、DB を先に設計する効果が大きい', fix: '記録・履歴を保存する形にして、データ設計から始める', fits: (c) => (c.has('O') || c.has('L') || c.has('R')) && c.i.scale !== 'お試し' },
      apifirst: { icon: '🔗', label: 'API を先に決める', desc: 'サーバーとの通信の形を先に決める', use: '外部 API や独自 API とのやり取りが中心', fix: '外部 API か独自 API とつなぐ形にする', fits: (c) => c.has('X') || (c.has('L') && c.has('R')) },
      nocode: { icon: '🧱', label: 'ノーコード・ローコードと組み合わせる', desc: 'FlutterFlow・Firebase・スプレッドシートなどを活用する', use: 'フォーム・一覧・保存が中心で、ノーコードの部品で作りやすい', fix: 'リアルタイム・OS 連携を外し、フォームと一覧の形にする', fits: (c) => !c.engine && !c.has('R') && !c.has('B') && !c.big && (c.has('L') || c.has('O') || /フォーム|一覧|予約|管理|記録/.test(c.t)) },
      iterate: { icon: '🔁', label: '少しずつリリースして改善', desc: 'ストアに出して、更新を重ねる', use: '利用者の声を聞きながら更新を重ねられる', fix: 'ログインと通知を足し、更新を重ねられる形にする', fits: (c) => !c.small && (c.has('L') || c.has('N')) },
    },
  },
  scale: {
    title: '規模（くわしく）',
    items: {
      one: { icon: '1️⃣', label: '1 画面だけ', desc: '画面は 1 枚だけ', use: '1 画面で完結する', fix: '中核の 1 画面だけにする', fits: (c) => c.i.scale === 'お試し' },
      few: { icon: '🗂️', label: '3〜5 画面', desc: '一覧・詳細・設定くらい', use: '一覧・詳細・設定くらいの画面数', fix: '一覧・詳細・設定の 3 画面にまとめる', fits: (c) => c.i.scale === '小規模' || (c.mid && c.m.req.length <= 2) },
      many: { icon: '🏙️', label: '10 画面以上', desc: '画面がたくさんある', use: '画面が多く、遷移と状態の管理が要る', fix: '管理画面・設定・履歴などの画面を足す', fits: (c) => c.big || (c.mid && c.m.req.length >= 4) },
      local: { icon: '📴', label: '端末内だけで完結', desc: 'サーバーを使わない', use: 'サーバーなしで端末内だけで動く', fix: 'ログイン・同期を外して端末内だけにする', fits: (c) => !c.has('L') && !c.has('R') && !c.has('X') && !c.has('P') },
      server: { icon: '☁️', label: 'サーバー・クラウドを使う', desc: 'ログイン・同期・外部 API を使う', use: 'ログイン・同期・外部 API などサーバーを使う', fix: 'ログインとクラウド同期を足す', fits: (c) => c.has('L') || c.has('R') || c.has('X') || c.has('P') },
      multi: { icon: '👥', label: '複数人で使う', desc: '家族・チーム・利用者同士で使う', use: '複数の人が同じデータを使う', fix: '共有・招待・リアルタイム同期を足す', fits: (c) => c.has('R') || /共有|グループ|チーム|家族|みんな|仲間|対戦|利用者同士/.test(c.t) },
      devices: { icon: '⌚', label: 'ウォッチ・ウィジェット・タブレットにも', desc: 'スマホ以外の画面にも出す', use: 'ウォッチ・ウィジェット・タブレットなど複数の画面に出せる', fix: 'ウィジェットかウォッチの画面を足す', fits: (c) => (c.can('B') && !c.engine && c.i.scale !== 'お試し') || /ウォッチ|ウィジェット|タブレット|iPad|ロック画面|ホーム画面/.test(c.t) },
      public: { icon: '🌐', label: '大勢が使う公開サービス', desc: '数千〜数万人に使ってもらう', use: '大勢の利用に耐える設計（負荷・監視・不正対策）が要る', fix: 'ログイン・サーバーを足し、大勢が使う形に広げる', fits: (c) => c.big && c.has('L') },
    },
  },
}
export const dimOf: Record<DimKey, { main: string }> = { dev: { main: '開発者レベル' }, goal: { main: '目的' }, build: { main: '作り方' }, scale: { main: '規模' } }

const detailCache = new Map<string, Record<DimKey, Set<string>>>()
export function detailsOf(i: AppIdea): Record<DimKey, Set<string>> {
  const hit = detailCache.get(i.id)
  if (hit) return hit
  const m = metaOf(i)
  const c: Ctx = {
    i, m, t: textOf(i),
    has: (f) => m.req.includes(f),
    can: (f) => m.req.includes(f) || m.opt.includes(f),
    small: i.scale === 'お試し' || i.scale === '小規模',
    mid: i.scale === '中規模',
    big: i.scale === '拡張',
    engine: i.type === 'game' && i.kind !== 'tool',
    data: (['L', 'X', 'O', 'R'] as Feature[]).filter((f) => m.req.includes(f)).length,
  }
  const out = Object.fromEntries(
    (Object.keys(detailDims) as DimKey[]).map((k) => [k, new Set(Object.entries(detailDims[k].items).filter(([, d]) => d.fits(c)).map(([id]) => id))]),
  ) as Record<DimKey, Set<string>>
  detailCache.set(i.id, out)
  return out
}

// ---------------- AI の知識（くわしく） ----------------

/** dev：開発に AI を使う知識（アプリに AI がなくてもよい）／ app：アプリに AI を組み込む知識 */
export type AiSkill =
  | 'ask' | 'vibe' | 'assist' | 'spec' | 'review' | 'harness'
  | 'api' | 'prompt' | 'multimodal' | 'gen' | 'rag' | 'voice' | 'cost' | 'agent' | 'mcp' | 'ondevice' | 'train' | 'eval'

export interface AiSkillInfo {
  group: 'dev' | 'app'
  /** 1 初級 / 2 中級 / 3 上級 */
  level: 1 | 2 | 3
  icon: string
  label: string
  desc: string
  /** この知識が活きる案での使い方 */
  use: string
  /** 活きない案を、この知識が活きる形に変える方法 */
  fix: string
}

export const aiSkillInfo: Record<AiSkill, AiSkillInfo> = {
  ask: { group: 'dev', level: 1, icon: '💬', label: 'AI に質問・相談', desc: '調べ物・エラーの意味・書き方を ChatGPT / Claude などに聞きながら作る', use: 'わからない所はエラー文とコードを貼って AI に聞けば進められる規模', fix: '機能を絞り、1 つずつ AI に聞きながら作れる大きさにする' },
  vibe: { group: 'dev', level: 1, icon: '✨', label: 'バイブコーディング', desc: '作りたい物を言葉で伝え、AI にコードを丸ごと書かせて動かしながら直す', use: '画面が少なくお金・ログインを扱わないので、AI に丸ごと作らせて試せる', fix: '決済・ログインを外し、1 画面ずつ AI に作らせて動かす' },
  assist: { group: 'dev', level: 2, icon: '🧑‍💻', label: 'コーディング補助', desc: 'Copilot・Cursor などで補完・リファクタリング・テスト生成をしながら自分で書く', use: '補完と単体テストの自動生成が効く規模。設計は自分で決めて AI に手を動かさせる', fix: '画面とロジックを分け、AI にテストを書かせながら機能を足す' },
  spec: { group: 'dev', level: 2, icon: '📐', label: '仕様駆動（仕様書を AI に渡す）', desc: '画面・データ・ルールを仕様書や設計メモにまとめ、AI に渡して実装させる', use: '機能が多いので、画面・データ・ルールを仕様書にしてから AI に実装させると崩れにくい', fix: '画面一覧・データ・ルールを仕様書にまとめ、機能を足して AI に渡す' },
  review: { group: 'dev', level: 2, icon: '🔍', label: 'AI レビュー・セキュリティ確認', desc: 'AI にコードレビュー・脆弱性チェック・テスト観点の洗い出しをさせる', use: 'ログイン・決済・個人情報を扱うので、AI に認証や権限のコードをレビューさせる価値が大きい', fix: 'ログインや決済を加え、その部分を AI にレビューさせる' },
  harness: { group: 'dev', level: 3, icon: '🛠️', label: 'エージェント・ハーネス', desc: 'Claude Code などのエージェントに、CLAUDE.md・フック・サブエージェント・MCP・テストを整えて開発を任せる', use: '規模が大きいので、CLAUDE.md・テスト・フックを整えて機能ごとにエージェントに任せられる', fix: '機能を足して規模を広げ、テストと CLAUDE.md を整えてエージェントに分担させる' },
  api: { group: 'app', level: 1, icon: '🔌', label: 'AI の API を呼ぶ', desc: 'OpenAI / Claude / Gemini の API に送って、返ってきた結果を表示する', use: 'AI の API を呼んで結果を表示する機能を入れられる', fix: 'AI の API で要約・提案などの機能を足す' },
  prompt: { group: 'app', level: 1, icon: '📝', label: 'プロンプト設計・構造化出力', desc: '役割・例・出力形式（JSON）を決めて、AI の答えを安定させる', use: 'AI の答えを JSON で受け取って画面に使う。プロンプトで口調・形式をそろえる', fix: 'AI の出力を JSON で受け取る機能（分類・抽出・下書き）を足す' },
  multimodal: { group: 'app', level: 2, icon: '📷', label: '画像・音声を読む AI', desc: '写真・画面・音声を AI に渡して説明・読み取り・分類させる（マルチモーダル）', use: '写真や音声を AI に渡して読み取り・説明させる', fix: '写真や音声を AI に読み取らせる入力を足す' },
  gen: { group: 'app', level: 2, icon: '🎨', label: '画像・音声・動画の生成', desc: '画像生成・音声合成・動画生成の API を使い、費用と不適切な生成を管理する', use: '画像・音声・動画を AI で作る機能を入れられる', fix: 'AI で画像やイラスト・音声を作る機能を足す' },
  rag: { group: 'app', level: 2, icon: '📚', label: 'RAG（資料を検索して答える）', desc: '文書を分割・埋め込み・検索し、見つけた部分をもとに AI が出典付きで答える', use: 'たまったデータや資料を検索して、AI が出典付きで答えられる', fix: 'ためたデータを検索して AI が答える「質問」機能を足す' },
  voice: { group: 'app', level: 2, icon: '🎙️', label: '音声で話す AI', desc: '音声認識・音声合成・リアルタイム音声 API で、声で AI とやり取りする', use: '声で AI に話しかけて、音声で答えを返せる', fix: '声で操作・質問できる AI を足す' },
  cost: { group: 'app', level: 2, icon: '💰', label: 'AI の利用料・回数の管理', desc: 'トークン数の計算・回数制限・キャッシュ・有料プランで AI の費用を管理する', use: '利用者が多い・課金があるので、AI の回数制限と有料プランの設計が要る', fix: 'AI の利用回数に上限を付け、有料プランで増やせるようにする' },
  agent: { group: 'app', level: 3, icon: '🤖', label: 'ツール呼び出し・AI エージェント', desc: 'AI に関数（検索・登録・予約など）を呼ばせ、複数の手順を自動で進める', use: 'AI に検索・登録・予約などの操作を呼ばせ、手順を自動で進められる', fix: 'AI がアプリの操作（登録・検索）を代わりに行う機能を足す' },
  mcp: { group: 'app', level: 3, icon: '🧩', label: 'MCP・外部ツール連携', desc: 'MCP などで AI を外部のサービス・データにつなぎ、権限と確認画面を設計する', use: '外部サービスと AI をつなぎ、AI がそのデータを読んだり操作したりできる', fix: '外部サービスとの連携を足し、AI から使えるようにする' },
  ondevice: { group: 'app', level: 3, icon: '📱', label: '端末内 AI', desc: 'Core ML・Apple Intelligence・Gemini Nano・LiteRT で、通信なしで AI を動かす', use: '通信なしで AI を動かし、データを端末の外に出さない', fix: 'AI を端末内のモデルで動かす機能を足す' },
  train: { group: 'app', level: 3, icon: '🧪', label: '学習・ファインチューニング', desc: 'データを集めてモデルを学習・調整し、変換してアプリに組み込む', use: '自分で集めたデータでモデルを学習・調整して組み込める', fix: '利用データでモデルを学習させる機能（分類・推定）を足す' },
  eval: { group: 'app', level: 3, icon: '🛡️', label: '評価・ガードレール', desc: 'AI の答えの品質評価、不適切な入出力のフィルタ、プロンプトインジェクション対策', use: '多くの人が AI を使うので、答えの評価と不適切な入出力の対策が要る', fix: '公開して多くの人が使う形にし、AI の答えの評価と安全対策を入れる' },
}
export const aiSkillOrder = Object.keys(aiSkillInfo) as AiSkill[]
const levelMark: Record<1 | 2 | 3, string> = { 1: '初級', 2: '中級', 3: '上級' }

const textOf = (i: AppIdea) => `${i.name} ${i.desc} ${i.hint}`
/** 案ごとにまとめて計算した「活きる AI の知識」 */
const skillCache = new Map<string, Set<AiSkill>>()
const platformCache = new Map<string, Set<string>>()
/** そのアプリ案で使う（使いどころがある）OS・ライブラリーの機能 */
export function platformOf(i: AppIdea): Set<string> {
  const hit = platformCache.get(i.id)
  if (hit) return hit
  const m = metaOf(i)
  const text = `${i.name} ${i.desc} ${i.hint}`
  const has = new Set([...m.req, ...m.opt])
  const out = new Set<string>()
  for (const f of osFeatures) {
    if (!featUse[f.id]?.[i.type]) continue
    const r = featMatch[f.id]
    if (!r) continue
    const gameOk = !r.game || i.type === 'game' || (r.re?.test(text) ?? false)
    if (gameOk && (r.any || (r.by && [...r.by].some((x) => has.has(x as Feature))) || r.re?.test(text))) out.add(f.id)
  }
  platformCache.set(i.id, out)
  return out
}
const featById = (id: string) => osFeatures.find((f) => f.id === id)

export function aiSkillsOf(i: AppIdea): Set<AiSkill> {
  const hit = skillCache.get(i.id)
  if (hit) return hit
  const m = metaOf(i)
  const t = textOf(i)
  const has = (f: Feature) => m.req.includes(f)
  const can = (f: Feature) => m.req.includes(f) || m.opt.includes(f)
  const ai = m.ai >= 1 || can('A')
  const data = (['L', 'X', 'O', 'R'] as Feature[]).filter(has).length
  const small = i.scale === 'お試し' || i.scale === '小規模'
  const out = new Set<AiSkill>()
  // 開発に使う知識
  if (m.diff <= 2 && i.scale !== '拡張') out.add('ask')
  if (small && !has('P') && !has('L') && !has('R')) out.add('vibe')
  if (i.scale === '中規模' || (i.scale === '小規模' && m.req.length >= 2)) out.add('assist')
  if ((i.scale === '中規模' && m.req.length >= 3) || i.scale === '拡張') out.add('spec')
  if (has('L') || has('P') || /個人情報|健康|お金|決済|パスワード|暗号/.test(t)) out.add('review')
  if (i.scale === '拡張' || (i.scale === '中規模' && data >= 2)) out.add('harness')
  // アプリに組み込む知識
  if (ai) {
    out.add('api')
    if (m.ai <= 2) out.add('prompt')
    if (can('C') || /写真|画像|カメラ|音声|声|手書き|スキャン|読み取/.test(t)) out.add('multimodal')
    if (/生成|イラスト|作曲|壁紙|スタンプ|アバター|画風|BGM|動画を作/.test(t)) out.add('gen')
    if (m.ai === 2 || /RAG|検索|資料|文書|PDF|ナレッジ|FAQ|マニュアル|メモ|ノート|日記|記録/.test(t)) out.add('rag')
    if (/音声|声|話|文字起こし|通話|読み上げ/.test(t)) out.add('voice')
    if (has('P') || can('P') && i.scale !== 'お試し' || i.scale === '拡張') out.add('cost')
    if (/エージェント|ツール呼び出し|関数|代行|自動で|手配|予約|登録まで/.test(t) || (m.ai >= 2 && (has('X') || has('B')))) out.add('agent')
    if (/MCP|外部ツール|連携|API 連携/.test(t) || (m.ai >= 2 && has('X'))) out.add('mcp')
    if (m.ai === 3 || /端末内|オフライン|通信なし/.test(t) || has('O') && m.ai >= 1) out.add('ondevice')
    if (/学習|ファインチューニング|自作モデル|分類モデル|調整した/.test(t) || (m.ai === 3 && can('C'))) out.add('train')
    if (/評価|モデレーション|安全|ガードレール|判定|審査|通報|荒らし/.test(t) || (m.ai >= 1 && has('L') && i.scale === '拡張')) out.add('eval')
  }
  skillCache.set(i.id, out)
  return out
}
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
  1: { label: '初級：API を呼べる', desc: 'ChatGPT / Claude などの API に送って結果を表示' },
  2: { label: '中級：RAG・エージェント', desc: 'プロンプト設計・社内文書検索・ツール呼び出し' },
  3: { label: '上級：モデルを扱える', desc: '端末内モデル・画像モデルの調整' },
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
  return m.diff + tech + (i.level === 'portfolio' ? 3 : 0)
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
  p.aiSkills = [...(p0.aiSkills ?? [])]
  p.details = { ...(p0.details ?? {}) }
  p.platform = [...(p0.platform ?? [])]
  const appSkills = p.aiSkills.filter((s) => aiSkillInfo[s].group === 'app')
  if (appSkills.length && no('A')) {
    conflicts.push({ text: `AI の知識（${appSkills.map((s) => aiSkillInfo[s].label).join('・')}）と、AI を「入れない」`, resolve: 'アプリに AI は入れず、開発に AI を使う知識だけで絞り込む' })
    p.aiSkills = p.aiSkills.filter((s) => aiSkillInfo[s].group === 'dev')
  } else if (appSkills.length && p.ai === 0) {
    const lv = Math.max(...appSkills.map((s) => aiSkillInfo[s].level)) as AiLevel
    conflicts.push({ text: `AI のレベル「使わない」と、AI の知識（${appSkills.map((s) => aiSkillInfo[s].label).join('・')}）`, resolve: `AI は${aiInfo[lv].label}の範囲で入れる` })
    p.ai = lv
  }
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
  const designPractice = p.build === 'design' && (p.scale === '小規模' || p.scale === 'お試し')
  if (designPractice) conflicts.push({ text: `作り方「設計から作る」と、規模「${p.scale}」`, resolve: '設計の練習として、小さくても層を分けて作る' })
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
  if (p.build === 'design' && (i.scale === '小規模' || i.scale === 'お試し') && !n.designPractice) miss('小さすぎて設計の効果が出にくい', '設計の練習として、層を分け機能を足す前提で作る', 1, '設計練習版')
  if (p.scale !== 'any' && i.scale !== p.scale) {
    const order = ['お試し', '小規模', '中規模', '拡張']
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
  for (const k of Object.keys(detailDims) as DimKey[]) {
    const sel = p.details[k] ?? []
    if (!sel.length) continue
    const fit = sel.filter((x) => detailsOf(i)[k].has(x))
    const items = detailDims[k].items
    if (!fit.length) miss(`${dimOf[k].main}（${sel.map((x) => items[x].label).join('・')}）に合いにくい`, items[sel[0]].fix, 1, `${items[sel[0]].label}向け`)
    else notes.push(`${fit.map((x) => `${items[x].icon} ${items[x].label}`).join('・')}に合う`)
  }
  if (p.aiSkills.length) {
    const fit = p.aiSkills.filter((s) => aiSkillsOf(i).has(s))
    if (!fit.length) {
      const s0 = aiSkillInfo[p.aiSkills[0]]
      miss(`選んだ AI の知識（${p.aiSkills.map((s) => aiSkillInfo[s].label).join('・')}）が活きにくい`, s0.fix, 1, `${s0.label}版`)
    } else notes.push(`🧠 ${fit.map((s) => aiSkillInfo[s].label).join('・')}が活きる`)
  }
  if (p.platform.length) {
    const tagged = platformOf(i)
    for (const id of p.platform) {
      const f = featById(id)
      if (!f) continue
      const use = featUse[id]?.[i.type]
      if (tagged.has(id)) notes.push(`${f.icon} ${shortName(f)}を使う`)
      else miss(`${shortName(f)}を使う案ではない`, use ? `${shortName(f)}を入れる：${use}` : `${shortName(f)}を入れる（このジャンルでは使いどころが少ない）`, use ? 1 : 2, `${shortName(f)}入り`)
    }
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
  for (const k of Object.keys(detailDims) as DimKey[])
    for (const x of (p.details[k] ?? []).filter((x) => detailsOf(i)[k].has(x))) todo.push(`${detailDims[k].items[x].icon} ${detailDims[k].items[x].label}：${detailDims[k].items[x].use}`)
  for (const id of p.platform) {
    const f = featById(id)
    const use = featUse[id]?.[i.type]
    if (f && use) todo.push(`${f.icon} ${shortName(f)}：${use}`)
  }
  for (const s of p.aiSkills.filter((x) => aiSkillsOf(i).has(x))) todo.push(`${aiSkillInfo[s].icon} ${aiSkillInfo[s].label}：${aiSkillInfo[s].use}`)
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
export const MIN_PER_GENRE = 10

/**
 * ジャンルの候補。条件にぴったり合う案をすべて出し、10 件に満たなければ
 * 「調整すれば作れる」近い案（条件からの遠さが小さい順）で 10 件まで補う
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
  p.dev !== 0 || p.ai !== -1 || p.aiSkills.length > 0 || p.platform.length > 0 || Object.values(p.details).some((v) => v?.length) || p.build !== 'any' || p.goals.length > 0 || p.scale !== 'any' || Object.values(p.want).some((w) => w && w !== 'any')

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
export function profileHtml(p: Profile, opts: { noGoal?: boolean; noFeat?: boolean; featOnly?: boolean; simple?: boolean; platformOk?: (f: OsFeature) => string | null } = {}): string {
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
      ${opts.simple ? '' : detailRow(p, 'dev')}
      ${row('AI のレベル', [chip('data-pf-ai', -1, '指定なし', p.ai === -1), ...([0, 1, 2, 3] as AiLevel[]).map((a) => chip('data-pf-ai', a, aiInfo[a].label, p.ai === a, aiInfo[a].desc))].join(''))}
      ${opts.simple ? '' : row('AI の知識<br><span class="font-normal text-slate-500">くわしく・複数可</span>', aiSkillChips(p))}
      ${row('作り方', [chip('data-pf-build', 'any', '指定なし', p.build === 'any'), ...(Object.keys(buildInfo) as Exclude<Build, 'any'>[]).map((b) => chip('data-pf-build', b, buildInfo[b].label, p.build === b, buildInfo[b].desc))].join(''))}
      ${opts.simple ? '' : detailRow(p, 'build')}
      ${opts.noGoal ? '' : row('目的<br><span class="font-normal text-slate-500">複数可</span>', [chip('data-pf-goal', 'any', '指定なし', !p.goals.length), ...(Object.keys(goalInfo) as Exclude<Goal, 'any'>[]).map((g) => chip('data-pf-goal', g, goalInfo[g].label, hasGoal(p, g), goalInfo[g].desc))].join(''))}
      ${opts.simple || opts.noGoal ? '' : detailRow(p, 'goal')}
      ${row('規模', [chip('data-pf-scale', 'any', '指定なし', p.scale === 'any'), ...(['お試し', '小規模', '中規模', '拡張'] as Scale[]).map((s) => chip('data-pf-scale', s, s, p.scale === s))].join(''))}
      ${opts.simple ? '' : detailRow(p, 'scale')}
      ${opts.noFeat ? '' : row('入れる機能<br><span class="font-normal text-slate-500">押すたびに切り替え</span>', featBtns)}
      ${opts.simple || opts.noFeat ? '' : platformRow(p, opts.platformOk)}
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

/** OS・ライブラリーの機能の行。platformOk はステップの ③ ⑥ で使えない機能に理由を返す */
function platformRow(p: Profile, platformOk?: (f: OsFeature) => string | null): string {
  const chipOf = (f: OsFeature, color: string) => {
    const on = p.platform.includes(f.id)
    const ng = platformOk?.(f) ?? null
    return `<button type="button" data-pf-osf="${f.id}" ${ng && !on ? 'disabled' : ''} title="${ng ?? f.desc}" class="rounded-full px-3 py-1 text-xs transition ${
      on ? `${color} font-semibold text-slate-900` : ng ? 'cursor-not-allowed border border-white/5 text-slate-500 line-through' : 'border border-white/15 hover:bg-white/10'
    }">${f.icon} ${shortName(f)}</button>`
  }
  const group = (label: string, list: OsFeature[], color: string, cls = 'text-slate-400') =>
    list.length ? `<div><p class="mb-1 text-[11px] font-semibold ${cls}">${label}</p><div class="flex flex-wrap gap-1.5">${list.map((f) => chipOf(f, color)).join('')}</div></div>` : ''
  const groups = [
    group(' Apple（iPhone）の機能', osFeatures.filter((f) => f.os === 'ios'), 'bg-sky-300'),
    group('🤖 Android の機能', osFeatures.filter((f) => f.os === 'android'), 'bg-emerald-300'),
    ...fwGroups.map((g) => group(`${g.label} ならではの機能`, osFeatures.filter((f) => f.os === 'fw' && f.ui?.some((u) => g.ui.includes(u))), 'bg-violet-300', 'text-violet-300')),
  ].join('')
  return `<details class="rounded-lg border border-white/10 px-3 py-2" ${p.platform.length ? 'open' : ''}>
    <summary class="cursor-pointer text-xs font-semibold text-amber-200">＋ OS・ライブラリーの機能で選ぶ（複数可${p.platform.length ? `・${p.platform.length} 件選択中` : ''}）</summary>
    <p class="mt-1.5 text-[11px] text-slate-500">選んだ機能を使うアプリ案を出します（ステップの ⑦ と共通）。紫はライブラリー・エンジンならではの機能です。</p>
    <div class="mt-2 space-y-2.5">${p.platform.length ? '<button type="button" data-pf-osf="any" class="rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/10">選んだ機能をすべて外す</button>' : ''}${groups}</div>
  </details>`
}

/** くわしい条件の行。選んでいれば開いた状態で出す */
export function detailRow(p: Profile, k: DimKey): string {
  const sel = p.details[k] ?? []
  const items = detailDims[k].items
  const chips = [
    chip('data-pf-detail', `${k}:any`, '指定なし', !sel.length),
    ...Object.entries(items).map(([id, d]) => {
      const on = sel.includes(id)
      return `<button type="button" data-pf-detail="${k}:${id}" title="${d.desc}" class="rounded-full px-3 py-1 text-xs transition ${on ? 'bg-violet-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'}">${d.icon} ${d.label}</button>`
    }),
  ].join('')
  return `<details ${sel.length ? 'open' : ''} class="ml-0 sm:ml-32"><summary class="cursor-pointer text-xs font-semibold text-amber-200">＋ ${dimOf[k].main}をくわしく選ぶ（複数可）${sel.length ? `：${sel.map((x) => items[x].label).join('・')}` : ''}</summary><div class="mt-1.5 flex flex-wrap gap-1.5">${chips}</div></details>`
}

/** はじめてモードで出す、くわしい条件の一部（選ぶものを少なくする） */
export const BEGINNER_GOAL_DETAILS = ['lang', 'self', 'family', 'os', 'newgrad'] as const
export const BEGINNER_AI_SKILLS: AiSkill[] = ['ask', 'vibe', 'api']
const beginnerAiLabel: Partial<Record<AiSkill, string>> = {
  ask: '💬 わからない所は AI に聞く',
  vibe: '✨ AI にコードを書いてもらう',
  api: '🧠 アプリに AI の機能を入れる',
}
/** はじめてモードの ② に出す、2 行だけのかんたんな追加の質問 */
export function beginnerExtraHtml(p: Profile): string {
  const on = 'bg-violet-300 font-semibold text-slate-900'
  const off = 'border border-white/15 hover:bg-white/10'
  const goal = p.details.goal ?? []
  const items = detailDims.goal.items
  return `
    <div class="space-y-3">
      <div><p class="mb-1.5 text-xs font-semibold text-slate-300">もう少しくわしく <span class="font-normal text-slate-500">（任意・複数可）</span></p>
        <div class="flex flex-wrap gap-1.5">${BEGINNER_GOAL_DETAILS.map((id) => `<button type="button" data-pf-detail="goal:${id}" title="${items[id].desc}" class="rounded-full px-3 py-1.5 text-xs transition ${goal.includes(id) ? on : off}">${items[id].icon} ${items[id].label}</button>`).join('')}</div></div>
      <div><p class="mb-1.5 text-xs font-semibold text-slate-300">AI はどう使う？ <span class="font-normal text-slate-500">（任意・複数可）</span></p>
        <div class="flex flex-wrap gap-1.5">${BEGINNER_AI_SKILLS.map((s) => `<button type="button" data-pf-aiskill="${s}" title="${aiSkillInfo[s].desc}" class="rounded-full px-3 py-1.5 text-xs transition ${p.aiSkills.includes(s) ? on : off}">${beginnerAiLabel[s]}</button>`).join('')}</div>
        <p class="mt-1.5 text-[11px] text-slate-500">選ぶと、⑨ のアプリ案がその使い方に合うものになります（合わない案は作りやすい形に変えて出します）。</p></div>
    </div>`
}

/** 選んだくわしい条件の名前（結果・まとめ用） */
export function detailLabels(p: Profile): string[] {
  return [
    ...(Object.keys(detailDims) as DimKey[]).flatMap((k) => (p.details[k] ?? []).map((x) => `${detailDims[k].items[x].icon} ${detailDims[k].items[x].label}`)),
    ...p.aiSkills.map((s) => `${aiSkillInfo[s].icon} ${aiSkillInfo[s].label}`),
  ]
}
/** 選んだ OS・ライブラリーの機能の名前 */
export function platformLabels(p: Profile): string[] {
  return p.platform.map(featById).filter((f): f is OsFeature => Boolean(f)).map((f) => `${f.icon} ${shortName(f)}`)
}
/** 選んだくわしい条件のうち、この案で活きるものと、その使い方 */
export function detailUses(i: AppIdea, p: Profile): string[] {
  return [
    ...(Object.keys(detailDims) as DimKey[]).flatMap((k) => (p.details[k] ?? []).filter((x) => detailsOf(i)[k].has(x)).map((x) => `${detailDims[k].items[x].icon} ${detailDims[k].items[x].label}：${detailDims[k].items[x].use}`)),
    ...p.aiSkills.filter((s) => aiSkillsOf(i).has(s)).map((s) => `${aiSkillInfo[s].icon} ${aiSkillInfo[s].label}：${aiSkillInfo[s].use}`),
  ]
}

function aiSkillChips(p: Profile): string {
  const group = (g: 'dev' | 'app', title: string) =>
    `<div class="w-full"><p class="mb-1 text-[11px] text-slate-500">${title}</p><div class="flex flex-wrap gap-1.5">${aiSkillOrder
      .filter((s) => aiSkillInfo[s].group === g)
      .sort((a, b) => aiSkillInfo[a].level - aiSkillInfo[b].level)
      .map((s) => {
        const on = p.aiSkills.includes(s)
        const k = aiSkillInfo[s]
        return `<button type="button" data-pf-aiskill="${s}" title="${k.desc}" class="rounded-full px-3 py-1 text-xs transition ${on ? 'bg-violet-300 font-semibold text-slate-900' : 'border border-white/15 hover:bg-white/10'}">${k.icon} ${k.label}<span class="ml-1 text-[10px] opacity-70">${levelMark[k.level]}</span></button>`
      })
      .join('')}</div></div>`
  return [
    chip('data-pf-aiskill', 'any', '指定なし', !p.aiSkills.length),
    group('dev', '🛠️ 開発に AI を使う（アプリに AI がなくてもよい）'),
    group('app', '🧠 アプリに AI を組み込む'),
  ].join('')
}

/** twoState：機能を「入れる ↔ どちらでも」の 2 段階で切り替える（はじめてモードの ⑦ 用） */
export function handleProfileClick(target: HTMLElement, p: Profile, opts: { twoState?: boolean } = {}): Profile | null {
  const btn = target.closest<HTMLButtonElement>('button')
  if (!btn) return null
  const d = btn.dataset
  if (d.pfReset !== undefined) return emptyProfile()
  if (d.pfDev) return { ...p, dev: Number(d.pfDev) as Profile['dev'] }
  if (d.pfAi) return { ...p, ai: Number(d.pfAi) as Profile['ai'] }
  if (d.pfDetail) {
    const [k, id] = d.pfDetail.split(':') as [DimKey, string]
    const cur = p.details[k] ?? []
    return { ...p, details: { ...p.details, [k]: id === 'any' ? [] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } }
  }
  if (d.pfAiskill) {
    if (d.pfAiskill === 'any') return { ...p, aiSkills: [] }
    const s = d.pfAiskill as AiSkill
    return { ...p, aiSkills: p.aiSkills.includes(s) ? p.aiSkills.filter((x) => x !== s) : [...p.aiSkills, s] }
  }
  if (d.pfOsf) {
    if (d.pfOsf === 'any') return { ...p, platform: [] }
    return { ...p, platform: p.platform.includes(d.pfOsf) ? p.platform.filter((x) => x !== d.pfOsf) : [...p.platform, d.pfOsf] }
  }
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
