import { describe, expect, it } from 'vitest'
import type { Scene } from '../engine/types'
import { sideChannels } from './sideChannels'
import type { SideChannel } from './sideTypes'
import { validateSideChannels } from './validateSideChannels'
import { workday as realWorkday } from './workday'

function scene(id: string, extra: Partial<Scene> = {}): Scene {
  return {
    id,
    slot: 'estimate',
    messages: [{ from: 'manager', text: 'Hello' }],
    decisions: [],
    trueStory: { title: 'Real incident', url: 'https://example.com', text: 'What happened.' },
    ...extra,
  }
}

const workday = [scene('estimate'), scene('outage', { slot: 'incident' })]

function channel(id: string, extra: Partial<SideChannel> = {}): SideChannel {
  return {
    id,
    kind: 'channel',
    title: `# ${id}`,
    topic: 'Topic',
    messages: [{ from: 'lena', text: 'Привет' }],
    ...extra,
  }
}

describe('validateSideChannels', () => {
  it('finds no problems in the real side channels', () => {
    expect(validateSideChannels(sideChannels, realWorkday)).toEqual([])
  })

  it('finds no problems in well-formed channels', () => {
    const channels = [
      channel('offtop', { unread: 1 }),
      channel('incidents', { live: [{ afterScene: 'outage', messages: [{ from: 'alerts', text: '🔴' }] }] }),
      channel('dm-manager', { kind: 'dm', title: 'Ольга', with: 'manager' }),
    ]
    expect(validateSideChannels(channels, workday)).toEqual([])
  })

  it('reports live messages after a scene the workday does not have', () => {
    const channels = [channel('incidents', { live: [{ afterScene: 'nope', messages: [{ from: 'alerts', text: '🔴' }] }] })]
    expect(validateSideChannels(channels, workday)).toEqual([
      'channel incidents: live messages after scene nope, which is not in the workday',
    ])
  })

  it('reports live messages after a consequence scene, which some runs skip', () => {
    const withConsequence = [...workday, scene('fallout', { slot: 'consequence', onlyIf: 'mergedBadPR' })]
    const channels = [channel('incidents', { live: [{ afterScene: 'fallout', messages: [{ from: 'alerts', text: '🔴' }] }] })]
    expect(validateSideChannels(channels, withConsequence)).toEqual([
      'channel incidents: live messages after consequence scene fallout, which some runs skip',
    ])
  })

  it('reports duplicate ids, an empty history and blank messages', () => {
    const channels = [
      channel('offtop', { messages: [] }),
      channel('offtop', { live: [{ afterScene: 'outage', messages: [{ from: 'lena', text: ' ' }] }] }),
      channel('releases', { messages: [{ from: 'deploy', text: '' }] }),
    ]
    expect(validateSideChannels(channels, workday)).toEqual([
      'channel offtop: has no messages',
      'channel offtop: duplicate channel id',
      'channel offtop: live message 0 after outage is empty',
      'channel releases: message 0 is empty',
    ])
  })

  it('reports an unread count beyond the history and a DM with nobody', () => {
    const channels = [channel('offtop', { unread: 2 }), channel('dm-manager', { kind: 'dm', title: 'Ольга' })]
    expect(validateSideChannels(channels, workday)).toEqual([
      'channel offtop: unread 2 is outside 0–1',
      'channel dm-manager: a DM needs who it is with',
    ])
  })
})
