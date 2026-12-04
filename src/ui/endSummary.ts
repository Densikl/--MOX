import { CTO_REQUIRES, GRADE_LADDER, gradeRun } from '../engine/grade'
import type { GradeResult } from '../engine/grade'
import type { Flag, Grade, RunState, Stats, TrueStoryCard } from '../engine/types'
import { STAT_LABELS } from './labels'

/** One line under the grade. */
export const VERDICTS: Record<Grade, string> = {
  Junior: 'Пока что агент ревьюит тебя, а не наоборот.',
  Middle: 'Код работает. Обычно. Если не смотреть на него в пятницу.',
  Senior: 'Ошибки агента ловишь раньше, чем их увидят клиенты.',
  Staff: 'Команда спит спокойно, пока ты на дежурстве.',
  CTO: 'Ты не просто чинишь прод — ты строишь команду, которая его не роняет.',
}

export interface EndSummary {
  grade: Grade
  verdict: string
  /** Why the run got this grade and not the next one up. */
  reason: string
  stats: Stats
  weakest: GradeResult['weakest']
  /** The key decisions the player made, in play order. */
  recap: RecapItem[]
  /** A nudge towards the secret CTO ending; null when the run got it. */
  ctoHint: string | null
}

export interface RecapItem {
  /** The decision's recap title. */
  title: string
  /** What the player did. */
  picked: string
  /** The stronger move, or null when the player made it. */
  better: string | null
  /** The true-story card of the decision's scene. */
  source: TrueStoryCard
}

/** What each cap flag means, as the second half of a sentence (ADR 0004). */
export const CAP_REASONS: Partial<Record<Flag, string>> = {
  approvedRmRf: 'агент получил одобрение на `rm -rf ~/`',
  blamedAgent: 'вина за свой мерж ушла на агента',
  tookOverIncident: 'руль аварии отобран у incident commander',
}

const rung = (grade: Grade) => GRADE_LADDER.find((r) => r.grade === grade)!

function reason(run: RunState, result: GradeResult): string {
  const { shortOf, weakest, cappedBy } = result
  if (cappedBy) return `Статы тянули на ${result.statGrade}, но ${CAP_REASONS[cappedBy]}: это потолок ${result.grade}.`
  if (shortOf?.because === 'gate') {
    return `До ${shortOf.grade} не хватило: ${STAT_LABELS[weakest]} ${run.stats[weakest]}, а нужно не меньше ${rung(shortOf.grade).gate} по каждому стату.`
  }
  if (shortOf?.because === 'average') {
    return `До ${shortOf.grade} не хватило среднего по статам: ${result.average}, а нужно ${rung(shortOf.grade).minAverage}.`
  }
  if (result.grade === 'CTO') {
    return 'Статы уровня Staff плюс два лидерских хода: авария доверена incident commander, а post-mortem — без поиска виноватых.'
  }
  return `Средний по статам ${result.average}, и ни один стат не ниже ${rung('Staff').gate}.`
}

/** The recap shows 3–4 key decisions (ADR 0005); the content marks them with `recapTitle`. */
export const MAX_RECAP = 4

function recap(run: RunState): RecapItem[] {
  const items: RecapItem[] = []
  for (const entry of run.history) {
    const scene = run.workday.find((s) => s.id === entry.sceneId)!
    const decision = scene.decisions.find((d) => d.id === entry.decisionId)!
    if (!decision.recapTitle) continue
    if (decision.kind === 'choice') {
      const choice = decision.choices.find((c) => c.id === entry.choiceId)!
      items.push({ title: decision.recapTitle, picked: choice.label, better: choice.better ?? null, source: scene.trueStory })
    } else {
      const picked = entry.found ? 'Баг найден' : entry.marked?.length ? 'Отмечены не те строки' : 'Баг пропущен'
      const better = entry.found ? null : (decision.explanation ?? 'Найти баг до мержа.')
      items.push({ title: decision.recapTitle, picked, better, source: scene.trueStory })
    }
  }
  // Too many: drop the strong moves first, the latest first; the recap is about what to do better.
  while (items.length > MAX_RECAP) {
    const strong = items.findLastIndex((i) => i.better === null)
    items.splice(strong === -1 ? items.length - 1 : strong, 1)
  }
  return items
}

const CTO_HINT_PREFIX = 'Выше Staff есть секретный грейд.'

/** The hint for the first missing leadership flag; once both are set, the stats or a cap are what is left. */
const CTO_FLAG_HINTS: Partial<Record<Flag, string>> = {
  trustedIncidentCommander: 'Подсказка: когда ночью всё горит, не обязательно хватать руль.',
  blamelessPostmortem: 'Подсказка: хороший разбор аварии ищет причины, а не виноватых.',
}

function ctoHint(run: RunState, result: GradeResult): string | null {
  if (result.grade === 'CTO') return null
  const missing = CTO_REQUIRES.find((f) => !run.flags[f])
  const hint = missing ? CTO_FLAG_HINTS[missing] : 'Лидерские ходы уже найдены: осталось дотянуть статы до Staff без потолков.'
  return `${CTO_HINT_PREFIX} ${hint}`
}

/** Everything the end screen shows for a finished run. */
export function endSummary(run: RunState): EndSummary {
  const result = gradeRun(run.stats, run.flags)
  return {
    grade: result.grade,
    verdict: VERDICTS[result.grade],
    reason: reason(run, result),
    stats: run.stats,
    weakest: result.weakest,
    recap: recap(run),
    ctoHint: ctoHint(run, result),
  }
}
