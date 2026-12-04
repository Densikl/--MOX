import { describe, expect, it } from 'vitest'
import { currentDecision, currentScene, gameReducer, initialState } from './reducer'
import type { Choice, GameAction, GameState, Scene } from './types'

const card = { title: 'Real incident', url: 'https://example.com/postmortem' }

function plainScene(id: string, choices: Choice[], extra: Partial<Scene> = {}): Scene {
  return {
    id,
    slot: 'estimate',
    messages: [{ from: 'manager', text: '...' }],
    decisions: [{ kind: 'choice', id: `${id}.decide`, choices }],
    trueStory: card,
    ...extra,
  }
}

function play(state: GameState, ...actions: GameAction[]): GameState {
  return actions.reduce(gameReducer, state)
}

describe('gameReducer: choose', () => {
  it('applies the choice deltas to stats, with Energy drained by 1 for the finished scene', () => {
    const workday = [
      plainScene('estimate', [
        { id: 'honest', label: 'Three days', delta: { quality: 5, trust: 5, velocity: -5 } },
      ]),
    ]
    const state = play(initialState(workday), { type: 'choose', choiceId: 'honest' })
    expect(state.stats).toEqual({ quality: 55, velocity: 45, trust: 55, energy: 69 })
  })

  it('keeps every stat within 0..100', () => {
    const workday = [
      plainScene('a', [{ id: 'x', label: 'x', delta: { quality: 80, trust: -80 } }]),
    ]
    const state = play(initialState(workday), { type: 'choose', choiceId: 'x' })
    expect(state.stats.quality).toBe(100)
    expect(state.stats.trust).toBe(0)
  })

  it('records the choice flags, which persist across scenes', () => {
    const workday = [
      plainScene('estimate', [{ id: 'tomorrow', label: 'Tomorrow', delta: {}, flags: ['overpromised'] }]),
      plainScene('scope', [{ id: 'yes', label: 'Sure', delta: {} }]),
    ]
    const state = play(
      initialState(workday),
      { type: 'choose', choiceId: 'tomorrow' },
      { type: 'choose', choiceId: 'yes' },
    )
    expect(state.flags).toEqual({ overpromised: true })
    expect(state.history.map((h) => h.choiceId)).toEqual(['tomorrow', 'yes'])
  })

  it('ignores a choice that is not in the current decision', () => {
    const workday = [
      plainScene('a', [{ id: 'x', label: 'x', delta: { quality: 5 } }]),
      plainScene('b', [{ id: 'y', label: 'y', delta: { quality: 5 } }]),
    ]
    const start = initialState(workday)
    expect(play(start, { type: 'choose', choiceId: 'y' })).toBe(start)
  })

  it('sets burnedOut when Energy reaches 0', () => {
    const workday = [plainScene('grind', [{ id: 'grind', label: 'grind', delta: { energy: -69 } }])]
    const state = play(initialState(workday), { type: 'choose', choiceId: 'grind' })
    expect(state.stats.energy).toBe(0)
    expect(state.flags.burnedOut).toBe(true)
  })

  it('burnedOut stays set even if Energy recovers', () => {
    const workday = [
      plainScene('grind', [{ id: 'grind', label: 'grind', delta: { energy: -69 } }]),
      plainScene('rest', [{ id: 'rest', label: 'rest', delta: { energy: 30 } }]),
    ]
    const state = play(
      initialState(workday),
      { type: 'choose', choiceId: 'grind' },
      { type: 'choose', choiceId: 'rest' },
    )
    expect(state.stats.energy).toBe(29)
    expect(state.flags.burnedOut).toBe(true)
  })

  it('restart returns to the start of the same workday', () => {
    const workday = [plainScene('a', [{ id: 'x', label: 'x', delta: { quality: 5 }, flags: ['mergedBadPR'] }])]
    const start = initialState(workday)
    expect(play(start, { type: 'choose', choiceId: 'x' }, { type: 'restart' })).toEqual(start)
  })
})

describe('gameReducer: mark (spot-the-bug Find step)', () => {
  // 10-line diff; the planted bug spans lines 3 and 4.
  const review: Scene = {
    id: 'review',
    slot: 'agent-review',
    messages: [{ from: 'agent', text: 'Done! 🚀' }],
    decisions: [
      {
        kind: 'spot-the-bug',
        id: 'review.find',
        diff: Array.from({ length: 10 }, (_, i) => ({ change: 'add' as const, text: `line ${i}` })),
        plantedBugLines: [3, 4],
      },
      {
        kind: 'choice',
        id: 'review.decide',
        choices: [{ id: 'merge', label: 'Merge', delta: { velocity: 10 }, flags: ['mergedBadPR'] }],
      },
    ],
    trueStory: card,
  }
  const find = (lines: number[]) => play(initialState([review]), { type: 'mark', lines })

  it.each([
    ['exactly one planted line', [4], 58],
    ['every planted line', [3, 4], 58],
    ['the bug plus 2 harmless lines', [1, 4, 7], 54],
    ['the bug plus 5 harmless lines', [0, 1, 2, 3, 5, 6], 48],
    ['every line: floored at the miss penalty', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 44],
    ['nothing ("no problem")', [], 44],
    ['only harmless lines', [0, 1], 44],
  ])('marking %s gives Quality %i', (_, lines, quality) => {
    expect(find(lines).stats.quality).toBe(quality)
  })

  it('changes only Quality, records the result, and moves on to the Decide step', () => {
    const state = find([4])
    expect(state.stats).toEqual({ quality: 58, velocity: 50, trust: 50, energy: 70 })
    expect(state.history[0]).toMatchObject({ decisionId: 'review.find', marked: [4], found: true })
    expect(currentDecision(state)?.id).toBe('review.decide')
  })

  it('drains Energy once for the whole review scene', () => {
    const state = play(find([4]), { type: 'choose', choiceId: 'merge' })
    expect(state.stats).toEqual({ quality: 58, velocity: 60, trust: 50, energy: 69 })
    expect(state.flags).toEqual({ mergedBadPR: true })
  })

  it('ignores mark on a plain choice decision', () => {
    const start = initialState([plainScene('a', [{ id: 'x', label: 'x', delta: {} }])])
    expect(play(start, { type: 'mark', lines: [0] })).toBe(start)
  })
})

describe('currentScene: consequence scenes', () => {
  const workday = [
    plainScene('review', [
      { id: 'merge', label: 'Merge', delta: {}, flags: ['mergedBadPR'] },
      { id: 'reject', label: 'Reject', delta: {} },
    ]),
    plainScene('prodBroke', [{ id: 'own', label: 'Own it', delta: {} }], {
      slot: 'consequence',
      onlyIf: 'mergedBadPR',
    }),
    plainScene('postmortem', [{ id: 'blameless', label: 'Blameless', delta: {} }]),
  ]

  it('shows the consequence scene when its flag is set', () => {
    const state = play(initialState(workday), { type: 'choose', choiceId: 'merge' })
    expect(currentScene(state)?.id).toBe('prodBroke')
  })

  it('skips the consequence scene when its flag is not set', () => {
    const state = play(initialState(workday), { type: 'choose', choiceId: 'reject' })
    expect(currentScene(state)?.id).toBe('postmortem')
    expect(play(state, { type: 'choose', choiceId: 'blameless' }).history).toHaveLength(2)
  })

  it('returns null once the run is over, and further actions are ignored', () => {
    const over = play(
      initialState(workday),
      { type: 'choose', choiceId: 'reject' },
      { type: 'choose', choiceId: 'blameless' },
    )
    expect(currentScene(over)).toBeNull()
    expect(play(over, { type: 'choose', choiceId: 'blameless' })).toBe(over)
  })

  it('skips a conditional first scene', () => {
    const state = initialState(workday.slice(1))
    expect(currentScene(state)?.id).toBe('postmortem')
  })
})
