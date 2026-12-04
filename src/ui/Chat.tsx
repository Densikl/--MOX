import type { CSSProperties, ReactNode } from 'react'
import type { Sender, SpotTheBugDecision } from '../engine/types'
import type { ChatItem } from './chatLog'
import { DiffView } from './DiffView'
import { SENDERS, signed } from './labels'

interface Props {
  items: ChatItem[]
  /** Index of the first item not seen before; new items fade in one after another. */
  firstNew: number
  /** Gap between new items, in ms. */
  stagger: number
  /** The spot-the-bug decision whose Find step is open, if any. */
  activeFindId: string | null
  /** Lines marked in the open Find step. */
  pendingMarks: readonly number[]
  onOpenPr: (decision: SpotTheBugDecision) => void
}

/** Renders `code` spans for backticks; newlines are kept by CSS. */
function richText(text: string): ReactNode[] {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}

export function Chat({ items, firstNew, stagger, activeFindId, pendingMarks, onOpenPr }: Props) {
  const revealed = new Map<string, number[]>()
  for (const item of items) if (item.kind === 'reveal') revealed.set(item.decision.id, item.marked)

  return (
    <ol className="chat-list">
      {items.map((item, i) => {
        const style: CSSProperties | undefined =
          i >= firstNew ? { animationDelay: `${(i - firstNew) * stagger}ms` } : undefined
        const cls = i >= firstNew ? 'enter' : ''
        switch (item.kind) {
          case 'message':
            return (
              <li key={item.key} className={cls} style={style}>
                <Bubble from={item.from}>{richText(item.text)}</Bubble>
              </li>
            )
          case 'pr': {
            const active = activeFindId === item.decision.id
            const marks = active ? pendingMarks : (revealed.get(item.decision.id) ?? [])
            return (
              <li key={item.key} className={cls} style={style}>
                <Bubble from="agent" wide>
                  <PrPreview
                    decision={item.decision}
                    marked={marks}
                    revealBug={revealed.has(item.decision.id)}
                    cta={active ? 'Открыть на ревью ▸' : 'Посмотреть diff ▸'}
                    onOpen={() => onOpenPr(item.decision)}
                  />
                </Bubble>
              </li>
            )
          }
          case 'reveal':
            return (
              <li key={item.key} className={`system ${cls}`} style={style}>
                <Reveal item={item} />
              </li>
            )
          case 'trueStory':
            return (
              <li key={item.key} className={`system ${cls}`} style={style}>
                <aside className="card story" aria-label="Основано на реальных событиях">
                  <p className="card-kicker">Основано на реальных событиях</p>
                  {item.card.text ? <p>{item.card.text}</p> : null}
                  <a href={item.card.url} target="_blank" rel="noopener noreferrer">
                    {item.card.title} ↗
                  </a>
                </aside>
              </li>
            )
        }
      })}
    </ol>
  )
}

function Bubble({ from, wide, children }: { from: Sender; wide?: boolean; children: ReactNode }) {
  const sender = SENDERS[from]
  const mine = from === 'you'
  return (
    <div className={`msg ${mine ? 'msg-mine' : ''}`}>
      {mine ? null : (
        <span className="avatar" aria-hidden="true">
          {sender.avatar}
        </span>
      )}
      <div className={`bubble ${wide ? 'bubble-wide' : ''}`}>
        <p className={mine ? 'sr-only' : 'who'} style={mine ? undefined : { color: sender.color }}>
          {sender.name}
        </p>
        <div className="bubble-text">{children}</div>
      </div>
    </div>
  )
}

function PrPreview({
  decision,
  marked,
  revealBug,
  cta,
  onOpen,
}: {
  decision: SpotTheBugDecision
  marked: readonly number[]
  revealBug: boolean
  cta: string
  onOpen: () => void
}) {
  const files = decision.diff.filter((l) => l.file).length || 1
  const added = decision.diff.filter((l) => l.change === 'add').length
  const removed = decision.diff.filter((l) => l.change === 'remove').length
  return (
    <button type="button" className="pr" onClick={onOpen}>
      <span className="pr-title">{decision.title ?? 'Pull request'}</span>
      <span className="pr-meta">
        {files} {files === 1 ? 'файл' : files < 5 ? 'файла' : 'файлов'} · +{added} −{removed}
      </span>
      <DiffView decision={decision} marked={marked} revealBug={revealBug} previewLines={5} />
      <span className="pr-cta">{cta}</span>
      {marked.length > 0 ? <span className="pr-meta">🐞 отмечено строк: {marked.length}</span> : null}
    </button>
  )
}

function Reveal({ item }: { item: Extract<ChatItem, { kind: 'reveal' }> }) {
  const { decision, marked, found, quality } = item
  const extra = marked.filter((l) => !decision.plantedBugLines.includes(l)).length
  const verdict = !found
    ? marked.length === 0
      ? '❌ Баг пропущен.'
      : '❌ Мимо: отмечены не те строки.'
    : extra > 0
      ? `🟡 Баг найден, но отмечено лишнее (${extra}).`
      : '✅ Баг найден.'
  return (
    <div className="card reveal">
      <p className="card-kicker">Разбор ревью</p>
      <p>
        <strong>{verdict}</strong>
      </p>
      <div className="reveal-lines">
        {decision.plantedBugLines.map((l) => (
          <code key={l} className={`ln-${decision.diff[l].change}`}>
            {decision.diff[l].change === 'add' ? '+ ' : decision.diff[l].change === 'remove' ? '− ' : ''}
            {decision.diff[l].text.trim()}
          </code>
        ))}
      </div>
      {decision.explanation ? <p>{decision.explanation}</p> : null}
      <p className={quality >= 0 ? 'pos' : 'neg'}>Качество {signed(quality)}</p>
    </div>
  )
}
