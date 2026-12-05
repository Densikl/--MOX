import { STATS } from '../engine/types'
import type { Author, SideChannel } from '../content/sideTypes'
import type { Delta, DiffLine, SpotTheBugDecision, Stat } from '../engine/types'

/** The made-up messenger (ADR 0005: no imitation of a real product). */
export const MESSENGER_NAME = 'Пипуп'
export const CHANNEL_NAME = '# team-checkout'
/** Sidebar id of the run's channel; every other id is a side channel. */
export const RUN_CHANNEL_ID = 'team-checkout'

/** "How this was made" links on the end screen. */
export const REPO_URL = 'https://github.com/Densikl/--MOX'
export const WORKLOG_URL = `${REPO_URL}/blob/main/AI_WORKLOG.md`

/**
 * How each author appears in the chat; `short` is the name in the desktop DM list. Name colours keep 4.5:1 contrast on a white bubble.
 * The cast are the run's senders; the rest only post in the side channels (DEN-22).
 */
export const SENDERS: Record<Author, { name: string; short: string; avatar: string; color: string }> = {
  manager: { name: 'Ольга · менеджер', short: 'Ольга', avatar: '👩‍💼', color: '#be185d' },
  agent: { name: 'Шустрик · агент', short: 'Шустрик', avatar: '🤖', color: '#0e7490' },
  teammate: { name: 'Миша · сеньор', short: 'Миша', avatar: '🧔', color: '#6d28d9' },
  alerts: { name: 'Алерты', short: 'Алерты', avatar: '🚨', color: '#b45309' },
  ceo: { name: 'Гендир', short: 'Гендир', avatar: '👔', color: '#374151' },
  you: { name: 'Вы', short: 'Вы', avatar: '🧑‍💻', color: '#4338ca' },
  deploy: { name: 'Деплой-бот', short: 'Деплой-бот', avatar: '🚢', color: '#047857' },
  lena: { name: 'Лена · дизайн', short: 'Лена', avatar: '🎨', color: '#c2410c' },
  petya: { name: 'Петя · поддержка', short: 'Петя', avatar: '🎧', color: '#1d4ed8' },
}

/** How a side channel is named in the sidebar and its header: a DM gets the person's avatar. */
export function sideTitle(channel: SideChannel): string {
  return channel.with ? `${SENDERS[channel.with].avatar} ${channel.title}` : channel.title
}

export const STAT_LABELS: Record<Stat, string> = {
  quality: 'Качество',
  velocity: 'Скорость',
  trust: 'Доверие',
  energy: 'Энергия',
}

/** The non-zero stat changes of a delta, in stat order. */
export function deltaEntries(delta: Delta): [Stat, number][] {
  return STATS.filter((s) => delta[s]).map((s) => [s, delta[s]!])
}

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

export const prTitle = (decision: SpotTheBugDecision) => decision.title ?? 'Пулл-реквест'

/** The gutter sign of a diff line. */
export const DIFF_SIGN: Record<DiffLine['change'], string> = { add: '+', remove: '−', context: ' ' }

/** Russian plural: plural(2, ['файл', 'файла', 'файлов']) → 'файла'. */
export function plural(n: number, [one, few, many]: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}
