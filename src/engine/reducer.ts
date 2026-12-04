import { STATS } from './types'
import type {
  Decision,
  Delta,
  Flag,
  Flags,
  GameAction,
  GameState,
  HistoryEntry,
  Scene,
  Stats,
  Workday,
} from './types'

export const START_STATS: Stats = { quality: 50, velocity: 50, trust: 50, energy: 70 }
/** Energy lost once per finished scene (a two-step agent review drains once). */
export const ENERGY_DRAIN_PER_SCENE = 1

/** Spot-the-bug Find step Quality deltas (ADR 0005). Quality only. */
export const FIND_QUALITY_DELTA = { found: 8, perExtraLine: 2, missed: -6 }

/** Quality delta for marking `lines` in a diff whose planted bug spans `plantedBugLines`. */
function findQuality(lines: number[], plantedBugLines: number[]): { found: boolean; quality: number } {
  const marked = new Set(lines)
  const found = plantedBugLines.some((l) => marked.has(l))
  if (!found) return { found, quality: FIND_QUALITY_DELTA.missed }
  const extra = [...marked].filter((l) => !plantedBugLines.includes(l)).length
  const quality = Math.max(FIND_QUALITY_DELTA.found - FIND_QUALITY_DELTA.perExtraLine * extra, FIND_QUALITY_DELTA.missed)
  return { found, quality }
}

/** First scene at or after `from` whose condition is met; workday.length if none. */
function nextSceneIndex(workday: Workday, from: number, flags: Flags): number {
  let i = from
  while (i < workday.length && workday[i].onlyIf && !flags[workday[i].onlyIf!]) i++
  return i
}

export function initialState(workday: Workday): GameState {
  return {
    workday,
    sceneIndex: nextSceneIndex(workday, 0, {}),
    decisionIndex: 0,
    stats: { ...START_STATS },
    flags: {},
    history: [],
  }
}

const clamp = (n: number) => Math.max(0, Math.min(100, n))

function applyDelta(stats: Stats, delta: Delta): Stats {
  const next = { ...stats }
  for (const s of STATS) next[s] = clamp(next[s] + (delta[s] ?? 0))
  return next
}

/** Applies a resolved decision and advances to the next decision or scene. */
function resolveDecision(
  state: GameState,
  entry: Omit<HistoryEntry, 'sceneId' | 'decisionId'>,
  newFlags: Flag[] = [],
): GameState {
  const scene = state.workday[state.sceneIndex]
  const decision = scene.decisions[state.decisionIndex]
  const sceneFinished = state.decisionIndex === scene.decisions.length - 1

  const delta: Delta = { ...entry.delta }
  if (sceneFinished) delta.energy = (delta.energy ?? 0) - ENERGY_DRAIN_PER_SCENE

  const stats = applyDelta(state.stats, delta)
  const flags = { ...state.flags }
  for (const f of newFlags) flags[f] = true
  if (stats.energy === 0) flags.burnedOut = true

  return {
    ...state,
    stats,
    flags,
    sceneIndex: sceneFinished ? nextSceneIndex(state.workday, state.sceneIndex + 1, flags) : state.sceneIndex,
    decisionIndex: sceneFinished ? 0 : state.decisionIndex + 1,
    history: [...state.history, { ...entry, sceneId: scene.id, decisionId: decision.id, delta }],
  }
}

/** The scene being played, or null when the run is over. */
export function currentScene(state: GameState): Scene | null {
  return state.workday[state.sceneIndex] ?? null
}

/** The decision awaiting the player, or null when the run is over. */
export function currentDecision(state: GameState): Decision | null {
  return currentScene(state)?.decisions[state.decisionIndex] ?? null
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'choose': {
      const decision = currentDecision(state)
      if (decision?.kind !== 'choice') return state
      const choice = decision.choices.find((c) => c.id === action.choiceId)
      if (!choice) return state
      return resolveDecision(state, { choiceId: choice.id, delta: choice.delta }, choice.flags)
    }
    case 'mark': {
      const decision = currentDecision(state)
      if (decision?.kind !== 'spot-the-bug') return state
      const { found, quality } = findQuality(action.lines, decision.plantedBugLines)
      return resolveDecision(state, { marked: action.lines, found, delta: { quality } })
    }
    case 'restart':
      return initialState(state.workday)
    default:
      return state
  }
}
