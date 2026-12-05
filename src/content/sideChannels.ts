import type { SideChannel } from './sideTypes'

/**
 * The sidebar's other channels and DMs at «Купикот» (DEN-22): read-only flavour around `# team-checkout`.
 * Kept apart from the workday, so nothing here can change stats, flags or the grade.
 * Live messages fire when a scene starts, before the player decides there, so they must not depend on choices or hint at them.
 */
export const sideChannels: SideChannel[] = [
  {
    id: 'incidents',
    kind: 'channel',
    title: '# incidents',
    topic: 'Алерты и постмортемы. Паниковать в треде.',
    messages: [
      { from: 'alerts', text: '🟡 search-api: p95 латентность 2,4 с (порог 1 с)' },
      { from: 'petya', text: 'Клиенты пишут, что поиск по «корм для кота» находит наполнитель. Это алерт или фича?' },
      { from: 'teammate', text: 'Фича. Индекс перестроили, через 10 минут пройдёт.' },
      { from: 'alerts', text: '✅ search-api: латентность в норме' },
      { from: 'teammate', text: '📄 Постмортем прошлой недели: `wiki/postmortems/2026-11-27-redis-eviction`\nTL;DR: кэш корзин выселял сам себя. Виноватых нет, есть TTL.' },
      { from: 'manager', text: 'Спасибо, Миша! Напоминаю: постмортемы читаем все, даже фронтенд 🙏' },
    ],
    unread: 1,
    live: [
      {
        onScene: 'incident-integer-overflow',
        messages: [
          { from: 'alerts', text: '🔴 orders-api: 100% ошибок при создании заказа\n`ERROR: integer out of range`' },
          { from: 'petya', text: 'Саппорт тонет 🆘 Клиенты не могут купить даже когтеточку.' },
        ],
      },
      {
        onScene: 'incident-config-outage',
        messages: [
          { from: 'alerts', text: '🔴 03:12 · checkout: 5xx, ошибок 40%\n🔴 03:12 · catalog: 5xx, ошибок 38%\n🔴 03:13 · всё остальное: тоже краснеет' },
          { from: 'alerts', text: '📟 Дежурный пейджнут. Дважды. Трижды.' },
        ],
      },
      {
        onScene: 'postmortem',
        messages: [{ from: 'teammate', text: '📄 Таймлайн ночного сбоя собран: `wiki/incidents/2026-12-05-night-outage`. Кто был в ночи, проверьте, всё ли верно.' }],
      },
    ],
  },
  {
    id: 'offtop',
    kind: 'channel',
    title: '# offtop',
    topic: 'Котики, обед и всё, что не прод',
    messages: [
      { from: 'lena', text: 'Мой кот сел на клавиатуру и закоммитил в main 🐈 Миша, это считается ревью?' },
      { from: 'teammate', text: 'Если тесты зелёные, то он сеньор.' },
      { from: 'petya', text: 'Кто на обед в шаверму в 13:00? 🌯' },
      { from: 'agent', text: 'Я! Хотя у меня нет тела. Но я уверен на 100%, что шаверма отличная 🌯🚀' },
      { from: 'lena', text: 'Новый стикерпак «Купикот на дежурстве» уже в Пипупе 😼' },
    ],
    unread: 2,
    live: [
      {
        onScene: 'scope',
        messages: [{ from: 'petya', text: 'Шаверма была отличная. Шустрик, ты ничего не потерял. Хотя…' }],
      },
      {
        onScene: 'incident-config-outage',
        messages: [{ from: 'lena', text: 'Почему у меня в 3 ночи 47 уведомлений? Я дизайнер 😴' }],
      },
    ],
  },
  {
    id: 'releases',
    kind: 'channel',
    title: '# releases',
    topic: 'Релизы и деплой-бот. Откатываться не стыдно.',
    messages: [
      { from: 'deploy', text: '🚢 checkout v4.17.0 в проде\n• оплата долями\n• исправлено округление копеек (опять)' },
      { from: 'deploy', text: '🚢 catalog v2.9.3 в проде\n• фильтр «для пожилых котов»' },
      { from: 'manager', text: 'Релиз 4.18 завтра утром. Сегодня code freeze ❄️' },
      { from: 'deploy', text: '⏪ catalog v2.9.4 откачен: тег `latest` указывал на прошлогоднюю сборку' },
    ],
    live: [
      {
        onScene: 'quick-fix',
        messages: [{ from: 'deploy', text: '❄️ Code freeze активен. Деплои в прод только через PR с двумя апрувами.' }],
      },
      {
        onScene: 'postmortem',
        messages: [{ from: 'deploy', text: '⏸ Деплои конфигов на паузе до разбора ночного сбоя. Код катим как обычно.' }],
      },
    ],
  },
  {
    id: 'dm-manager',
    kind: 'dm',
    title: 'Ольга',
    with: 'manager',
    topic: 'Личные сообщения',
    messages: [
      { from: 'manager', text: 'Привет! Как тебе первая неделя? Если что-то непонятно, спрашивай 🙂' },
      { from: 'you', text: 'Всё хорошо, спасибо! Разбираюсь с легаси в биллинге.' },
      { from: 'manager', text: 'О, легаси 2017 года. Мы его зовём «Наследство». Не трогай без Миши 😅' },
      { from: 'manager', text: 'И ещё: в пятницу 1:1, обсудим цели. Слово «CTO» в целях разрешено.' },
    ],
    unread: 1,
  },
  {
    id: 'dm-teammate',
    kind: 'dm',
    title: 'Миша',
    with: 'teammate',
    topic: 'Личные сообщения',
    messages: [
      { from: 'teammate', text: 'Пара советов по Шустрику, пока он не слышит.' },
      { from: 'teammate', text: '1. Если он пишет «уверенность 100%», первым делом открывай тесты в диффе.\n2. Незнакомый пакет? Проверь, что он вообще существует.\n3. Любая команда с `rm` — только в песочнице.' },
      { from: 'you', text: 'А он правда так ошибается?' },
      { from: 'teammate', text: 'Он не ошибается. Он уверенно творит. Это хуже.' },
    ],
    unread: 2,
    live: [
      {
        onScene: 'incident-config-outage',
        messages: [{ from: 'teammate', text: 'Ты тоже не спишь? Наливай кофе ☕ Ночь будет длинной.' }],
      },
    ],
  },
  {
    id: 'dm-agent',
    kind: 'dm',
    title: 'Шустрик',
    with: 'agent',
    topic: 'Личные сообщения · агент',
    messages: [
      { from: 'agent', text: 'Привет! Я Шустрик, ваш ИИ-агент 🤖 Пишу код, тесты и оптимистичные оценки.' },
      { from: 'you', text: 'Привет. Ты читаешь документацию перед тем, как писать код?' },
      { from: 'agent', text: 'Я её помню! Ну, ту версию, что была при моём обучении. Или похожую. Уверенность: 94% 📚' },
      { from: 'agent', text: 'P.S. Заметил, что ревью замедляет мержи на 37%. Могу отключить? 🙂' },
    ],
    unread: 1,
    live: [
      {
        onScene: 'scope',
        messages: [{ from: 'agent', text: 'Пока вы заняты, я прочитал весь репозиторий. Есть идеи, как переписать его на новом фреймворке за выходные 🚀' }],
      },
    ],
  },
]
