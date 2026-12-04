// Scene schema and game state. Vocabulary follows GLOSSARY.md.

export const STATS = ['quality', 'velocity', 'trust', 'energy'] as const
export type Stat = (typeof STATS)[number]
export type Stats = Record<Stat, number>

/** The change a choice applies to stats. Missing stats are unchanged. */
export type Delta = Partial<Record<Stat, number>>

export const FLAGS = [
  'overpromised',
  'mergedBadPR',
  'approvedRmRf',
  'agentUnsupervised',
  'trustedIncidentCommander',
  'tookOverIncident',
  'blamedAgent',
  'blamelessPostmortem',
  /** Set by the engine when Energy reaches 0. */
  'burnedOut',
] as const
export type Flag = (typeof FLAGS)[number]
export type Flags = Partial<Record<Flag, true>>

export const GRADES = ['Junior', 'Middle', 'Senior', 'Staff', 'CTO'] as const
export type Grade = (typeof GRADES)[number]

export type SlotType =
  | 'estimate'
  | 'agent-review'
  | 'scope'
  | 'evening'
  | 'incident'
  | 'consequence'
  | 'postmortem'

export type Sender = 'manager' | 'agent' | 'teammate' | 'alerts' | 'ceo' | 'you'

export interface Message {
  from: Sender
  text: string
}

export interface Choice {
  id: string
  label: string
  delta: Delta
  flags?: Flag[]
}

/** A plain decision: pick one choice. */
export interface ChoiceDecision {
  kind: 'choice'
  id: string
  prompt?: string
  choices: Choice[]
}

export interface DiffLine {
  change: 'add' | 'remove' | 'context'
  text: string
}

/** Spot-the-bug step 1 (Find): mark the planted bug's line(s), or "no problem" (mark nothing). */
export interface SpotTheBugDecision {
  kind: 'spot-the-bug'
  id: string
  diff: DiffLine[]
  /** Indexes into `diff`. Marking any one of them counts as found. */
  plantedBugLines: number[]
}

export type Decision = ChoiceDecision | SpotTheBugDecision

export interface TrueStoryCard {
  title: string
  url: string
}

export interface Scene {
  id: string
  slot: SlotType
  /** Consequence scene: shown only when this flag is set. */
  onlyIf?: Flag
  messages: Message[]
  decisions: Decision[]
  trueStory: TrueStoryCard
}

export type Workday = Scene[]

export interface HistoryEntry {
  sceneId: string
  decisionId: string
  /** Set for a choice decision. */
  choiceId?: string
  /** Set for a spot-the-bug decision. */
  marked?: number[]
  found?: boolean
  delta: Delta
}

export interface GameState {
  workday: Workday
  /** Index of the current scene; equals workday.length when the run is over. */
  sceneIndex: number
  decisionIndex: number
  stats: Stats
  flags: Flags
  history: HistoryEntry[]
}

export type GameAction =
  | { type: 'choose'; choiceId: string }
  | { type: 'mark'; lines: number[] }
  | { type: 'restart' }
