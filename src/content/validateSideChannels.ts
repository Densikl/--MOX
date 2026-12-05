import type { Workday } from '../engine/types'
import type { SideChannel } from './sideTypes'

/** Every problem found in the sidebar's side channels, as readable lines; empty when the content is valid. */
export function validateSideChannels(channels: readonly SideChannel[], workday: Workday): string[] {
  const problems: string[] = []
  const scenes = new Map(workday.map((s) => [s.id, s]))

  const ids = new Set<string>()

  for (const channel of channels) {
    const report = (problem: string) => problems.push(`channel ${channel.id}: ${problem}`)

    if (ids.has(channel.id)) report('duplicate channel id')
    ids.add(channel.id)

    if (channel.messages.length === 0) report('has no messages')
    channel.messages.forEach((m, i) => {
      if (!m.text.trim()) report(`message ${i} is empty`)
    })
    const { unread = 0 } = channel
    if (!Number.isInteger(unread) || unread < 0 || unread > channel.messages.length) {
      report(`unread ${unread} is outside 0–${channel.messages.length}`)
    }
    if (channel.kind === 'dm' && !channel.with) report('a DM needs who it is with')

    for (const live of channel.live ?? []) {
      const scene = scenes.get(live.onScene)
      if (!scene) report(`live messages on scene ${live.onScene}, which is not in the workday`)
      else if (scene.onlyIf) report(`live messages on consequence scene ${scene.id}, which some runs skip`)
      live.messages.forEach((m, i) => {
        if (!m.text.trim()) report(`live message ${i} on ${live.onScene} is empty`)
      })
    }
  }

  return problems
}
