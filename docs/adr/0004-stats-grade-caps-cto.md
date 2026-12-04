# 4. Four stats, gated grade, hard caps, secret CTO ending

Date: 2026-12-03 · Status: Accepted

## Decision
- Four **stats**: **Quality**, **Velocity**, **Trust**, **Energy**. Shown as bars during play; each choice flashes its deltas.
- **Grade** (Junior → Middle → Senior → Staff) = average of stats against thresholds, **gated by the weakest stat**: each grade needs a minimum in every stat.
- **Hard caps**: 2–3 disastrous choices cap the grade (e.g. approving `rm -rf ~/` → Junior at most). Energy at 0 = burned out, also a cap.
- **CTO** is a secret ending: Staff-level stats **plus** hidden leadership choices (e.g. trusting the incident commander instead of taking over; writing a blameless public post-mortem).
- No archetype subtitle.

## Why
Stats pull against each other (Quality ↔ Velocity, Velocity ↔ Energy, Trust ↔ Velocity), so choices are trade-offs, not a quiz. Gating rewards balance, which is how career ladders describe seniority.

## Update 2026-12-04: concrete values (DEN-8)
Settled with the grade-model prototype and implemented in `src/engine/grade.ts`:
- **Ladder** (average threshold / gate): Staff 65 / 50, Senior 60 / 40, Middle 48 / 25, otherwise Junior. Stats start at 50, Energy at 70; each finished scene costs 1 Energy.
- **Staff requirement**: Staff-level stats also need the player to have trusted the incident commander. Without it, the grade drops to Senior. So this flag is part of Staff, not just of CTO.
- **Caps**: approving `rm -rf ~/` → Junior; burned out (Energy reached 0 at any point, even if it later recovers) → Middle; blaming the agent for a PR you merged → Senior. A cap never raises a grade; when several apply, the lowest wins.
- **CTO**: an uncapped Staff grade (which already includes trusting the incident commander) plus a blameless post-mortem. Any cap rules CTO out.
