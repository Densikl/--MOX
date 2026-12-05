import { describe, expect, it } from 'vitest'
import { initialState, runReducer } from '../engine/reducer'
import type { Choice, Flag, RunAction, RunState, Scene } from '../engine/types'
import { endSummary } from './endSummary'

const card = { title: 'Real incident', url: 'https://example.com/postmortem', text: 'What happened.' }

/** A one-decision scene. Stats start at 50/50/50, Energy 70, and each scene costs 1 Energy. */
const scene = (id: string, choices: Choice[], recapTitle?: string): Scene => ({
  id,
  slot: 'scope',
  messages: [{ from: 'manager', text: `${id}?` }],
  decisions: [{ kind: 'choice', id: `${id}.decide`, recapTitle, choices }],
  trueStory: { ...card, title: `${id} story` },
})

const play = (scenes: Scene[], ...actions: RunAction[]): RunState =>
  actions.reduce(runReducer, initialState(scenes))
const choose = (choiceId: string): RunAction => ({ type: 'choose', choiceId })

/** Choosing 'shine' lifts the run to Staff-level stats: 70/70/70/69. */
const great = scene('great', [{ id: 'shine', label: 'Shine', delta: { quality: 20, velocity: 20, trust: 20, energy: -15 } }])

describe('endSummary: grade and reason', () => {
  it('names the weak stat that held the grade back', () => {
    // 80/80/80/29: average 67 is Staff-level, but Energy 29 misses the Senior gate (40).
    const run = play([scene('crunch', [{ id: 'all-nighter', label: 'Work all night', delta: { quality: 30, velocity: 30, trust: 30, energy: -55 } }])], choose('all-nighter'))
    const end = endSummary(run)
    expect(end.grade).toBe('Middle')
    expect(end.verdict).not.toBe('')
    expect(end.reason).toBe('До Senior не хватило: Энергия 29, а нужно не меньше 40 по каждому стату.')
  })

  it('names the average when that is what fell short', () => {
    // 50/50/50/24: average 44, below Middle's 48.
    const run = play([scene('burnout', [{ id: 'grind', label: 'Grind', delta: { energy: -60 } }])], choose('grind'))
    const end = endSummary(run)
    expect(end.grade).toBe('Junior')
    expect(end.reason).toBe('До Middle не хватило среднего по статам: 44, а нужно 48.')
  })

  it('names the cap that lowered the grade', () => {
    const run = play([great, scene('blame', [{ id: 'blame', label: 'Agent did it', delta: {}, flags: ['blamedAgent'] }])], choose('shine'), choose('blame'))
    const end = endSummary(run)
    expect(end.grade).toBe('Senior')
    expect(end.reason).toBe('Статы тянули на Staff, но вина за свой мерж ушла на агента: это потолок Senior.')
  })

  it('Staff: the average and the weakest stat both cleared the top rung', () => {
    const end = endSummary(play([great], choose('shine')))
    expect(end.grade).toBe('Staff')
    expect(end.reason).toBe('Средний по статам 70, и ни один стат не ниже 50.')
  })

  it('CTO: Staff stats plus both leadership flags', () => {
    const lead = scene('lead', [
      { id: 'lead', label: 'Lead', delta: {}, flags: ['trustedIncidentCommander', 'blamelessPostmortem'] },
    ])
    const end = endSummary(play([great, lead], choose('shine'), choose('lead')))
    expect(end.grade).toBe('CTO')
    expect(end.reason).toBe(
      'Статы уровня Staff плюс два лидерских хода: авария доверена incident commander, а post-mortem — без поиска виноватых.',
    )
  })
})

describe('endSummary: recap of key decisions', () => {
  const estimate = scene(
    'estimate',
    [
      { id: 'honest', label: 'Three days', delta: {} },
      { id: 'tomorrow', label: 'Tomorrow!', delta: {}, better: 'Give an honest estimate' },
    ],
    'The estimate',
  )
  const lunch = scene('lunch', [{ id: 'eat', label: 'Eat', delta: {} }])
  const pager = scene('pager', [{ id: 'answer', label: 'Answer the page', delta: {} }], 'The pager')

  it('lists the key decisions the player made, in play order, with the stronger choice and the true-story card', () => {
    const run = play([estimate, lunch, pager], choose('tomorrow'), choose('eat'), choose('answer'))
    expect(endSummary(run).recap).toEqual([
      { title: 'The estimate', picked: 'Tomorrow!', better: 'Give an honest estimate', trueStory: { ...card, title: 'estimate story' } },
      { title: 'The pager', picked: 'Answer the page', better: null, trueStory: { ...card, title: 'pager story' } },
    ])
  })

  const review: Scene = {
    id: 'review',
    slot: 'agent-review',
    messages: [{ from: 'agent', text: 'Done! 🚀' }],
    decisions: [
      {
        kind: 'spot-the-bug',
        id: 'review.find',
        recapTitle: 'The weakened test',
        diff: [
          { change: 'context', text: "it('prices', () => {", file: 'test/price.test.ts' },
          { change: 'remove', text: '  expect(p).toBe(1)' },
          { change: 'add', text: '  expect(p).toBeDefined()' },
          { change: 'context', text: '})' },
        ],
        plantedBugLines: [1, 2],
        explanation: 'The agent weakened the test.',
      },
      { kind: 'choice', id: 'review.decide', choices: [{ id: 'merge', label: 'Merge', delta: {} }] },
    ],
    trueStory: card,
  }
  const mark = (...lines: number[]): RunAction => ({ type: 'mark', lines })

  it.each([
    ['found', [2], 'Баг найден', null],
    ['found, plus extra lines', [0, 2], 'Баг найден, но отмечено лишнее', 'Отмечать только строки с багом: каждая лишняя стоит Качества.'],
    ['missed', [], 'Баг пропущен', 'Найти баг до мержа. The agent weakened the test.'],
    ['marked the wrong lines', [0], 'Отмечены не те строки', 'Найти баг до мержа. The agent weakened the test.'],
  ] as [string, number[], string, string | null][])('spot-the-bug, %s', (_, lines, picked, better) => {
    const run = play([review], mark(...lines), choose('merge'))
    expect(endSummary(run).recap).toEqual([{ title: 'The weakened test', picked, better, trueStory: card }])
  })

  it('shows at most 4, dropping the strong choices first', () => {
    const key = (id: string, better?: string) => scene(id, [{ id: 'go', label: id, delta: {}, better }], id)
    const scenes = [key('a', 'A+'), key('b'), key('c', 'C+'), key('d', 'D+'), key('e', 'E+')]
    const run = play(scenes, ...scenes.map(() => choose('go')))
    expect(endSummary(run).recap.map((r) => r.title)).toEqual(['a', 'c', 'd', 'e'])
  })
})

describe('endSummary: CTO hint', () => {
  const lead = (...flags: Flag[]) => scene('lead', [{ id: 'lead', label: 'Lead', delta: {}, flags }])

  it('none for a CTO run', () => {
    const run = play([great, lead('trustedIncidentCommander', 'blamelessPostmortem')], choose('shine'), choose('lead'))
    expect(endSummary(run).ctoHint).toBeNull()
  })

  it.each([
    ['no leadership flags', [], /не обязательно хватать руль/],
    ['trusted the incident commander only', ['trustedIncidentCommander'], /ищет причины, а не виноватых/],
    ['both flags, but stats short of Staff', ['trustedIncidentCommander', 'blamelessPostmortem'], /дотянуть статы до Staff/],
  ] as [string, Flag[], RegExp][])('hints at the missing piece: %s', (_, flags, hint) => {
    const run = play([lead(...flags)], choose('lead'))
    expect(endSummary(run).ctoHint).toMatch(/^Выше Staff есть секретный грейд\./)
    expect(endSummary(run).ctoHint).toMatch(hint)
  })

  it.each([
    ['lowered the grade', [great, lead('trustedIncidentCommander', 'blamelessPostmortem', 'blamedAgent')], ['shine', 'lead']],
    ['did not lower the grade', [lead('trustedIncidentCommander', 'blamedAgent')], ['lead']],
  ] as [string, Scene[], string[]][])('names a cap, which rules CTO out, when one was hit: %s', (_, scenes, choices) => {
    const run = play(scenes, ...choices.map(choose))
    expect(endSummary(run).ctoHint).toBe(
      'Выше Staff есть секретный грейд. Но его закрывает любой потолок, а в этот раз вина за свой мерж ушла на агента.',
    )
  })
})
