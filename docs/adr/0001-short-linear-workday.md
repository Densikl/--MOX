# 1. One short run: a linear workday

Date: 2026-12-03 · Status: Accepted

## Context
The player is a screener with about 5 minutes. A tech reviewer reads the repo and worklog afterwards. The submission goes in at the end of day 4 (2026-12-05).

## Decision
- One **run** lasts about 5 minutes and has about 10 **decisions**.
- The run is one **workday** made of **slots** in a fixed order: estimate → 3 agent reviews → manager/scope → incidents → a conditional **consequence scene** → post-mortem.
- Choices change **stats**, not the scene order. The exception is 1–2 conditional scenes that make consequences visible (e.g. a bad PR you merged breaks prod in the evening).
- No branching tree, no inbox/hub.
- **Normal mode** (a longer superset run) is cut. It goes under "what I'd improve next".

## Consequences
- Content stays writable in about 1 day. If day 3 slips, cut slot 8 (consequence scene) first, then the CTO secret ending.

## Update 2026-12-04: slot order (DEN-10)
The drafted workday has these slots: estimate → 3 agent reviews → quick fix (in prod, during a code freeze) → integer-overflow incident → scope creep → consequence scene → config-file outage at night → post-mortem. Scope creep now comes after the first incident, and the quick-fix slot replaces the unused "evening" slot type. A careful run has 13 decisions: each agent review has two steps (Find and Decide), and the night outage adds a CEO reply. A run that merges the weakened test also plays the consequence scene: 14 decisions. That is above the "about 10" planned; DEN-12 checks whether the run still fits in about 5 minutes.

## Update 2026-12-05: run length (DEN-12)
A careful run has about 1,030 words and 30 diff lines to read. At about 180 words a minute, that is 6–7 minutes, above the 5 minutes planned. No scene was cut in DEN-12, which only changed numbers. Whether to cut, and what, is still open: it should be decided after a real playtest.
