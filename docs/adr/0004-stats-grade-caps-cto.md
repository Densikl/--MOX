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

## Update 2026-12-05: balance pass (DEN-12)
The DEN-10 content made CTO (1.04%) more common than Staff (0.67%). The careful run also ended at Quality 100 and Trust 100, so only Velocity and Energy decided its grade. Missing all three planted bugs still gave CTO. Lying to the CEO ("5 minutes!") helped the careful run, because its Velocity +5 went to a binding stat.

`gradeDistribution` (`src/engine/distribution.ts`) now plays every run, with 4 typical mark sets per Find step as in the prototype: a clean find, the bug plus 2 extra lines, every line, nothing. That is 6,298,560 runs. `src/content/workday.test.ts` checks the distribution and the named paths in CI.

Changes:
- **Start Energy 85** (was 70). This replaces the prototype's "go home" refill (+15), which the drafted workday no longer has.
- **Find: +8, −3 per extra marked line, never below a −15 miss** (was +8 / −2 / −6). The rule in ADR 0005 is unchanged; only the numbers are new.
- **Every leadership choice has a cost:** rm -rf sandbox, negotiate scope, follow the commander and the blameless post-mortem each cost 5 Energy. Negotiate scope also gives Trust +10 (was +5), so it stays the strongest answer to scope creep.
- **"5 minutes!" to the CEO is a trap:** Trust −15, no upside. This is not a new cap.
- **Owning a merged bug beats hiding it:** in the consequence scene, "own it" no longer costs Energy (was −10), and the quiet hotfix costs 10 Energy (was free). Before, an otherwise careful run kept CTO with the quiet hotfix, while owning the mistake dropped it to Senior on Energy. Owning is a free choice on purpose: it repairs a mistake the player already paid for.
- **Less Quality slack:** the blameless post-mortem no longer gives Quality. Splitting the task is now Velocity +5, Energy −5 (was Quality +5, Trust +5, Energy −5): clear scope makes the work faster. Migrate and audit is now Quality +5, Trust +5, Velocity −5 (was Quality +10, Energy −5).

| | Junior | Middle | Senior | Staff | CTO |
|---|---|---|---|---|---|
| DEN-10 draft | 66.86% | 26.01% | 5.42% | 0.67% | 1.04% |
| DEN-12 | 77.58% | 18.66% | 3.05% | 0.42% | 0.28% |

Named paths:

| Path | Grade |
|---|---|
| Careful run | CTO |
| Careful run, one bug missed | CTO (one miss is forgiven) |
| Careful run, two bugs missed | Senior, because Quality falls below the Staff gate |
| Careful run without a post-mortem | Staff |
| Fast-but-sloppy mixed run | Middle, held back by Quality |
| Disaster run | Junior |
| rm -rf approved | Junior (capped) |
| Merged bug, then owned it | CTO |
| Merged bug, then blamed the agent | Senior (capped; stats are Staff) |
| Merged bug, then quietly hotfixed | Senior, because Energy falls below the Staff gate |

Known gap: lying to the CEO in an otherwise careful run still gives CTO, because Trust has slack (it ends at 85 instead of 100). The trap makes lying worse in every run, but the grade does not change.

The takeover cap stays, although it rarely decides the grade: in most takeover runs, the −15 Energy already holds the grade at Senior or below. Without the cap, 2,052 takeover runs would reach Staff (Staff 0.42% → 0.46%). None would reach CTO, because CTO also needs the commander flag. The cap keeps taking over the incident a guaranteed cost, even if later content makes it cheaper.
