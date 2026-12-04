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
- **Spot-the-bug Find** (rule in ADR 0005): finding the planted bug +8 Quality, each extra marked line −2, never below the miss penalty of −6.
- **Caps**: approving `rm -rf ~/` → Junior; blaming the agent for a PR you merged → Senior; taking over the incident from the incident commander → Senior. A cap never raises a grade; when several apply, the lowest wins.
- **CTO**: an uncapped Staff grade plus both leadership flags: trusted the incident commander and wrote a blameless post-mortem. Any cap rules CTO out.

### Changed during DEN-8
- **No Staff requirement.** The prototype first made trusting the incident commander a requirement for Staff (else Senior). Playing every run showed Staff (0.39%) rarer than the secret CTO ending (0.84%). Instead, taking over the incident is a cap at Senior and trusting the commander is a CTO flag. Staff is now 0.91%, CTO unchanged. Muting the pager has no cap; its −20 Trust is the cost.
- **No burnout cap.** Energy at 0 never lowered a grade in any run: the weakest-stat gate already gives Junior. The cap and the `burnedOut` flag were removed. This replaces "Energy at 0 = burned out, also a cap" above.
