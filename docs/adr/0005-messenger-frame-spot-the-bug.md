# 5. Fake messenger UI with spot-the-bug reviews

Date: 2026-12-03 · Status: Accepted

## Decision
- The whole game is a fake work messenger with its own made-up name (no imitation of a real product's branding). Characters are senders; choices are reply buttons; stats sit in a slim top bar. On desktop (64rem and wider) the frame adds a decorative channel list, stats move to a side panel and the review opens as a centred modal (DEN-19).
- Every **agent review** scene uses **spot-the-bug**, in two separate steps (other scenes are plain choices):
  1. **Find.** The diff (about 8–15 lines) shows as a collapsed preview in the agent's message; tapping it opens a bottom sheet. A one-time coach mark on the first changed line shows that lines are tappable. The player marks the line(s) of the **planted bug**, or answers "no problem". This step affects Quality only.
  2. **Decide.** Back in the chat, the player chooses what to do with the PR. Each choice is a stat trade-off and shows ▲/▼ per stat on the button; none of them is the right answer.
- Each scene has one planted bug. It can span several lines; marking any one of them counts as found. Each extra marked line costs 2 Quality, down to the miss penalty, so marking everything is never better than missing. If the player marks half the diff or more, the agent comments on it.
- The bug and the step-1 result are revealed only at the end of the scene, so the player decides on their own judgement.
- **Cast**: Manager, one named over-confident AI agent, a senior teammate (later the incident commander), an alerts bot, a CEO cameo during the outage.
- **End screen**: grade + verdict, final stats and the reason for the grade, a recap of 3–4 key decisions with sources, a CTO hint, replay, and a "how this was made" link to the repo and worklog. No share feature.

## Why
Chat is the most natural mobile pattern and suits the "funny voices" tone. Tapping the planted line is the memorable moment.

The review layout and the two-step flow were chosen with a throwaway phone prototype (DEN-6; branch `prototype/den-6-messenger-spot-the-bug`). In it, marking lines and choosing merge/request changes/reject with one button was confusing, and marking every line was nearly the best move.

## Update 2026-12-05 (DEN-12)
An extra marked line now costs 3 Quality and a miss costs 15 (values in ADR 0004). Marking everything still scores no better than a miss. Two missed bugs now cost a careful player the Staff grade.

## Update 2026-12-05 (DEN-22)
- The desktop channel list is no longer decorative. Every channel and DM opens its own read-only **side channel**: `# incidents`, `# offtop`, `# releases`, and DMs with the manager, the teammate and the agent.
- The run continues only in `# team-checkout`. Side channels show a read-only bar with a link back instead of reply buttons. Phones keep the single-channel layout.
- Side content is static data in `src/content/sideChannels.ts`, apart from the workday, so it never changes stats, flags or the grade. **Live messages** appear when the run reaches a scene, before the player decides there. So they never depend on a choice or hint at its answer. `src/content/validateSideChannels.ts` checks the content.
