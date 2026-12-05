// Plays every possible run of a workday and counts the grades: the balance check for DEN-12.
import { gradeRun } from './grade'
import { currentDecision, initialState, runReducer } from './reducer'
import { GRADES, STATS } from './types'
import type { Grade, RunAction, RunState, SpotTheBugDecision, Workday } from './types'

type GradeCounts = Record<Grade, number>

export interface GradeDistribution {
  total: number
  counts: GradeCounts
}

/**
 * A Find step has too many mark sets to try them all, so the distribution tries these 4 typical
 * ones, as the grade-model prototype did.
 */
export function typicalMarkSets(find: SpotTheBugDecision) {
  const bug = find.plantedBugLines[0]
  const everyLine = find.diff.map((_, i) => i)
  const harmless = everyLine.filter((i) => !find.plantedBugLines.includes(i))
  return {
    cleanFind: [bug],
    findPlus2Harmless: [bug, ...harmless.slice(0, 2)],
    everyLine,
    nothing: [] as number[],
  }
}

/** The actions a player can take at the current decision. */
function actionsAt(state: RunState): RunAction[] {
  const decision = currentDecision(state)
  if (!decision) return []
  if (decision.kind === 'choice') return decision.choices.map((c) => ({ type: 'choose', choiceId: c.id }))
  return Object.values(typicalMarkSets(decision)).map((lines) => ({ type: 'mark', lines }))
}

const noRuns = (): GradeCounts => Object.fromEntries(GRADES.map((g) => [g, 0])) as GradeCounts

/**
 * Runs that reach the same scene, decision, stats and flags have the same futures, so their
 * counts are computed once. That turns millions of runs into thousands of states.
 */
const stateKey = (s: RunState) =>
  `${s.sceneIndex}|${s.decisionIndex}|${STATS.map((stat) => s.stats[stat]).join(',')}|${Object.keys(s.flags).sort().join(',')}`

export function gradeDistribution(workday: Workday): GradeDistribution {
  const memo = new Map<string, GradeCounts>()

  const walk = (state: RunState): GradeCounts => {
    const key = stateKey(state)
    const known = memo.get(key)
    if (known) return known

    const counts = noRuns()
    const actions = actionsAt(state)
    if (actions.length === 0) {
      counts[gradeRun(state.stats, state.flags).grade] = 1
    } else {
      // The grade ignores history, so drop it rather than copy it on every step.
      for (const action of actions) {
        const next = walk({ ...runReducer(state, action), history: [] })
        for (const g of GRADES) counts[g] += next[g]
      }
    }
    memo.set(key, counts)
    return counts
  }

  const counts = walk(initialState(workday))
  return { total: GRADES.reduce((sum, g) => sum + counts[g], 0), counts }
}
