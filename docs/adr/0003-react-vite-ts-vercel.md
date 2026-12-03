# 3. React + Vite + TypeScript on Vercel

Date: 2026-12-03 · Status: Accepted

## Decision
- React + Vite + TypeScript. Scenes are typed TS data.
- Game state lives in one `useReducer`. No state library.
- Deployed as a static site to Vercel, **early** (day 3), with preview URLs per PR.
- Mobile-first. Light theme only, unless dark comes free. Basic accessibility from the start: real buttons, keyboard-playable, readable contrast, diff lines reachable by keyboard.

## Rejected
Plain TS (hand-rolled UI state), and Ink/Twine (hard to build custom mechanics like spot-the-bug, weaker signal for the reviewer).
