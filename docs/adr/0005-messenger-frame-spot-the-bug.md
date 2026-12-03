# 5. Fake messenger UI with spot-the-bug reviews

Date: 2026-12-03 · Status: Accepted

## Decision
- The whole game is a fake work messenger with its own made-up name (no imitation of a real product's branding). Characters are senders; choices are reply buttons; stats sit in a slim top bar.
- Every **agent review** scene uses **spot-the-bug**: the diff appears as an expandable code message (about 8–15 lines), the player taps the suspicious line(s), then chooses an action (merge / request changes / reject). Other scenes are plain choices.
- **Cast**: Manager, one named over-confident AI agent, a senior teammate (later the incident commander), an alerts bot, a CEO cameo during the outage.
- **End screen**: grade + verdict, final stats and the reason for the grade, a recap of 3–4 key decisions with sources, a CTO hint, replay, and a "how this was made" link to the repo and worklog. No share feature.

## Why
Chat is the most natural mobile pattern and suits the "funny voices" tone. Tapping the planted line is the memorable moment.
