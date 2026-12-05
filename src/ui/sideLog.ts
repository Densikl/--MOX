import type { SideChannel, SideMessage } from '../content/sideTypes'
import type { RunState } from '../engine/types'

/** A side channel's messages at this point in the run: its history, plus live messages for every scene reached so far. */
export function sideMessages(channel: SideChannel, run: RunState): SideMessage[] {
  const reached = (sceneId: string) => {
    const index = run.workday.findIndex((s) => s.id === sceneId)
    return index !== -1 && index <= run.sceneIndex
  }
  return [...channel.messages, ...(channel.live ?? []).filter((l) => reached(l.afterScene)).flatMap((l) => l.messages)]
}
