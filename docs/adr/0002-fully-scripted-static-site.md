# 2. Fully scripted, static site, no backend

Date: 2026-12-03 · Status: Accepted

## Decision
All agent output, characters' messages and planted bugs are hand-authored data. There is no live LLM call, no backend and no API key in the game.

## Why
Planted bugs must be exact, the one screener playthrough must be deterministic, and there is nothing to secure or pay for.

## Rejected
- A live LLM generating content: bugs can't be planted reliably.
- One live LLM moment behind a serverless function: nice signal, but not worth the extra moving part.

Also decided: no save/resume, no analytics, no sound, no settings screen.
