// Plays every possible run of a workday and counts the grades: the balance check for DEN-12.
import { gradeRun } from './grade'
import { currentDecision, initialState, runReducer } from './reducer'
import { GRADES } from './types'
import type { Grade, RunAction, RunState, Workday } from './types'

export interface GradeDistribution {
  total: number
  counts: Record<Grade, number>
}

/**
 * The actions a player can take at the current decision. A Find step has too many mark sets to try
 * them all, so it offers 4 typical ones, as the grade-model prototype did: a clean find, the bug
 * plus 2 harmless lines, every line, and nothing ("no problem").
 */
function actionsAt(state: RunState): RunAction[] {
  const decision = currentDecision(state)
  if (!decision) return []
  if (decision.kind === 'choice') return decision.choices.map((c) => ({ type: 'choose', choiceId: c.id }))

  const bug = decision.plantedBugLines[0]
  const allLines = decision.diff.map((_, i) => i)
  const harmless = allLines.filter((i) => !decision.plantedBugLines.includes(i))
  return [[bug], [bug, ...harmless.slice(0, 2)], allLines, []].map((lines) => ({ type: 'mark', lines }))
}

/** Grade counts indexed like GRADES. */
type Counts = number[]

/**
 * Runs that reach the same scene, decision, stats and flags have the same futures, so their
 * counts are computed once. That turns millions of runs into thousands of states.
 */
const stateKey = (s: RunState) =>
  `${s.sceneIndex}|${s.decisionIndex}|${s.stats.quality},${s.stats.velocity},${s.stats.trust},${s.stats.energy}|${Object.keys(s.flags).sort().join(',')}`

export function gradeDistribution(workday: Workday): GradeDistribution {
  const memo = new Map<string, Counts>()

  const walk = (state: RunState): Counts => {
    const key = stateKey(state)
    const known = memo.get(key)
    if (known) return known

    const counts: Counts = GRADES.map(() => 0)
    const actions = actionsAt(state)
    if (actions.length === 0) {
      counts[GRADES.indexOf(gradeRun(state.stats, state.flags).grade)] = 1
    } else {
      // The grade ignores history, so drop it rather than copy it on every step.
      for (const action of actions) {
        walk({ ...runReducer(state, action), history: [] }).forEach((n, i) => (counts[i] += n))
      }
    }
    memo.set(key, counts)
    return counts
  }

  const counts = walk(initialState(workday))
  return {
    total: counts.reduce((a, b) => a + b, 0),
    counts: Object.fromEntries(GRADES.map((g, i) => [g, counts[i]])) as Record<Grade, number>,
  }
}
