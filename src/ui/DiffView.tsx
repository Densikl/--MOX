import type { SpotTheBugDecision } from '../engine/types'

interface Props {
  decision: SpotTheBugDecision
  marked: readonly number[]
  /** Lines are buttons the player can mark (the Find step). */
  onToggle?: (line: number) => void
  /** Outline the planted bug (the scene is over). */
  revealBug?: boolean
  /** Show the one-time coach mark on the first changed line. */
  coach?: boolean
  /** Show only the first lines, for the preview in the chat. */
  previewLines?: number
}

const SIGN = { add: '+', remove: '−', context: ' ' } as const
const SPOKEN = { add: 'добавлено: ', remove: 'удалено: ', context: '' } as const

export function DiffView({ decision, marked, onToggle, revealBug, coach, previewLines }: Props) {
  const lines = previewLines ? decision.diff.slice(0, previewLines) : decision.diff
  const firstChange = decision.diff.findIndex((l) => l.change !== 'context')

  return (
    <span className={`diff ${previewLines ? 'diff-preview' : ''}`}>
      {lines.map((line, i) => {
        const isMarked = marked.includes(i)
        const cls = [
          'ln',
          `ln-${line.change}`,
          isMarked ? 'ln-marked' : '',
          revealBug && decision.plantedBugLines.includes(i) ? 'ln-planted' : '',
        ].join(' ')
        const inner = (
          <>
            <span className="ln-sign" aria-hidden="true">
              {SIGN[line.change]}
            </span>
            <span className="ln-code">
              <span className="sr-only">{SPOKEN[line.change]}</span>
              {line.text}
            </span>
            <span className="ln-mark" aria-hidden="true">
              {isMarked ? '🐞' : ''}
            </span>
          </>
        )
        return (
          <span key={i} className="ln-wrap">
            {line.file ? <span className="diff-file">{line.file}</span> : null}
            {onToggle ? (
              <button
                type="button"
                className={`${cls} ${coach && i === firstChange ? 'ln-coach' : ''}`}
                aria-pressed={isMarked}
                onClick={() => onToggle(i)}
              >
                {inner}
                {coach && i === firstChange ? (
                  <span className="coach" aria-hidden="true">
                    👆 Нажми на строку, которой не доверяешь
                  </span>
                ) : null}
              </button>
            ) : (
              <span className={cls}>{inner}</span>
            )}
          </span>
        )
      })}
    </span>
  )
}
