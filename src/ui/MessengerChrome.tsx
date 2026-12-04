import type { Sender } from '../engine/types'
import { CHANNEL_NAME, MESSENGER_NAME, SENDERS } from './labels'

/** The game's channel among made-up neighbours, so the frame reads as a work messenger. */
const CHANNELS = ['# incidents', '# offtop', '# releases', CHANNEL_NAME]
const DIRECT: Sender[] = ['manager', 'teammate', 'agent']
/** The CEO only drops in during the outage, so isn't listed. */
const MEMBERS: Sender[] = ['manager', 'teammate', 'agent', 'alerts', 'you']

/**
 * Messenger chrome for the desktop layout: a channel list around the chat (DEN-19).
 * Pure decoration with nothing to click, so it is hidden from assistive tech; phones hide it with CSS.
 */
export function Sidebar() {
  return (
    <div className="side" aria-hidden="true">
      <p className="side-brand">
        <span className="side-logo">●</span> {MESSENGER_NAME}
      </p>
      <p className="side-heading">Каналы</p>
      <ul className="side-list">
        {CHANNELS.map((c) => (
          <li key={c} className={c === CHANNEL_NAME ? 'side-active' : undefined}>
            {c}
          </li>
        ))}
      </ul>
      <p className="side-heading">Личные сообщения</p>
      <ul className="side-list">
        {DIRECT.map((s) => (
          <li key={s}>
            {SENDERS[s].avatar} {SENDERS[s].short}
          </li>
        ))}
      </ul>
      <p className="side-you">
        {SENDERS.you.avatar} {SENDERS.you.name} <span className="side-online">● в сети</span>
      </p>
    </div>
  )
}

/** Who is in the channel, shown under the stats in the desktop side panel. */
export function Members() {
  return (
    <div className="members" aria-hidden="true">
      <p className="side-heading">Участники</p>
      <ul className="side-list">
        {MEMBERS.map((s) => (
          <li key={s}>
            {SENDERS[s].avatar} {SENDERS[s].name}
          </li>
        ))}
      </ul>
    </div>
  )
}
