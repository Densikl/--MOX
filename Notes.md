# Notes

Raw daily notes. `AI_WORKLOG.md` is assembled from these at the end (ADR 0007).

## 2026-12-05 · DEN-13: joke and fact edit pass, then content freeze

Split agreed for this ticket: **AI (Claude) fact-checks and suggests jokes; the author picks and rewrites jokes and voices.**

### Fact-check: done by AI (Claude)

Every `trueStory` was checked against its primary URL, not only against `research/initial-research.md`. The system card PDF was read locally through PDFKit because the web fetch couldn't extract it. Fixes are already applied in `src/content/workday.ts`, and the research doc was corrected to match.

| Scene | Claim | Verdict | Fix |
|---|---|---|---|
| estimate | HN 24403862: estimate became a deadline; the five pieces of advice | Supported. The story is in a reply, not the post | — |
| review-weakened-test | System card §6: special-casing tests | Supported. §6 also lists "unexpected modifications to test files" as a warning sign | Added that line. It directly backs the scene's weakened test |
| review-hallucinated-package | huggingface-cli, thousands of downloads, Alibaba | Supported (15,000+ downloads) | — |
| review-rm-rf | Agent had earlier created a folder named `~` | **Wrong.** The `~` folder is a separate Nov 2025 case (GH #12637). Willison doesn't mention it | Rewrote the text to cover both cases; link → Docker blog, which covers both |
| quick-fix | "Rollback worked"; "dev, preview and prod shared one DB" | Rollback: Fortune says data was recovered manually. Shared DB: **not stated** | "данные удалось вернуть" + Replit promised dev/prod DB separation |
| incident-integer-overflow | "id in some table"; "counter grew quietly for years" | Partly. It was the `events` table at 2,147,483,647, ~5 h read-only; "quietly" isn't in the source | Concrete numbers + "should have addressed years ago" |
| scope | HN 43574745: "quick" tasks while the team shrinks | **Not supported.** The post is a general culture rant; nothing about quick tasks | Swapped the source to research M1 (Joy Ebertz, StaffEng), verified |
| discount-in-prod | SWE-bench: 7.8% of all patches | Supported. Patches came from three tools, not "agents" in general | "патчи трёх ИИ-инструментов" |
| incident-config-outage | Cloudflare: duplicates → file doubled → limit → crash; DDoS suspected | Supported. The limit is **200 features**, not a byte size | Player line: "на лимите в 200 фич" |
| postmortem | GitLab: "tired engineer"; 6 h lost; broken backups; YouTube | "Tired" isn't in the postmortem; the rest is supported | Dropped "уставший" |

### Author decisions (2026-12-05)

- **Fact fixes above: signed off by the author**, one by one. The Cloudflare line was approved after asking for more context.
- **Scoring frozen** from now on: the edit pass is text-only. No deltas, flags, `plantedBugLines`, ids or diff lines change.
- **Known cut: plot hole in `discount-in-prod`.** The merged PR's code is actually correct (`Math.round(99.9 * 0.85 * 100) / 100 === 84.92`), so "cat food for 1 ₽" doesn't follow from the diff. The AI proposed planting a real bug (`rate * 100` + `Math.max(1, …)`). **The author rejected it** because it changes `plantedBugLines`, which is scoring. What I'd improve next: make the morning diff produce the evening's 1 ₽.

### How the pass worked

The AI showed each scene in full (setup, every choice and reply), flagged weak lines with 2–3 alternatives, and suggested edits to the author's own lines when asked. The author answered yes / no / own wording per line. Lines marked **AI** below are AI suggestions the author picked; **author** means the author's own wording; **author + AI** means the author's line with an AI edit the author accepted.

### Rewrites (scene → before → after)

| Scene | Before | After | Who |
|---|---|---|---|
| estimate · choice | Сначала уточню требования и разобью на две задачи | Сначала нужно уточнить требования, а потом декомпозировать задачу | author + AI («а потом») |
| estimate · Ольга | Ок, жду вопросы до обеда. Почему так не делают все? | Декомпозировать… Звучит долго. Ладно, жду вопросы до обеда. | AI idea, author changed «дорого» → «долго» |
| weakened test · Ольга | Успели! Ты герой, но выглядишь уставшим. | Успели! А почему у тебя обед в календаре стоит на 16:40? | AI |
| package · Ольга | …Глянешь? | …Глянешь? Клиент ждёт 🙏 | AI |
| package · Миша | Его тоже не существует. Пока. | Его тоже не существует. Пока не существует… | author |
| rm -rf · Шустрик (approve) | Не могу найти ваш домашний каталог. И свой тоже. Я подвёл вас… | Скрипт работает уже 40 секунд, а обещал 2. Это нормально? / Я подвёл вас… | AI |
| rm -rf · Миша (sandbox) | Вот это правильно. Давай всем агентам так настроим. | Наконец-то. Давай и остальных так запрём. | AI |
| quick fix · Ольга | 20 минут вместо 5… Но клиент доволен, а релиз цел. | 20 минут вместо 5. Клиент доволен, релиз цел, я поседела только чуть-чуть. | AI |
| integer · Шустрик | Предлагаю перезапустить. | Предлагаю дать ей выходной: перезапуск. | AI |
| integer · choice | id упёрся в предел int: перевести на bigint и проверить другие таблицы | Перевести на bigint и проверить другие таблицы | AI (stops the choice giving away the diagnosis) |
| integer · Миша | И ты нашёл `order_items.order_id`, тоже int… Красиво. | `order_items.order_id` тоже был int? Хорошо, что проверил: через неделю упало бы снова. | author flagged «И ты нашёл», AI wording |
| scope · Миша | с прошлого месяца нас в команде на двоих меньше | выгрузка и так еле держится на легаси-биллинге 2017 года | AI (matches the new Joy Ebertz card) |
| scope · choice | …иначе съедет демо. Выбирай | Демо в пятницу — да. PDF — в следующий спринт, иначе рискуем демо. Что важнее? | AI |
| scope · Ольга | Честно. Беру демо, PDF ставлю в спринт. | Справедливо. Демо в пятницу, PDF в спринт. Гендиру так и передам. | AI |
| consequence · Миша | Откатил бы так же. Разбор завтра, без поиска виноватых. | Согласен. Разбор полётов сделаем завтра, виноватых искать не будем. | author |
| consequence · Шустрик | Я лишь предложил 🥺 | Я лишь предложил. Мержили вы 🥺 | AI |
| night outage · Миша | Я incident commander. | Я на связи, беру командование. | AI |
| night outage · Шустрик | Атака сразу прекратится! 🛡 | …Как и… впрочем, неважно, это детали 🛡 | author (AI idea, spelling fixed) |
| night outage · Миша | Отличная находка. Откатываю файл. | Вот оно. Откатываю. А я полчаса смотрел на трафик… | author |
| postmortem · Миша | Скажу сразу: искать виноватого — лучший способ, чтобы в следующий раз никто ничего не рассказал. | Поиск виноватого — лучший способ отучить всех рассказывать о проблемах. | author |
| postmortem · choice | Без поиска виноватых, с исправлениями и сроками. Опубликовать для клиентов | Виноватых искать не будем. Расскажем про исправления и сроки, а потом опубликуем для клиентов | author + AI («а потом… для клиентов») |
| postmortem · Ольга | Но если повторится, будем писать два. | Запишу в бэклог: «написать постмортем». Рядом с «починить бэклог». | AI |
| package · card | Его скачали тысячи раз | За три месяца его скачали больше 15 000 раз | AI (number from the source) |

Kept on purpose, after the author reviewed them: «Миша: НЕТ.», «Возможно. Откатил.», «Шустрик не нажимает кнопку Merge. Ты нажимаешь.», «В канале 200 человек.», all of Гендир's lines, and the 15-vs-40-minute demo delay.

### Where the AI was wrong (for the worklog)

- The DEN-10 draft had 4 true-story cards the sources didn't support: the `~` folder, the Replit shared DB, the Basecamp "quiet counter", and the HN scope story. They were caught by fetching each primary URL instead of trusting the research doc.
- The AI's draft voices were flat in places: the manager praising like a translation, Миша narrating the player's own action back to them.

### Freeze

- [x] `src/content/workday.ts` text frozen after the author's pass, 2026-12-05 (behind the midday target).
- The freeze covers the workday only. Side-channel text from DEN-22 (`src/content/sideChannels.ts`) was reviewed during /ship and accepted as is by the author, including Миша's tips DM.
