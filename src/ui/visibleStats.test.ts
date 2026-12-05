import { describe, expect, it } from 'vitest'
import { runReducer, initialState, START_STATS } from '../engine/reducer'
import type { RunAction, RunState, Scene } from '../engine/types'
import { visibleStats } from './visibleStats'

const card = { title: 'Real incident', url: 'https://example.com/postmortem', text: 'What happened.' }
const play = (state: RunState, ...actions: RunAction[]) => actions.reduce(runReducer, state)

const estimate: Scene = {
  id: 'estimate',
  slot: 'estimate',
  messages: [{ from: 'manager', text: 'How long?' }],
  decisions: [
    { kind: 'choice', id: 'estimate.decide', choices: [{ id: 'honest', label: 'Three days', delta: { trust: 5, velocity: -5 } }] },
  ],
  trueStory: card,
}

describe('visibleStats', () => {
  it('shows the start stats and no flash at the start of a run', () => {
    expect(visibleStats(initialState([estimate]))).toEqual({ stats: START_STATS, flash: null })
  })

  it('after a plain choice: shows the new stats and flashes the delta, with the scene Energy drain', () => {
    const state = play(initialState([estimate]), { type: 'choose', choiceId: 'honest' })
    expect(visibleStats(state)).toEqual({
      stats: { quality: 50, velocity: 45, trust: 55, energy: 84 },
      flash: { trust: 5, velocity: -5, energy: -1 },
    })
  })

  describe('agent review (the Find result stays hidden until the scene ends, ADR 0005)', () => {
    const review: Scene = {
      id: 'review',
      slot: 'agent-review',
      messages: [{ from: 'agent', text: 'Done!' }],
      decisions: [
        {
          kind: 'spot-the-bug',
          id: 'review.find',
          diff: Array.from({ length: 8 }, (_, i) => ({ change: 'add' as const, text: `line ${i}` })),
          plantedBugLines: [3],
          explanation: 'The planted bug.',
        },
        { kind: 'choice', id: 'review.decide', choices: [{ id: 'merge', label: 'Merge', delta: { velocity: 10 } }] },
      ],
      trueStory: card,
    }
    const afterEstimate = play(initialState([estimate, review]), { type: 'choose', choiceId: 'honest' })

    it('after Find: the stats do not change and nothing flashes', () => {
      const state = play(afterEstimate, { type: 'mark', lines: [3] })
      expect(state.stats.quality).toBe(58) // the engine has applied it…
      expect(visibleStats(state)).toEqual({ stats: afterEstimate.stats, flash: null }) // …the bar hides it
    })

    it('after Decide: shows the real stats and flashes Find and Decide together', () => {
      const state = play(afterEstimate, { type: 'mark', lines: [3] }, { type: 'choose', choiceId: 'merge' })
      expect(visibleStats(state)).toEqual({
        stats: { quality: 58, velocity: 55, trust: 55, energy: 83 },
        flash: { quality: 8, velocity: 10, energy: -1 },
      })
    })

    it('a scene with Find and two choices: the first choice does not flash the hidden Find result', () => {
      const long: Scene = {
        ...review,
        decisions: [
          review.decisions[0],
          { kind: 'choice', id: 'review.ask', choices: [{ id: 'ask', label: 'Ask why', delta: { trust: 3 } }] },
          review.decisions[1],
        ],
      }
      const start = play(initialState([estimate, long]), { type: 'choose', choiceId: 'honest' })
      const mid = play(start, { type: 'mark', lines: [3] }, { type: 'choose', choiceId: 'ask' })
      expect(visibleStats(mid).flash).toEqual({ trust: 3 })
      const end = play(mid, { type: 'choose', choiceId: 'merge' })
      expect(visibleStats(end).flash).toEqual({ quality: 8, velocity: 10, energy: -1 })
    })
  })
})
