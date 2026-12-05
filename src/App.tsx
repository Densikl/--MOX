import { useEffect, useReducer, useRef, useState } from 'react'
import type { AnimationEvent } from 'react'
import { workday } from './content/workday'
import { currentDecision, currentScene, runReducer, initialState } from './engine/reducer'
import type { SpotTheBugDecision } from './engine/types'
import { Chat } from './ui/Chat'
import { buildChat } from './ui/chatLog'
import { revealScrollTop } from './ui/chatScroll'
import { DiffSheet } from './ui/DiffSheet'
import { EndScreen } from './ui/EndScreen'
import { endSummary } from './ui/endSummary'
import { CHANNEL_NAME, MESSENGER_NAME } from './ui/labels'
import { ReplyPanel } from './ui/ReplyPanel'
import { Members, Sidebar } from './ui/MessengerChrome'
import { StatsBar } from './ui/StatsBar'
import { visibleStats } from './ui/visibleStats'

/** Gap between new chat items appearing, in ms. */
const STAGGER_MS = 450

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [run, dispatch] = useReducer(runReducer, workday, initialState)
  /** Bumped on restart, so the reply panel remounts and animates even when the history length repeats. */
  const [restartCount, setRestartCount] = useState(0)
  /** The PR open in the review sheet. */
  const [sheet, setSheet] = useState<SpotTheBugDecision | null>(null)
  /** Lines marked in the open Find step, not yet submitted. */
  const [pendingMarks, setPendingMarks] = useState<number[]>([])
  /** The coach mark shows until the player first taps a line or submits a Find step; it stays off after a restart. */
  const [coachSeen, setCoachSeen] = useState(false)
  /** After the last scene the chat stays up, so its replies and true-story card can be read, until the player asks for results. */
  const [showEnd, setShowEnd] = useState(false)

  const items = buildChat(run)
  const scene = currentScene(run)
  const decision = currentDecision(run)
  const findId = decision?.kind === 'spot-the-bug' ? decision.id : null
  const { stats, flash } = visibleStats(run)

  // Items added since the last render fade in one after another; a restart shows everything anew.
  const [seen, setSeen] = useState({ count: 0, firstNew: 0 })
  if (items.length !== seen.count) {
    setSeen({ count: items.length, firstNew: items.length < seen.count ? 0 : seen.count })
  }
  const newCount = items.length - seen.firstNew
  const repliesDelay = newCount * STAGGER_MS

  // Keyboard play: once the new replies appear, move focus to them if it was lost with the old buttons.
  const repliesRef = useRef<HTMLDivElement>(null)
  const chatRef = useRef<HTMLElement>(null)
  const focusRepliesIfLost = () => {
    const lost = !document.activeElement || document.activeElement === document.body
    if (lost) repliesRef.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }
  // With reduced motion nothing animates, so there is no animation event to hook into.
  useEffect(() => {
    if (!prefersReducedMotion()) return
    focusRepliesIfLost()
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight })
  }, [run.history.length, restartCount])

  // Scroll the chat only: scrollIntoView would also scroll .app and the page, leaving blank space (DEN-21).
  const onItemAppears = (e: AnimationEvent) => {
    const chat = chatRef.current
    const item = e.target as Element
    if (!chat || !item.classList.contains('enter')) return
    const chatTop = chat.getBoundingClientRect().top + chat.clientTop
    const box = item.getBoundingClientRect()
    const top = revealScrollTop(
      { scrollTop: chat.scrollTop, height: chat.clientHeight },
      { top: box.top - chatTop + chat.scrollTop, height: box.height },
    )
    if (top !== chat.scrollTop) chat.scrollTo({ top, behavior: 'smooth' })
  }

  const toggleLine = (line: number) => {
    setCoachSeen(true)
    setPendingMarks((m) => (m.includes(line) ? m.filter((l) => l !== line) : [...m, line]))
  }
  const submitFind = (lines: number[]) => {
    dispatch({ type: 'mark', lines })
    setCoachSeen(true)
    setPendingMarks([])
    setSheet(null)
  }
  const restart = () => {
    dispatch({ type: 'restart' })
    setRestartCount((r) => r + 1)
    setSheet(null)
    setPendingMarks([])
    setShowEnd(false)
  }

  if (showEnd) {
    return (
      <div className="app app-end">
        <Sidebar />
        <EndScreen summary={endSummary(run)} onReplay={restart} />
      </div>
    )
  }

  const sheetRevealed = sheet !== null && items.some((i) => i.kind === 'reveal' && i.decision.id === sheet.id)
  const sheetMarks =
    sheet === null
      ? []
      : sheet.id === findId
        ? pendingMarks
        : (run.history.find((h) => h.decisionId === sheet.id)?.marked ?? [])

  const repliesProps = { className: 'enter', style: { animationDelay: `${repliesDelay}ms` } }

  return (
    <div className="app">
      <Sidebar />
      <header className="top">
        <div className="channel">
          <h1>{CHANNEL_NAME}</h1>
          <span className="messenger">{MESSENGER_NAME}</span>
        </div>
      </header>

      {/* On phones a slim bar under the channel name; on desktop a side panel (DEN-19). */}
      <aside className="stats-panel" aria-labelledby="stats-title">
        <h2 id="stats-title" className="panel-title">
          Статы
        </h2>
        <StatsBar stats={stats} flash={flash} flashKey={run.history.length} />
        <Members />
      </aside>

      <main className="chat" ref={chatRef} onAnimationStart={onItemAppears} aria-live="polite" aria-relevant="additions">
        <Chat
          items={items}
          firstNew={seen.firstNew}
          stagger={STAGGER_MS}
          activeFindId={findId}
          pendingMarks={pendingMarks}
          onOpenPr={setSheet}
        />
      </main>

      <div ref={repliesRef} className="replies-slot" key={`${restartCount}-${run.history.length}`} onAnimationEnd={focusRepliesIfLost}>
        {scene && decision ? (
          <ReplyPanel
            scene={scene}
            decision={decision}
            onChoose={(choiceId) => dispatch({ type: 'choose', choiceId })}
            onOpenFind={() => decision.kind === 'spot-the-bug' && setSheet(decision)}
            {...repliesProps}
          />
        ) : (
          <div className="replies enter" style={repliesProps.style}>
            <p className="replies-label">Рабочий день окончен.</p>
            <button type="button" className="btn btn-primary" onClick={() => setShowEnd(true)}>
              Подвести итоги ▸
            </button>
          </div>
        )}
      </div>

      {sheet ? (
        <DiffSheet
          decision={sheet}
          marked={sheetMarks}
          findActive={sheet.id === findId}
          revealBug={sheetRevealed}
          coach={!coachSeen}
          onToggle={toggleLine}
          onSubmit={submitFind}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </div>
  )
}
