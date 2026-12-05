import { describe, expect, it } from 'vitest'
import { runReducer, initialState } from '../engine/reducer'
import type { RunAction, RunState, Scene } from '../engine/types'
import { buildChat } from './chatLog'

const card = { title: 'Real incident', url: 'https://example.com/postmortem', text: 'What happened.' }

const estimate: Scene = {
  id: 'estimate',
  slot: 'estimate',
  messages: [
    { from: 'manager', text: 'How long for the export?' },
    { from: 'teammate', text: 'Careful, it touches billing.' },
  ],
  decisions: [
    {
      kind: 'choice',
      id: 'estimate.decide',
      choices: [
        {
          id: 'honest',
          label: 'Three days',
          delta: { trust: 5 },
          replies: [{ from: 'manager', text: 'Ugh. Fine.' }],
        },
        { id: 'tomorrow', label: 'Tomorrow!', delta: { velocity: 5 }, flags: ['overpromised'] },
      ],
    },
  ],
  trueStory: card,
}

const play = (state: RunState, ...actions: RunAction[]) => actions.reduce(runReducer, state)

/** Compact view of the chat: one string per item. */
const summary = (state: RunState) =>
  buildChat(state).map((item) => {
    switch (item.kind) {
      case 'message':
        return `${item.from}: ${item.text}`
      case 'pr':
        return `pr ${item.decision.id}`
      case 'reveal':
        return `reveal found=${item.found} quality=${item.quality}`
      case 'trueStory':
        return `story ${item.card.title}`
    }
  })

describe('buildChat', () => {
  it('shows the first scene messages at the start of a run', () => {
    expect(summary(initialState([estimate]))).toEqual([
      'manager: How long for the export?',
      'teammate: Careful, it touches billing.',
    ])
  })

  it('after a choice: the player reply, the reactions, the true-story card, then the next scene', () => {
    const standup: Scene = { ...estimate, id: 'standup', messages: [{ from: 'manager', text: 'Standup!' }] }
    const state = play(initialState([estimate, standup]), { type: 'choose', choiceId: 'honest' })
    expect(summary(state)).toEqual([
      'manager: How long for the export?',
      'teammate: Careful, it touches billing.',
      'you: Three days',
      'manager: Ugh. Fine.',
      'story Real incident',
      'manager: Standup!',
    ])
  })

  it('leaves out a skipped consequence scene and ends on the last true-story card', () => {
    const prodBroke: Scene = {
      ...estimate,
      id: 'prodBroke',
      slot: 'consequence',
      onlyIf: 'overpromised',
      messages: [{ from: 'alerts', text: 'PROD DOWN' }],
    }
    const over = play(initialState([estimate, prodBroke]), { type: 'choose', choiceId: 'honest' })
    expect(summary(over).slice(-3)).toEqual(['you: Three days', 'manager: Ugh. Fine.', 'story Real incident'])
  })

  it('shows a consequence scene whose flag is set', () => {
    const prodBroke: Scene = {
      ...estimate,
      id: 'prodBroke',
      slot: 'consequence',
      onlyIf: 'overpromised',
      messages: [{ from: 'alerts', text: 'PROD DOWN' }],
    }
    const state = play(initialState([estimate, prodBroke]), { type: 'choose', choiceId: 'tomorrow' })
    expect(summary(state).slice(-2)).toEqual(['story Real incident', 'alerts: PROD DOWN'])
  })
})

describe('buildChat: agent review', () => {
  // 8-line diff; the planted bug spans lines 5 and 6.
  const review: Scene = {
    id: 'review',
    slot: 'agent-review',
    messages: [{ from: 'agent', text: 'Done! 🚀' }],
    decisions: [
      {
        kind: 'spot-the-bug',
        id: 'review.find',
        diff: [
          { change: 'context', text: 'function price() {', file: 'src/price.ts' },
          { change: 'add', text: '  return 1' },
          { change: 'context', text: '}' },
          { change: 'context', text: "it('prices', () => {", file: 'test/price.test.ts' },
          { change: 'context', text: '  const p = price()' },
          { change: 'remove', text: '  expect(p).toBe(1)' },
          { change: 'add', text: '  expect(p).toBeDefined()' },
          { change: 'context', text: '})' },
        ],
        plantedBugLines: [5, 6],
        explanation: 'The planted bug.',
      },
      {
        kind: 'choice',
        id: 'review.decide',
        choices: [
          { id: 'merge', label: 'Merge', delta: { velocity: 10 }, replies: [{ from: 'agent', text: 'Merged!' }] },
        ],
      },
    ],
    trueStory: card,
  }
  const start = initialState([review])

  it('shows the PR attachment after the agent message', () => {
    expect(summary(start)).toEqual(['agent: Done! 🚀', 'pr review.find'])
  })

  it('after Find: the player lists the suspected lines, and nothing is revealed yet', () => {
    const state = play(start, { type: 'mark', lines: [6, 1] })
    expect(summary(state)).toEqual([
      'agent: Done! 🚀',
      'pr review.find',
      'you: 🐞 Подозреваю:\n`return 1`\n`expect(p).toBeDefined()`',
    ])
  })

  it('after Find with nothing marked: the player says there is no problem', () => {
    expect(summary(play(start, { type: 'mark', lines: [] })).at(-1)).toBe('you: 👍 Проблем не вижу')
  })

  it('after Decide: the reply, then the bug reveal with the Find result, then the true-story card', () => {
    const state = play(start, { type: 'mark', lines: [6] }, { type: 'choose', choiceId: 'merge' })
    expect(summary(state).slice(-4)).toEqual([
      'you: Merge',
      'agent: Merged!',
      'reveal found=true quality=8',
      'story Real incident',
    ])
  })

  it('reveals a miss', () => {
    const state = play(start, { type: 'mark', lines: [] }, { type: 'choose', choiceId: 'merge' })
    expect(buildChat(state).find((i) => i.kind === 'reveal')).toMatchObject({ found: false, quality: -15, marked: [] })
  })

  it('reveals how many marked lines were not part of the bug', () => {
    const state = play(start, { type: 'mark', lines: [0, 6, 7] }, { type: 'choose', choiceId: 'merge' })
    expect(buildChat(state).find((i) => i.kind === 'reveal')).toMatchObject({ found: true, extraMarked: 2, quality: 2 })
  })

  it('the agent comments when the player marks half the diff or more', () => {
    const state = play(start, { type: 'mark', lines: [0, 1, 2, 5] })
    expect(summary(state).at(-1)).toMatch(/^agent: /)
    expect(summary(play(start, { type: 'mark', lines: [0, 1, 5] })).at(-1)).toMatch(/^you: /)
  })
})
