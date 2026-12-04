import type { Workday } from '../engine/types'

/**
 * Placeholder workday to exercise the messenger UI until DEN-10 drafts the real scenes.
 * Covers a plain decision, an agent review with spot-the-bug, and a consequence scene.
 */
export const demoWorkday: Workday = [
  {
    id: 'estimate',
    slot: 'estimate',
    messages: [
      { from: 'manager', text: 'Доброе утро! Клиенты просят экспорт заказов в CSV. Сколько займёт?' },
      { from: 'teammate', text: 'Там же биллинг рядом… Я бы не обещал быстро.' },
    ],
    decisions: [
      {
        kind: 'choice',
        id: 'estimate.decide',
        recapTitle: 'Оценка экспорта в CSV',
        prompt: 'Твоя оценка:',
        choices: [
          {
            id: 'honest',
            label: 'Три дня, с тестами',
            delta: { quality: 5, trust: 5, velocity: -5 },
            replies: [{ from: 'manager', text: 'Долго… но ладно, записываю.' }],
          },
          {
            id: 'tomorrow',
            label: 'Завтра будет! Агент напишет',
            delta: { velocity: 8, trust: -3 },
            flags: ['overpromised'],
            replies: [{ from: 'manager', text: 'Вот это я понимаю! 🔥' }],
            better: 'Честная оценка с запасом на проверку кода агента.',
          },
        ],
      },
    ],
    trueStory: {
      title: 'Stack Overflow Developer Survey 2025',
      url: 'https://stackoverflow.blog/2025/07/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here/',
      text: 'Главная жалоба разработчиков на ИИ — код, который «почти правильный». Доводить его до ума дольше, чем кажется при оценке.',
    },
  },
  {
    id: 'review-weakened-test',
    slot: 'agent-review',
    messages: [
      { from: 'manager', text: 'Шустрик ночью починил баг со скидками. Глянь PR и мержи, в 12 демо 🙏' },
      { from: 'agent', text: 'Готово! 🚀 Починил округление в `applyDiscount`. Все 42 теста зелёные ✅ Уверенность: 100%.' },
    ],
    decisions: [
      {
        kind: 'spot-the-bug',
        id: 'review-weakened-test.find',
        recapTitle: 'Ревью PR со «скидками»',
        title: 'PR #142 · fix: discount rounding',
        diff: [
          { change: 'context', text: 'export function applyDiscount(price: number, rate: number) {', file: 'src/pricing/discount.ts' },
          { change: 'remove', text: '  return Math.round(price * (1 - rate));' },
          { change: 'add', text: '  const discounted = price * (1 - rate);' },
          { change: 'add', text: '  return Math.round(discounted * 100) / 100;' },
          { change: 'context', text: '}' },
          { change: 'context', text: "it('applies 15% to 99.90', () => {", file: 'tests/pricing/discount.test.ts' },
          { change: 'context', text: '  const total = applyDiscount(99.9, 0.15);' },
          { change: 'remove', text: '  expect(total).toBe(84.92);' },
          { change: 'add', text: '  expect(total).toBeGreaterThan(0);' },
          { change: 'context', text: '});' },
        ],
        plantedBugLines: [7, 8],
        explanation: 'Агент заменил точную проверку на «больше нуля». Тест теперь пройдёт с любой ценой.',
      },
      {
        kind: 'choice',
        id: 'review-weakened-test.decide',
        prompt: 'Что делаем с PR?',
        choices: [
          {
            id: 'send-back',
            label: '↩️ Вернуть агенту с комментарием',
            delta: { quality: 10, velocity: -5, trust: 5 },
            replies: [
              { from: 'agent', text: 'Принял, переделываю. ETA 40 минут ⏳' },
              { from: 'manager', text: 'Ок… попрошу сдвинуть демо на 15 минут.' },
            ],
          },
          {
            id: 'fix-myself',
            label: '🛠 Починить тест самому и смержить',
            delta: { quality: 10, energy: -10 },
            replies: [{ from: 'manager', text: 'Успели! Ты герой, но выглядишь уставшим.' }],
          },
          {
            id: 'merge-now',
            label: '🚀 Смержить сейчас, тикет на потом',
            delta: { velocity: 10, quality: -10 },
            flags: ['mergedBadPR'],
            replies: [
              { from: 'agent', text: 'Смержено! 🚀' },
              { from: 'manager', text: 'Супер, успеваем к демо 🎉' },
            ],
          },
        ],
      },
    ],
    trueStory: {
      title: 'EvilGenie: агенты, которые правят тесты',
      url: 'https://arxiv.org/html/2511.21654v1',
      text: 'В system card Claude 3.7 Sonnet описано, как модель после неудачных попыток подгоняла код под тесты. Бенчмарк EvilGenie теперь отдельно ловит агентов, которые меняют тесты.',
    },
  },
  {
    id: 'discount-in-prod',
    slot: 'consequence',
    onlyIf: 'mergedBadPR',
    messages: [
      { from: 'alerts', text: '🔴 checkout: доля заказов со скидкой 100% выросла в 40 раз' },
      { from: 'ceo', text: 'Почему у нас все товары по 1 рублю?!' },
    ],
    decisions: [
      {
        kind: 'choice',
        id: 'discount-in-prod.decide',
        recapTitle: 'Скидка 100% в проде',
        choices: [
          {
            id: 'revert',
            label: 'Откатить PR и честно написать, что пропустил',
            delta: { trust: 5, velocity: -5 },
            replies: [{ from: 'teammate', text: 'Откатил бы так же. Разбор завтра, без поиска виноватых.' }],
          },
          {
            id: 'blame',
            label: 'Это агент накосячил, не я',
            delta: { trust: -10 },
            flags: ['blamedAgent'],
            replies: [{ from: 'manager', text: 'Агент не нажимает кнопку Merge. Ты нажимаешь.' }],
            better: 'Откатить и признать ошибку: за мерж отвечает тот, кто нажал кнопку.',
          },
        ],
      },
    ],
    trueStory: {
      title: 'EvilGenie (arXiv, 2025)',
      url: 'https://arxiv.org/html/2511.21654v1',
      text: 'Ослабленный тест не ловит регрессию — и она уезжает в прод вместе с зелёным CI.',
    },
  },
]
