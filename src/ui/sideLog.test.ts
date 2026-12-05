import { describe, expect, it } from 'vitest'
import type { SideChannel } from '../content/sideTypes'
import { initialState, runReducer } from '../engine/reducer'
import type { Scene, Workday } from '../engine/types'
import { sideMessages } from './sideLog'

function scene(id: string, extra: Partial<Scene> = {}): Scene {
  return {
    id,
    slot: 'estimate',
    messages: [{ from: 'manager', text: `${id} starts` }],
    decisions: [
      {
        kind: 'choice',
        id: `${id}.decide`,
        choices: [
          { id: 'a', label: 'A', delta: { quality: 5 } },
          { id: 'b', label: 'B', delta: { velocity: 5 }, flags: ['mergedBadPR'] },
        ],
      },
    ],
    trueStory: { title: 'Real incident', url: 'https://example.com', text: 'What happened.' },
    ...extra,
  }
}

const workday: Workday = [scene('morning'), scene('outage', { slot: 'incident' }), scene('postmortem', { slot: 'postmortem' })]

const incidents: SideChannel = {
  id: 'incidents',
  kind: 'channel',
  title: '# incidents',
  topic: 'Алерты',
  messages: [{ from: 'alerts', text: 'Old alert' }],
  live: [
    { afterScene: 'outage', messages: [{ from: 'alerts', text: 'Outage alert' }] },
    { afterScene: 'postmortem', messages: [{ from: 'teammate', text: 'Postmortem link' }] },
  ],
}

/** The run after picking choice `a` in the first `scenes` scenes. */
const after = (scenes: number) =>
  Array.from({ length: scenes }).reduce(
    (state: ReturnType<typeof initialState>) => runReducer(state, { type: 'choose', choiceId: 'a' }),
    initialState(workday),
  )

const texts = (channel: SideChannel, scenes: number) => sideMessages(channel, after(scenes)).map((m) => m.text)

describe('sideMessages', () => {
  it('shows only the history before the triggering scene is reached', () => {
    expect(texts(incidents, 0)).toEqual(['Old alert'])
  })

  it('adds live messages once the run reaches their scene, and keeps them after', () => {
    expect(texts(incidents, 1)).toEqual(['Old alert', 'Outage alert'])
    expect(texts(incidents, 2)).toEqual(['Old alert', 'Outage alert', 'Postmortem link'])
  })

  it('keeps every live message once the run is over', () => {
    expect(texts(incidents, 3)).toEqual(['Old alert', 'Outage alert', 'Postmortem link'])
  })

  it('drops live messages again after a restart', () => {
    const restarted = runReducer(after(2), { type: 'restart' })
    expect(sideMessages(incidents, restarted).map((m) => m.text)).toEqual(['Old alert'])
  })
})
