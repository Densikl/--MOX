import { applyDelta, START_STATS } from '../engine/reducer'
import { STATS } from '../engine/types'
import type { Delta, GameState, HistoryEntry, Stats } from '../engine/types'

export interface VisibleStats {
  /** Stats as the stats bar shows them. */
  stats: Stats
  /** The delta to flash for the latest decision, or null. */
  flash: Delta | null
}

const isFind = (h: HistoryEntry) => h.marked !== undefined

/**
 * What the stats bar shows for the current state.
 *
 * The engine applies the spot-the-bug Find result at once, but ADR 0005 reveals it only at
 * the end of the scene. So a Find entry of the unfinished current scene is held back, and it
 * flashes together with the decision that finishes the scene.
 */
export function visibleStats(state: GameState): VisibleStats {
  const scene = state.workday[state.sceneIndex]
  const sceneUnfinished = scene !== undefined && state.decisionIndex > 0
  const hidden = (h: HistoryEntry) => sceneUnfinished && h.sceneId === scene.id && isFind(h)

  // Replays the history the way the engine applies it, so the result matches state.stats once nothing is hidden.
  let stats = { ...START_STATS }
  for (const h of state.history) if (!hidden(h)) stats = applyDelta(stats, h.delta)

  const last = state.history.at(-1)
  if (!last || hidden(last)) return { stats, flash: null }

  // A decision that finishes its scene also flashes the Find results held back until now.
  let flash: Delta = { ...last.delta }
  const finishesScene = !(sceneUnfinished && last.sceneId === scene.id)
  if (finishesScene) {
    for (let i = state.history.length - 2; i >= 0 && state.history[i].sceneId === last.sceneId; i--) {
      if (isFind(state.history[i])) flash = addDeltas(flash, state.history[i].delta)
    }
  }
  return { stats, flash }
}

function addDeltas(a: Delta, b: Delta): Delta {
  const sum: Delta = { ...a }
  for (const s of STATS) if (b[s] !== undefined) sum[s] = (sum[s] ?? 0) + b[s]
  return sum
}
