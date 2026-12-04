import { useEffect, useRef } from 'react'
import type { SpotTheBugDecision } from '../engine/types'
import { DiffView } from './DiffView'
import { prTitle } from './labels'

interface Props {
  decision: SpotTheBugDecision
  /** Lines marked so far (Find step) or the lines the player submitted (afterwards). */
  marked: readonly number[]
  /** The Find step is open: lines are buttons and the footer submits. */
  findActive: boolean
  revealBug: boolean
  coach: boolean
  onToggle: (line: number) => void
  onSubmit: (lines: number[]) => void
  onClose: () => void
}

/** The PR review bottom sheet: a modal dialog, so focus stays inside and Escape closes it. */
export function DiffSheet({ decision, marked, findActive, revealBug, coach, onToggle, onSubmit, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  // No close() on cleanup: its async close event would call onClose after StrictMode's remount.
  // Unmounting removes the dialog from the top layer anyway.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const title = prTitle(decision)
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet-inner">
        <header className="sheet-header">
          <h2 id="sheet-title">{title}</h2>
          <button type="button" className="sheet-x" aria-label="Закрыть" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="sheet-body">
          <p className="hint">
            {findActive
              ? 'Отметь строки с багом — каждая лишняя снижает оценку. Или нажми «Проблем не вижу».'
              : 'Только просмотр.'}
          </p>
          <DiffView
            decision={decision}
            marked={marked}
            onToggle={findActive ? onToggle : undefined}
            revealBug={revealBug}
            coach={findActive && coach}
          />
        </div>
        <footer className="sheet-footer">
          {findActive ? (
            <div className="two-buttons">
              <button type="button" className="btn" onClick={() => onSubmit([])}>
                Проблем не вижу
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={marked.length === 0}
                onClick={() => onSubmit([...marked])}
              >
                🐞 Это баг{marked.length ? ` (${marked.length})` : ''}
              </button>
            </div>
          ) : (
            <button type="button" className="btn" onClick={onClose}>
              Закрыть
            </button>
          )}
        </footer>
      </div>
    </dialog>
  )
}
