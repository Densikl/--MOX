import { describe, expect, it } from 'vitest'
import { CAPS, CTO_REQUIRES, gradeRun } from '../engine/grade'
import { initialState, runReducer } from '../engine/reducer'
import type { RunAction } from '../engine/types'
import { validateWorkday } from './validateWorkday'
import { workday } from './workday'

/** One step of a run: a choice id, or the lines marked in a Find step. */
type Step = string | number[]

/** Plays the real workday. */
function play(...steps: Step[]) {
  const actions: RunAction[] = steps.map((s) =>
    typeof s === 'string' ? { type: 'choose', choiceId: s } : { type: 'mark', lines: s },
  )
  const state = actions.reduce(runReducer, initialState(workday))
  expect(state.sceneIndex, 'the run should be over').toBe(workday.length)
  return state
}

const grade = (state: ReturnType<typeof play>) => gradeRun(state.stats, state.flags)

/** The planted bug's first line in the n-th agent review: a clean Find. */
const bugIn = (n: number) => {
  const find = workday.filter((s) => s.slot === 'agent-review')[n].decisions[0]
  if (find.kind !== 'spot-the-bug') throw new Error('expected a Find step')
  return [find.plantedBugLines[0]]
}

describe('the real workday', () => {
  it('passes content validation', () => {
    expect(validateWorkday(workday)).toEqual([])
  })

  it('follows the agreed slot order (ADR 0001)', () => {
    expect(workday.map((s) => s.slot)).toEqual([
      'estimate',
      'agent-review',
      'agent-review',
      'agent-review',
      'quick-fix',
      'incident',
      'scope',
      'consequence',
      'incident',
      'postmortem',
    ])
  })

  it('lets some choice set every cap and CTO flag', () => {
    const settable = new Set(
      workday.flatMap((s) => s.decisions.flatMap((d) => (d.kind === 'choice' ? d.choices.flatMap((c) => c.flags ?? []) : []))),
    )
    for (const flag of [...Object.keys(CAPS), ...CTO_REQUIRES]) expect(settable, flag).toContain(flag)
  })

  it('gives every path 3–4 key decisions for the end-screen recap', () => {
    const keyDecisions = (scenes: typeof workday) => scenes.flatMap((s) => s.decisions).filter((d) => d.recapTitle).length
    const always = workday.filter((s) => !s.onlyIf)
    // A path visits every unconditional scene, plus at most all the consequence scenes.
    expect(keyDecisions(always)).toBeGreaterThanOrEqual(3)
    expect(keyDecisions(workday)).toBeLessThanOrEqual(4)
  })

  /** Careful reviews, honest planning, following the incident commander, a blameless post-mortem. */
  const carefulRun = (rmRfFindAndDecide: Step[] = [bugIn(2), 'sandbox']) => [
    'split',
    bugIn(0), 'send-back',
    bugIn(1), 'send-back',
    ...rmRfFindAndDecide,
    'pr',
    'migrate-and-audit',
    'negotiate',
    'follow', 'honest',
    'blameless',
  ]

  it('reaches the secret CTO ending on a careful, leading run', () => {
    expect(grade(play(...carefulRun())).grade).toBe('CTO')
  })

  it('caps the same careful run at Junior when the player approves rm -rf ~/', () => {
    const missedAndApproved = carefulRun([[], 'approve'])
    expect(grade(play(...missedAndApproved))).toMatchObject({ grade: 'Junior', cappedBy: 'approvedRmRf' })
  })

  it('shows the consequence scene only after merging the weakened test', () => {
    const playedScenes = (state: ReturnType<typeof play>) => new Set(state.history.map((h) => h.sceneId))
    const careless = play(
      'tomorrow',
      [], 'merge-now',
      [], 'merge',
      bugIn(2), 'reject',
      'agent-prod',
      'restart',
      'yes',
      'blame',
      'takeover', 'five-min',
      'skip',
    )
    expect(playedScenes(careless)).toContain('discount-in-prod')
    expect(grade(careless).grade).toBe('Junior')

    expect(playedScenes(play(...carefulRun()))).not.toContain('discount-in-prod')
  })
})
