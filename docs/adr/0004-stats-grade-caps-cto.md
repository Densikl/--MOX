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
