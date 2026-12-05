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

### Author decisions still open

0. **Sign off the fact fixes above.** ADR 0006 says the author verifies facts, so these AI fixes still need your check. [ ] confirmed by author

1. **Plot hole in `discount-in-prod`.** The merged PR's code is actually correct: `Math.round(99.9 * 0.85 * 100) / 100 === 84.92`. So weakening the test hides nothing, and "cat food for 1 rouble" doesn't follow from the diff. A player who reads code will notice. Proposed diff that makes the evening consequence true:
   ```
   -  return Math.round(price * (1 - rate));
   +  const discounted = price * (1 - rate * 100); // rate в процентах
   +  return Math.max(1, Math.round(discounted * 100) / 100);
   ```
   With `rate = 0.15` this always gives 1 ₽, the 84.92 test fails, and Шустрик weakens it to `> 0`. That needs `plantedBugLines` to include the `rate * 100` line and a new `explanation`, so it changes the puzzle. That's your call.
2. **scope: the teammate line «с прошлого месяца нас в команде на двоих меньше»** was there to match the old HN source. It still works as colour but no longer points at the true story. Possible replacements (AI suggestions):
   - «Напомню: выгрузка и так еле держится на легаси-биллинге 2017 года.» (ties back to the estimate scene)
   - «PDF — это ещё один сервис, который будет падать по ночам. Мой.»

### Joke suggestions: AI (Claude), for the author to pick or rewrite

Only lines that read as flat or stilted are listed. The rest were left alone on purpose.

- estimate / split → manager «Ок, жду вопросы до обеда. Почему так не делают все?» (sounds translated)
  - «Ок, жду вопросы до обеда. Неожиданно взросло.»
  - «Вопросы? Ко мне? Ладно, до обеда.»
- review-weakened-test / fix-myself → manager «Успели! Ты герой, но выглядишь уставшим.»
  - «Успели! А почему у тебя обед в календаре стоит на 16:40?»
  - «Успели! Шустрик, кстати, уже записал это себе в достижения.»
- review-weakened-test / send-back → manager «Ок… попрошу сдвинуть демо на 15 минут.»
  - «Ок… Пойду рассказывать клиенту анекдоты 15 минут.»
- quick-fix / pr → manager «20 минут вместо 5… Но клиент доволен, а релиз цел.»
  - «20 минут вместо 5. Клиент доволен, релиз цел, я поседела только чуть-чуть.»
  - «Это были самые длинные 5 минут в моей жизни. Но спасибо.»
- incident-integer-overflow / agent «Похоже, база устала. Предлагаю перезапустить. Уверенность: 97%» — good as is; optional sharper take:
  - «Похоже, база устала. Предлагаю дать ей выходной: перезапуск. Уверенность: 97% 🔄»
- postmortem / skip → manager «Ок. Но если повторится, будем писать два.»
  - «Ок. Запишу в бэклог: „написать постмортем“. Рядом с „починить бэклог“.»

### Author rewrites (fill in)

_Author: list the main joke and voice rewrites here (scene → before → after) for the you-vs-AI split._

### Freeze

- [ ] **Pending:** freeze `src/content/workday.ts` after the author's pass (deadline: midday, 2026-12-05).
