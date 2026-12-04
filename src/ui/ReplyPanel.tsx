import type { CSSProperties } from 'react'
import type { Decision, Scene } from '../engine/types'
import { deltaEntries, STAT_LABELS } from './labels'

interface Props {
  scene: Scene
  decision: Decision
  onChoose: (choiceId: string) => void
  onOpenFind: () => void
  style?: CSSProperties
  className?: string
}

/** The reply buttons under the chat for the decision awaiting the player. */
export function ReplyPanel({ scene, decision, onChoose, onOpenFind, style, className = '' }: Props) {
  if (decision.kind === 'spot-the-bug') {
    return (
      <div className={`replies ${className}`} style={style}>
        <button type="button" className="btn btn-primary" onClick={onOpenFind}>
          Открыть PR на ревью
        </button>
      </div>
    )
  }

  // In an agent review every Decide choice is a trade-off, so it shows ▲/▼ per stat (ADR 0005).
  const showTradeOffs = scene.slot === 'agent-review'
  return (
    <div className={`replies ${className}`} style={style} role="group" aria-labelledby="replies-label">
      <p id="replies-label" className="replies-label">
        {decision.prompt ?? 'Твой ответ:'}
      </p>
      {decision.choices.map((c) => (
        <button type="button" key={c.id} className="btn reply" onClick={() => onChoose(c.id)}>
          {c.label}
          {showTradeOffs && deltaEntries(c.delta).length > 0 ? (
            <small className="trade-offs">
              {deltaEntries(c.delta).map(([s, d], i) => (
                <span key={s} className={d > 0 ? 'pos' : 'neg'}>
                  {i > 0 ? ' · ' : ''}
                  {d > 0 ? '▲' : '▼'} {STAT_LABELS[s]}
                </span>
              ))}
            </small>
          ) : null}
        </button>
      ))}
    </div>
  )
}
