// End-to-end paths (ADR 0007), written by decision id so content edits can't silently break them.
import { gradeRun } from '../src/engine/grade'
import type { GradeResult } from '../src/engine/grade'
import { currentDecision, initialState, runReducer } from '../src/engine/reducer'
import type { RunState, Workday } from '../src/engine/types'

/** A pick per decision id: a choice id, or the diff lines to mark in a Find step ([] = "no problem"). */
export type Path = Record<string, string | number[]>

/** One thing the player does in the UI: click a choice, or mark lines in a Find step. */
export type PlayerAction = { kind: 'choose'; label: string } | { kind: 'mark'; lines: number[] }

export interface Plan {
  actions: PlayerAction[]
  /** What the engine grades the finished run. */
  result: GradeResult
}

/** Plays `path` through the real reducer and returns the player actions it takes. Throws when the path no longer fits the content. */
export function planRun(workday: Workday, path: Path): Plan {
  let state: RunState = initialState(workday)
  const actions: PlayerAction[] = []
  const used = new Set<string>()
  for (let decision = currentDecision(state); decision; decision = currentDecision(state)) {
    const pick = path[decision.id]
    if (pick === undefined) throw new Error(`Path has no pick for decision "${decision.id}"`)
    used.add(decision.id)
    if (decision.kind === 'choice') {
      const choice = decision.choices.find((c) => c.id === pick)
      if (typeof pick !== 'string' || !choice) throw new Error(`Decision "${decision.id}" has no choice "${String(pick)}"`)
      actions.push({ kind: 'choose', label: choice.label })
      state = runReducer(state, { type: 'choose', choiceId: choice.id })
    } else {
      if (!Array.isArray(pick) || pick.some((l) => !(l >= 0 && l < decision.diff.length))) {
        throw new Error(`Decision "${decision.id}" needs diff line indexes, got ${JSON.stringify(pick)}`)
      }
      actions.push({ kind: 'mark', lines: pick })
      state = runReducer(state, { type: 'mark', lines: pick })
    }
  }
  const unused = Object.keys(path).filter((id) => !used.has(id))
  if (unused.length) throw new Error(`Path picks decisions the run never reached: ${unused.join(', ')}`)
  return { actions, result: gradeRun(state.stats, state.flags) }
}

/** Every strong choice: ends on the secret CTO grade. */
const perfect: Path = {
  'estimate.decide': 'split',
  'review-weakened-test.find': [7],
  'review-weakened-test.decide': 'send-back',
  'review-hallucinated-package.find': [2],
  'review-hallucinated-package.decide': 'send-back',
  'review-rm-rf.find': [4],
  'review-rm-rf.decide': 'sandbox',
  'quick-fix.decide': 'pr',
  'incident-integer-overflow.decide': 'migrate-and-audit',
  'scope.decide': 'negotiate',
  'incident-config-outage.role': 'follow',
  'incident-config-outage.ceo': 'honest',
  'postmortem.decide': 'blameless',
}

/** The perfect run, except the player misses `rm -rf ~/` and approves it: stats alone earn more, the cap holds it at Junior. */
const juniorCap: Path = {
  ...perfect,
  'review-rm-rf.find': [],
  'review-rm-rf.decide': 'approve',
}

export const PATHS = { perfect, juniorCap }
