import { STATS } from '../engine/types'
import type { Delta, Stats } from '../engine/types'
import { deltaEntries, signed, STAT_LABELS } from './labels'

interface Props {
  stats: Stats
  flash: Delta | null
  /** Changes on every decision, so the flash animation replays. */
  flashKey: number
}

export function StatsBar({ stats, flash, flashKey }: Props) {
  const changes = flash ? deltaEntries(flash) : []
  return (
    <div className="stats">
      {STATS.map((s) => {
        const d = flash?.[s]
        return (
          <div className="stat" key={s}>
            <span className="stat-label">{STAT_LABELS[s]}</span>
            {d ? (
              <span key={flashKey} className={`stat-delta ${d > 0 ? 'pos' : 'neg'}`} aria-hidden="true">
                {signed(d)}
              </span>
            ) : null}
            <div
              className="stat-bar"
              role="meter"
              aria-label={STAT_LABELS[s]}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stats[s]}
            >
              <div style={{ width: `${stats[s]}%` }} />
            </div>
          </div>
        )
      })}
      <p className="sr-only" aria-live="polite">
        {changes.map(([s, d]) => `${STAT_LABELS[s]} ${signed(d)}`).join(', ')}
      </p>
    </div>
  )
}
