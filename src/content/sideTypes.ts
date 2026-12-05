import type { Sender } from '../engine/types'

/** Side-channel authors: the cast, plus colleagues and bots who only post outside `# team-checkout`. */
export type Author = Sender | 'deploy' | 'lena' | 'petya'

export interface SideMessage {
  from: Author
  text: string
}

/**
 * Live messages: they appear as soon as the run reaches a scene, before the player decides anything there.
 * So they must not depend on the player's choices, nor hint at the answer.
 */
export interface LiveMessages {
  /** Scene id from the workday. */
  onScene: string
  messages: SideMessage[]
}

/**
 * A read-only channel or DM in the desktop sidebar (DEN-22).
 * Static flavour, apart from the scene graph: it can never change stats, flags or the grade.
 */
export interface SideChannel {
  id: string
  kind: 'channel' | 'dm'
  /** Channel name ("# offtop"); for a DM, the person it is with. */
  title: string
  /** For a DM: who the player talks to. */
  with?: Sender
  /** Header line under the title. */
  topic: string
  /** The history before the run starts. */
  messages: SideMessage[]
  /** How many of the last history messages start unread. */
  unread?: number
  live?: LiveMessages[]
}
