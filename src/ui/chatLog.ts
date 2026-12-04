import type { GameState, Sender, SpotTheBugDecision, TrueStoryCard } from '../engine/types'

/** One item in the messenger chat, derived from the game state. */
export type ChatItem =
  | { kind: 'message'; key: string; from: Sender; text: string }
  | { kind: 'pr'; key: string; decision: SpotTheBugDecision }
  | {
      kind: 'reveal'
      key: string
      decision: SpotTheBugDecision
      marked: number[]
      found: boolean
      /** Marked lines that are not part of the planted bug. */
      extraMarked: number
      quality: number
    }
  | { kind: 'trueStory'; key: string; card: TrueStoryCard }

/** The agent's comment when the player marks half the diff or more (ADR 0005). */
export const HALF_DIFF_MARKED_COMMENT = 'Отмечена половина diff 🙃 Так что именно не так? Ладно, разберёмся.'

/** The player's chat reply after the Find step. */
function findReply(decision: SpotTheBugDecision, marked: number[]): string {
  if (marked.length === 0) return '👍 Проблем не вижу'
  const lines = [...marked].sort((a, b) => a - b).map((i) => '`' + decision.diff[i].text.trim() + '`')
  return ['🐞 Подозреваю:', ...lines].join('\n')
}

/** The whole chat so far: every visited scene's messages, the player's replies and the end-of-scene cards. */
export function buildChat(state: GameState): ChatItem[] {
  const items: ChatItem[] = []
  const lastScene = Math.min(state.sceneIndex, state.workday.length - 1)

  for (let s = 0; s <= lastScene; s++) {
    const scene = state.workday[s]
    const entries = state.history.filter((h) => h.sceneId === scene.id)
    if (entries.length === 0 && s !== state.sceneIndex) continue // skipped consequence scene

    scene.messages.forEach((m, i) => items.push({ kind: 'message', key: `${scene.id}/m${i}`, ...m }))

    let reveal: ChatItem | null = null
    scene.decisions.forEach((decision, d) => {
      const key = `${scene.id}/${decision.id}`
      if (decision.kind === 'spot-the-bug') items.push({ kind: 'pr', key, decision })
      const entry = entries[d]
      if (!entry) return
      if (decision.kind === 'choice') {
        const choice = decision.choices.find((c) => c.id === entry.choiceId)!
        items.push({ kind: 'message', key: `${key}/you`, from: 'you', text: choice.label })
        choice.replies?.forEach((m, i) => items.push({ kind: 'message', key: `${key}/r${i}`, ...m }))
      } else {
        const marked = entry.marked ?? []
        items.push({ kind: 'message', key: `${key}/you`, from: 'you', text: findReply(decision, marked) })
        if (marked.length >= decision.diff.length / 2) {
          items.push({ kind: 'message', key: `${key}/half-diff`, from: 'agent', text: HALF_DIFF_MARKED_COMMENT })
        }
        // Revealed only at the end of the scene (ADR 0005), so the player decides on their own judgement.
        reveal = {
          kind: 'reveal',
          key: `${key}/reveal`,
          decision,
          marked,
          found: entry.found ?? false,
          extraMarked: marked.filter((l) => !decision.plantedBugLines.includes(l)).length,
          quality: entry.delta.quality ?? 0,
        }
      }
    })

    if (entries.length === scene.decisions.length) {
      if (reveal) items.push(reveal)
      items.push({ kind: 'trueStory', key: `${scene.id}/story`, card: scene.trueStory })
    }
  }
  return items
}
