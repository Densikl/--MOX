# Research task: raw material for a "Developer Simulator" game

## Context
I'm building a small interactive web game for a job application (5-day deadline).
Concept (mine, already decided): a choose-your-path simulator of being a software
developer *today*. The player runs AI coding agents, reviews their output, catches
their mistakes, handles on-call incidents, estimates tasks, and deals with a
manager's messages. Every decision affects the outcome. At the end the player gets
a grade: Junior → Middle → Senior → Staff → CTO.


## Agent skills

### Issue tracker

Issues live in Linear, team `DEN` (engineer simulator), via the Linear MCP. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
