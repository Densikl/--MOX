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
