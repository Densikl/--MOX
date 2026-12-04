import { GRADES, STATS } from './types'
import type { Flag, Flags, Grade, Stat, Stats } from './types'

export interface GradeRung {
  grade: Grade
  /** Minimum average of all stats. */
  minAverage: number
  /** Minimum every stat must reach. */
  gate: number
}

/** Checked top-down; the first grade whose average and gate both pass wins. Below all: Junior. */
export const GRADE_LADDER: GradeRung[] = [
  { grade: 'Staff', minAverage: 65, gate: 50 },
  { grade: 'Senior', minAverage: 60, gate: 40 },
  { grade: 'Middle', minAverage: 48, gate: 25 },
]

/** Disastrous flags that limit the maximum grade, whatever the stats. */
export const CAPS: Partial<Record<Flag, Grade>> = {
  approvedRmRf: 'Junior',
  burnedOut: 'Middle',
  blamedAgent: 'Senior',
}

/** Flags a grade needs on top of its stats. Missing them drops Staff to Senior. */
export const STAFF_REQUIRES: Flag[] = ['trustedIncidentCommander']

/** Secret CTO ending: an uncapped Staff grade plus these leadership flags. */
export const CTO_REQUIRES: Flag[] = ['blamelessPostmortem']

const gradeIndex = (g: Grade) => GRADES.indexOf(g)

export interface GradeResult {
  grade: Grade
  /** The grade the stats alone earned. */
  statGrade: Grade
  /** Rounded average of all stats. */
  average: number
  weakest: Stat
  /** The next grade up that the stats missed, and why; null when stats reached Staff. */
  shortOf: { grade: Grade; because: 'average' | 'gate' } | null
  /** Staff requirements the player did not meet; non-empty only when stats earned Staff. */
  missingRequirements: Flag[]
  /** The cap that lowered the grade, if any. */
  cappedBy: Flag | null
}

export function gradeRun(stats: Stats, flags: Flags): GradeResult {
  const average = Math.round(STATS.reduce((sum, s) => sum + stats[s], 0) / STATS.length)
  const weakest = STATS.reduce((w, s) => (stats[s] < stats[w] ? s : w))

  let statGrade: Grade = 'Junior'
  let shortOf: GradeResult['shortOf'] = null
  for (const rung of GRADE_LADDER) {
    if (average >= rung.minAverage && stats[weakest] >= rung.gate) {
      statGrade = rung.grade
      break
    }
    shortOf = { grade: rung.grade, because: average < rung.minAverage ? 'average' : 'gate' }
  }

  let grade = statGrade
  let missingRequirements: Flag[] = []
  if (grade === 'Staff') {
    missingRequirements = STAFF_REQUIRES.filter((f) => !flags[f])
    if (missingRequirements.length > 0) grade = 'Senior'
  }

  let cappedBy: Flag | null = null
  for (const [flag, maxGrade] of Object.entries(CAPS) as [Flag, Grade][]) {
    if (flags[flag] && gradeIndex(maxGrade) < gradeIndex(grade)) {
      grade = maxGrade
      cappedBy = flag
    }
  }

  if (grade === 'Staff' && CTO_REQUIRES.every((f) => flags[f])) grade = 'CTO'

  return { grade, statGrade, average, weakest, shortOf, missingRequirements, cappedBy }
}
