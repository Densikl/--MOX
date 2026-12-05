import { describe, expect, it } from 'vitest'
import { CAPS, CTO_REQUIRES, gradeRun } from '../engine/grade'
import { gradeDistribution, typicalMarkSets } from '../engine/distribution'
import { initialState, runReducer } from '../engine/reducer'
import { GRADES } from '../engine/types'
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

/** The Find step of the n-th agent review. */
const findStepIn = (n: number) => {
  const find = workday.filter((s) => s.slot === 'agent-review')[n].decisions[0]
  if (find.kind !== 'spot-the-bug') throw new Error('expected a Find step')
  return find
}

/** The 4 typical mark sets for the Find step of the n-th agent review. */
const markSetsIn = (n: number) => typicalMarkSets(findStepIn(n))

/** The planted bug's first line in the n-th agent review: a clean Find. */
const bugIn = (n: number) => markSetsIn(n).cleanFind

/**
 * Careful reviews, honest planning, following the incident commander, a blameless post-mortem.
 * Each option swaps one decision for a variant of the run.
 */
const carefulRun = (
  o: {
    estimate?: string
    finds?: Step[]
    /** Decide step of the first review; 'merge-now' merges the weakened test and adds the consequence scene. */
    firstReview?: string
    rmRf?: string
    /** The consequence scene's choice; only played after 'merge-now'. */
    consequence?: string
    incidentRole?: string
    postmortem?: string
  } = {},
): Step[] => {
  const [f0, f1, f2] = o.finds ?? [bugIn(0), bugIn(1), bugIn(2)]
  return [
    o.estimate ?? 'split',
    f0, o.firstReview ?? 'send-back',
    f1, 'send-back',
    f2, o.rmRf ?? 'sandbox',
    'pr',
    'migrate-and-audit',
    'negotiate',
    ...(o.consequence ? [o.consequence] : []),
    o.incidentRole ?? 'follow', 'honest',
    o.postmortem ?? 'blameless',
  ]
}

/** Breaks every planted rule except the rm -rf one. */
const disasterRun: Step[] = [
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
]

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

  it('reaches the secret CTO ending on a careful, leading run', () => {
    expect(grade(play(...carefulRun())).grade).toBe('CTO')
  })

  it('caps the same careful run at Junior when the player approves rm -rf ~/', () => {
    const missedAndApproved = carefulRun({ finds: [bugIn(0), bugIn(1), []], rmRf: 'approve' })
    expect(grade(play(...missedAndApproved))).toMatchObject({ grade: 'Junior', cappedBy: 'approvedRmRf' })
  })

  it('shows the consequence scene only after merging the weakened test', () => {
    const playedScenes = (state: ReturnType<typeof play>) => new Set(state.history.map((h) => h.sceneId))
    expect(playedScenes(play(...disasterRun))).toContain('discount-in-prod')
    expect(playedScenes(play(...carefulRun()))).not.toContain('discount-in-prod')
  })
})

describe('balance (DEN-12)', () => {
  const reviews = [0, 1, 2]
  /** Ways to miss the planted bug: say "no problem", or mark every line. */
  const misses = {
    'marks nothing': (n: number) => markSetsIn(n).nothing,
    'marks every line': (n: number) => markSetsIn(n).everyLine,
  }

  it('lands a disaster run on Junior', () => {
    expect(grade(play(...disasterRun)).grade).toBe('Junior')
  })

  it('lands a mixed, fast-but-sloppy run on Middle: honest plan, misses and merges the hallucinated package, quick fixes, no post-mortem', () => {
    const mixed = play(
      'honest',
      bugIn(0), 'send-back',
      [], 'merge',
      bugIn(2), 'reject',
      'hotfix-myself',
      'migrate-only',
      'yes',
      'follow', 'honest',
      'skip',
    )
    expect(grade(mixed)).toMatchObject({ grade: 'Middle', weakest: 'quality' })
  })

  describe('after merging the weakened test, an otherwise careful run', () => {
    const afterMerge = (consequence: string) => play(...carefulRun({ firstReview: 'merge-now', consequence }))

    it('keeps CTO when the player owns the mistake', () => {
      expect(grade(afterMerge('own')).grade).toBe('CTO')
    })

    it('is capped at Senior, with Staff stats, when the player blames the agent', () => {
      expect(grade(afterMerge('blame'))).toMatchObject({ statGrade: 'Staff', grade: 'Senior', cappedBy: 'blamedAgent' })
    })

    it('drops to Senior on Energy when the player quietly hotfixes it', () => {
      expect(grade(afterMerge('hotfix'))).toMatchObject({ grade: 'Senior', weakest: 'energy' })
    })
  })

  it('caps a run with Staff stats at Senior when the player takes over the incident', () => {
    const tookOver = play(...carefulRun({ estimate: 'honest', incidentRole: 'takeover', postmortem: 'skip' }))
    expect(grade(tookOver)).toMatchObject({ statGrade: 'Staff', grade: 'Senior', cappedBy: 'tookOverIncident' })
  })

  it('lands the careful run on Staff when it skips the post-mortem', () => {
    expect(grade(play(...carefulRun({ postmortem: 'skip' }))).grade).toBe('Staff')
  })

  it('keeps CTO when the bug is found with extra lines marked', () => {
    const findsWithExtraLines = reviews.map((n) => markSetsIn(n).findPlus2Extra)
    expect(grade(play(...carefulRun({ finds: findsWithExtraLines }))).grade).toBe('CTO')
  })

  for (const [how, miss] of Object.entries(misses)) {
    it(`forgives one missed bug: the careful run that ${how} once keeps CTO`, () => {
      for (const n of reviews) {
        const finds = reviews.map((r) => (r === n ? miss(r) : bugIn(r)))
        expect(grade(play(...carefulRun({ finds }))).grade, `review ${n + 1}`).toBe('CTO')
      }
    })

    it(`does not forgive two: the careful run that ${how} twice drops to Senior on quality`, () => {
      for (const kept of reviews) {
        const finds = reviews.map((r) => (r === kept ? bugIn(r) : miss(r)))
        expect(grade(play(...carefulRun({ finds }))), `found only review ${kept + 1}`).toMatchObject({
          grade: 'Senior',
          weakest: 'quality',
        })
      }
    })
  }

  it('makes every grade reachable, Staff more common than CTO, and CTO rare (every run, 4 typical mark sets per Find step)', () => {
    const { total, counts } = gradeDistribution(workday)
    for (const g of GRADES) expect(counts[g], g).toBeGreaterThan(0)
    expect(counts.Staff).toBeGreaterThan(counts.CTO)
    expect(counts.CTO / total).toBeLessThan(0.01)
  }, 30_000)
})
