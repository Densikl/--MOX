import { useEffect, useRef } from 'react'
import { STATS } from '../engine/types'
import type { EndSummary } from './endSummary'
import { REPO_URL, STAT_LABELS, WORKLOG_URL } from './labels'
import { RichText } from './RichText'

interface Props {
  summary: EndSummary
  onReplay: () => void
}

/** The end of a run: grade, why, the key decisions, a CTO hint, replay and "how this was made" (ADR 0005). */
export function EndScreen({ summary, onReplay }: Props) {
  const { grade, verdict, reason, stats, weakest, recap, ctoHint } = summary

  // The chat it replaces held the focus; start screen readers and keyboards at the grade.
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <main className="end">
      <section className="card end-grade" aria-labelledby="end-grade">
        <p className="card-kicker">Итоги рабочего дня</p>
        <h1 id="end-grade" ref={headingRef} tabIndex={-1}>
          {grade}
        </h1>
        <p className="end-verdict">{verdict}</p>
      </section>

      <section className="card end-stats-card" aria-labelledby="end-stats">
        <h2 id="end-stats" className="card-kicker">
          Статы
        </h2>
        <ul className="end-stats">
          {STATS.map((s) => (
            <li key={s} className={s === weakest ? 'end-weakest' : undefined}>
              <span>
                {STAT_LABELS[s]}
                {s === weakest ? <small> · слабое место</small> : null}
              </span>
              <span className="end-stat-value">{stats[s]}</span>
              <div className="stat-bar" aria-hidden="true">
                <div style={{ width: `${stats[s]}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p>
          <RichText text={reason} />
        </p>
      </section>

      {recap.length > 0 ? (
        <section className="card end-recap-card" aria-labelledby="end-recap">
          <h2 id="end-recap" className="card-kicker">
            Ключевые решения
          </h2>
          <ol className="end-recap">
            {recap.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>
                  Ты: <RichText text={item.picked} />
                </p>
                {item.better ? (
                  <p>
                    <strong>Сильнее:</strong> <RichText text={item.better} />
                  </p>
                ) : (
                  <p className="pos">✅ Сильный ход</p>
                )}
                <a href={item.trueStory.url} target="_blank" rel="noopener noreferrer">
                  {item.trueStory.title} ↗
                </a>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {ctoHint ? (
        <aside className="card story" aria-label="Подсказка">
          <p className="card-kicker">🔒 Секретная концовка</p>
          <p>
            <RichText text={ctoHint} />
          </p>
        </aside>
      ) : null}

      <button type="button" className="btn btn-primary" onClick={onReplay}>
        Сыграть заново
      </button>

      <footer className="end-made">
        <p>Как это сделано:</p>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Код на GitHub ↗
        </a>
        <a href={WORKLOG_URL} target="_blank" rel="noopener noreferrer">
          Журнал работы с ИИ ↗
        </a>
      </footer>
    </main>
  )
}
