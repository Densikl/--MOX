# 7. Testing scope and AI_WORKLOG.md

Date: 2026-12-03 · Status: Accepted

## Testing
- Unit tests written test-first: stat reducer, grade calculation, caps, CTO secret, conditional-scene selection.
- A content-validation test: every scene has valid choices, deltas in range, source links present, no dangling scene IDs.
- Playwright: two paths (a perfect run → CTO, a strong run that approves `rm -rf` → Junior cap) at mobile and desktop viewports.
- No component tests. Plus code review and manual desktop + mobile checks.

## Worklog
- Final file: `AI_WORKLOG.md` at the repo root, in Russian, structured **by stage** (not by day). Section headings mirror the assignment's list.
- Assembled at the end from the daily raw notes in `Notes.md`.
- Contents: what was done and time spent; decisions and why (linking ADRs); where the agent was wrong and how it was caught; workflow used (skills, Linear, subagents); 5–10 verbatim key prompts; explicit you-vs-AI split per stage; verification of code and UI/user flows; total time; cuts paired with "what I'd improve next".
