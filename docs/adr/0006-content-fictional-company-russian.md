# 6. Content: fictional company, true-story cards, Russian, AI-drafted

Date: 2026-12-03 · Status: Accepted

## Decision
- Scenes take place at a fictional company. Each is based on a real incident or AI-agent failure from `research/initial-research.md`.
- At the end of each scene, a **true-story card** ("based on a true story") links the real post-mortem or report. One card per scene, not per decision (amended 2026-12-04): in an agent review a card after the Find step would give away the planted bug, which ADR 0005 reveals only at the end of the scene.
- **Tone**: grounded, real situations with funny voices (agent, manager, Slack-style chatter).
- **Language**: the game is in Russian. Code, commits, README and ADRs are in English. The worklog is in Russian.
- **Authorship**: the AI drafts all scenes from the research in the agreed tone; the author verifies facts and rewrites jokes and voices. This is a deliberate time trade-off and is reported in the worklog.
- Content freezes at midday on day 4.

## Update 2026-12-04: names and scene drafts (DEN-10)
- **Company:** «Купикот», an online pet-supplies shop. The player is on its checkout team (channel `# team-checkout`).
- **Messenger:** «Пипуп» (renamed from «Пинг», DEN-23, 2026-12-05). **Cast:** Ольга (manager), Шустрик (the agent), Миша (senior teammate, incident commander at night), Алерты (alerts bot), Гендир (CEO).
- **Workday** (`src/content/workday.ts`): estimate → 3 agent reviews (weakened test, hallucinated package, `rm -rf ~/`) → quick fix in prod during a code freeze → integer-overflow incident → scope creep → consequence scene (only after merging the weakened test) → config-file outage at 03:12 → post-mortem.
- Only merging the weakened test sets `mergedBadPR`, because the consequence scene is about that PR. Merging the hallucinated package is punished in the moment: the teammate catches the postinstall script.
- `src/content/validateWorkday.ts` checks the content; `src/content/workday.test.ts` also checks that a careful run reaches CTO and that approving `rm -rf ~/` caps it at Junior.
