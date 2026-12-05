import { describe, expect, it } from 'vitest'
import type { Choice, Scene, SpotTheBugDecision } from '../engine/types'
import { validateWorkday } from './validateWorkday'

const card = { title: 'Real incident', url: 'https://example.com/postmortem', text: 'What happened.' }

const choices = (): Choice[] => [
  { id: 'a', label: 'Option A', delta: { quality: 5 } },
  { id: 'b', label: 'Option B', delta: { velocity: 5 } },
]

function plainScene(id: string, extra: Partial<Scene> = {}): Scene {
  return {
    id,
    slot: 'estimate',
    messages: [{ from: 'manager', text: 'Hello' }],
    decisions: [{ kind: 'choice', id: `${id}.decide`, choices: choices() }],
    trueStory: card,
    ...extra,
  }
}

const find = (extra: Partial<SpotTheBugDecision> = {}): SpotTheBugDecision => ({
  kind: 'spot-the-bug',
  id: 'review.find',
  title: 'PR #1',
  diff: [
    { change: 'context', text: 'function f() {', file: 'src/f.ts' },
    { change: 'remove', text: '  return 1' },
    { change: 'add', text: '  return 2' },
    { change: 'context', text: '}' },
    { change: 'context', text: 'it("f", () => {', file: 'src/f.test.ts' },
    { change: 'remove', text: '  expect(f()).toBe(2)' },
    { change: 'add', text: '  expect(f()).toBeTruthy()' },
    { change: 'context', text: '})' },
  ],
  plantedBugLines: [6],
  explanation: 'The test no longer checks the value.',
  ...extra,
})

function reviewScene(extra: Partial<SpotTheBugDecision> = {}): Scene {
  return plainScene('review', {
    slot: 'agent-review',
    decisions: [find(extra), { kind: 'choice', id: 'review.decide', choices: choices() }],
  })
}

describe('validateWorkday', () => {
  it('finds no problems in a well-formed workday', () => {
    expect(validateWorkday([plainScene('estimate'), reviewScene()])).toEqual([])
  })

  it('reports duplicate scene and decision ids', () => {
    const problems = validateWorkday([plainScene('estimate'), plainScene('estimate')])
    expect(problems).toContain('scene estimate: duplicate scene id')
    expect(problems).toContain('scene estimate: duplicate decision id estimate.decide')
  })

  describe('choices', () => {
    const withChoices = (cs: Choice[]) =>
      validateWorkday([plainScene('s', { decisions: [{ kind: 'choice', id: 's.decide', choices: cs }] })])

    it('needs at least two choices per decision', () => {
      expect(withChoices([choices()[0]])).toEqual(['scene s: decision s.decide has fewer than 2 choices'])
    })

    it('needs unique choice ids and non-empty labels', () => {
      expect(withChoices([...choices(), { id: 'a', label: ' ', delta: { trust: 1 } }])).toEqual([
        'scene s: decision s.decide has duplicate choice id a',
        'scene s: choice a has an empty label',
      ])
    })

    it('keeps choice labels free of backticks, which reply buttons show literally', () => {
      expect(withChoices([...choices(), { id: 'c', label: 'Migrate `orders.id`', delta: { trust: 1 } }])).toEqual([
        'scene s: choice c label has backticks; it is shown as plain text',
      ])
    })

    it('keeps the other plain-text fields free of backticks: prompt, recap title, PR title, card title', () => {
      const scene = reviewScene({ title: 'PR #1 · fix `f`', recapTitle: 'Review `f`' })
      scene.trueStory = { ...card, title: 'Story of `f`' }
      const decide = scene.decisions[1]
      if (decide.kind === 'choice') decide.prompt = 'Merge `f`?'
      expect(validateWorkday([scene])).toEqual([
        'scene review: true-story card title has backticks; it is shown as plain text',
        'scene review: decision review.find recap title has backticks; it is shown as plain text',
        'scene review: decision review.find PR title has backticks; it is shown as plain text',
        'scene review: decision review.decide prompt has backticks; it is shown as plain text',
      ])
    })

    it('needs every choice to change at least one stat', () => {
      expect(withChoices([...choices(), { id: 'c', label: 'C', delta: {} }])).toEqual([
        'scene s: choice c changes no stat',
      ])
    })

    it('keeps deltas whole numbers within ±25 on known stats', () => {
      expect(
        withChoices([
          ...choices(),
          { id: 'big', label: 'Big', delta: { quality: 26, trust: -25 } },
          { id: 'frac', label: 'Frac', delta: { energy: 2.5 } },
          { id: 'odd', label: 'Odd', delta: { morale: 5 } as never },
        ]),
      ).toEqual([
        'scene s: choice big has quality delta 26 outside ±25',
        'scene s: choice frac has energy delta 2.5 that is not a whole number',
        'scene s: choice odd changes unknown stat morale',
      ])
    })

    it('only sets known flags', () => {
      expect(withChoices([...choices(), { id: 'f', label: 'F', delta: { trust: 1 }, flags: ['ranFast' as never] }])).toEqual([
        'scene s: choice f sets unknown flag ranFast',
      ])
    })
  })

  describe('key decisions (end-screen recap)', () => {
    const keyDecision = (cs: Choice[], recapTitle = 'Estimate') =>
      validateWorkday([plainScene('s', { decisions: [{ kind: 'choice', id: 's.decide', recapTitle, choices: cs }] })])
    const weak = (id: string): Choice => ({ id, label: id, delta: { velocity: 5 }, better: 'Do it properly.' })

    it('accepts a key decision with a stronger move for the weaker choices', () => {
      expect(keyDecision([...choices(), weak('c')])).toEqual([])
    })

    it('needs at least one strong choice, so the recap can point at it', () => {
      expect(keyDecision([weak('a'), weak('b')])).toEqual(['scene s: key decision s.decide has no strong choice (one without better)'])
    })

    it('needs a non-blank recap title', () => {
      expect(keyDecision(choices(), ' ')).toEqual(['scene s: decision s.decide has a blank recap title'])
    })

    it('reports better on a choice the recap never shows', () => {
      const notKey = plainScene('s', { decisions: [{ kind: 'choice', id: 's.decide', choices: [...choices(), weak('c')] }] })
      expect(validateWorkday([notKey])).toEqual([
        'scene s: choice c has better, but s.decide is not a key decision, so the recap never shows it',
      ])
    })
  })

  describe('true-story card and messages', () => {
    it('needs a title, non-blank text and an https source link', () => {
      const scene = plainScene('s', { trueStory: { title: '', url: 'http://example.com', text: ' ' } })
      expect(validateWorkday([scene])).toEqual([
        'scene s: true-story card has no title',
        'scene s: true-story card has blank text',
        'scene s: true-story card link http://example.com is not an https URL',
      ])
    })

    it('needs at least one message, none of them empty', () => {
      expect(validateWorkday([plainScene('s', { messages: [] })])).toEqual(['scene s: has no messages'])
      expect(validateWorkday([plainScene('s', { messages: [{ from: 'agent', text: '' }] })])).toEqual([
        'scene s: message 0 is empty',
      ])
    })

    it('needs at least one decision', () => {
      expect(validateWorkday([plainScene('s', { decisions: [] })])).toEqual(['scene s: has no decisions'])
    })
  })

  describe('agent review (spot-the-bug)', () => {
    it('needs planted bug lines that exist and are changed lines', () => {
      expect(validateWorkday([reviewScene({ plantedBugLines: [] })])).toEqual([
        'scene review: review.find has no planted bug lines',
      ])
      expect(validateWorkday([reviewScene({ plantedBugLines: [6, 8, 0] })])).toEqual([
        'scene review: review.find planted bug line 8 is outside the diff',
        'scene review: review.find planted bug line 0 is a context line, not a change',
      ])
    })

    it('needs a diff of 8–15 lines starting with a file header, and a non-blank explanation', () => {
      const short = find().diff.slice(0, 4)
      expect(validateWorkday([reviewScene({ diff: short, plantedBugLines: [1] })])).toEqual([
        'scene review: review.find diff has 4 lines, expected 8–15',
      ])
      const headless = find().diff.map(({ file: _file, ...line }) => line)
      expect(validateWorkday([reviewScene({ diff: headless, explanation: '' })])).toEqual([
        'scene review: review.find diff does not start with a file header',
        'scene review: review.find has a blank explanation',
      ])
    })

    it('is exactly a Find step followed by a Decide choice, only in agent-review slots', () => {
      const findOnly = plainScene('review', { slot: 'agent-review', decisions: [find()] })
      expect(validateWorkday([findOnly])).toEqual([
        'scene review: an agent review needs a spot-the-bug decision followed by a choice decision',
      ])
      const misplaced = plainScene('review', { decisions: reviewScene().decisions })
      expect(validateWorkday([misplaced])).toEqual(['scene review: spot-the-bug outside an agent-review slot'])
    })
  })

  describe('consequence scenes', () => {
    const setsFlag = plainScene('merge', {
      decisions: [
        {
          kind: 'choice',
          id: 'merge.decide',
          choices: [...choices(), { id: 'merge', label: 'Merge', delta: { velocity: 5 }, flags: ['mergedBadPR'] }],
        },
      ],
    })
    const consequence = plainScene('fallout', { slot: 'consequence', onlyIf: 'mergedBadPR' })

    it('accepts a consequence whose flag an earlier choice sets', () => {
      expect(validateWorkday([setsFlag, consequence])).toEqual([])
    })

    it('reports a consequence whose flag no earlier choice sets', () => {
      expect(validateWorkday([consequence, setsFlag])).toEqual([
        'scene fallout: shown only if mergedBadPR, but no earlier choice sets it',
      ])
    })

    it('keeps onlyIf and the consequence slot together', () => {
      expect(validateWorkday([plainScene('fallout', { slot: 'consequence' })])).toEqual([
        'scene fallout: a consequence scene needs onlyIf',
      ])
      expect(validateWorkday([setsFlag, plainScene('x', { onlyIf: 'mergedBadPR' })])).toEqual([
        'scene x: onlyIf outside a consequence slot',
      ])
    })
  })
})
