import { sideChannels } from '../content/sideChannels'
import type { Sender } from '../engine/types'
import { CHANNEL_NAME, MESSENGER_NAME, plural, RUN_CHANNEL_ID, SENDERS } from './labels'

interface SidebarItem {
  id: string
  label: string
}

/** The game's channel among the side channels, so the frame reads as a work messenger. */
const CHANNELS: SidebarItem[] = [
  ...sideChannels.filter((c) => c.kind === 'channel').map((c) => ({ id: c.id, label: c.title })),
  { id: RUN_CHANNEL_ID, label: CHANNEL_NAME },
]
const DIRECT: SidebarItem[] = sideChannels
  .filter((c) => c.kind === 'dm')
  .map((c) => ({ id: c.id, label: c.with ? `${SENDERS[c.with].avatar} ${SENDERS[c.with].short}` : c.title }))
/** The CEO only drops in during the outage, so isn't listed. */
const MEMBERS: Sender[] = ['manager', 'teammate', 'agent', 'alerts', 'you']

interface SidebarProps {
  /** The open channel or DM; null when none is (the end screen). */
  active: string | null
  /** Unread messages per side channel id. */
  unread: Readonly<Record<string, number>>
  onOpen: (id: string) => void
}

/**
 * Messenger chrome for the desktop layout: the channel list beside the chat (DEN-19).
 * Every item opens its channel or DM (DEN-22); phones hide the list with CSS.
 */
export function Sidebar({ active, unread, onOpen }: SidebarProps) {
  const list = (items: SidebarItem[]) => (
    <ul className="side-list">
      {items.map(({ id, label }) => {
        const count = unread[id] ?? 0
        return (
          <li key={id}>
            <button
              type="button"
              className={`side-item ${count > 0 ? 'side-unread' : ''}`}
              aria-current={id === active ? 'page' : undefined}
              onClick={() => onOpen(id)}
            >
              <span className="side-label">{label}</span>
              {count > 0 ? (
                <span className="side-badge">
                  {count}
                  <span className="sr-only"> {plural(count, ['непрочитанное', 'непрочитанных', 'непрочитанных'])}</span>
                </span>
              ) : null}
            </button>
          </li>
        )
      })}
    </ul>
  )

  return (
    <nav className="side" aria-label={MESSENGER_NAME}>
      <p className="side-brand" aria-hidden="true">
        <span className="side-logo">●</span> {MESSENGER_NAME}
      </p>
      <h2 className="side-heading">Каналы</h2>
      {list(CHANNELS)}
      <h2 className="side-heading">Личные сообщения</h2>
      {list(DIRECT)}
      <p className="side-you">
        {SENDERS.you.avatar} {SENDERS.you.name} <span className="side-online">● в сети</span>
      </p>
    </nav>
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
