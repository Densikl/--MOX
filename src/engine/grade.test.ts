import { describe, expect, it } from 'vitest'
import { gradeRun } from './grade'
import type { Flags, Stats } from './types'

const stats = (quality: number, velocity: number, trust: number, energy: number): Stats => ({
  quality,
  velocity,
  trust,
  energy,
})

// Grade ladder (prototype): average threshold / gate — Staff 65/50, Senior 60/40, Middle 48/25, else Junior.
describe('gradeRun: average against thresholds, gated by the weakest stat', () => {
  it.each([
    ['avg 62, weakest 55', stats(65, 60, 68, 55), 'Senior'],
    ['avg 60 exactly, weakest 40 exactly', stats(80, 40, 60, 60), 'Senior'],
    ['avg 50, weakest 45', stats(55, 45, 50, 50), 'Middle'],
    ['avg 47, weakest 40', stats(50, 40, 50, 48), 'Junior'],
  ])('%s → %s', (_, s, grade) => {
    expect(gradeRun(s, {}).grade).toBe(grade)
  })

  it('a high average is held back by one weak stat', () => {
    // avg 66 would be Staff, but Energy 30 is below the Senior gate (40) and passes Middle's (25).
    const result = gradeRun(stats(85, 80, 70, 30), { trustedIncidentCommander: true })
    expect(result.grade).toBe('Middle')
    expect(result.average).toBe(66)
    expect(result.weakest).toBe('energy')
    expect(result.shortOf).toEqual({ grade: 'Senior', because: 'gate' })
  })

  it('reports when the average is what fell short', () => {
    expect(gradeRun(stats(55, 45, 50, 50), {}).shortOf).toEqual({ grade: 'Senior', because: 'average' })
  })
})

const staffStats = stats(70, 70, 70, 60)
const leader: Flags = { trustedIncidentCommander: true }

describe('gradeRun: Staff', () => {
  it('Staff-level stats → Staff, with or without trusting the incident commander', () => {
    expect(gradeRun(staffStats, leader).grade).toBe('Staff')
    expect(gradeRun(staffStats, {}).grade).toBe('Staff')
  })
})

describe('gradeRun: caps', () => {
  it.each([
    ['approvedRmRf', 'Junior'],
    ['blamedAgent', 'Senior'],
    ['tookOverIncident', 'Senior'],
  ] as const)('%s caps Staff-level stats at %s', (flag, grade) => {
    const result = gradeRun(staffStats, { ...leader, [flag]: true })
    expect(result.grade).toBe(grade)
    expect(result.statGrade).toBe('Staff')
    expect(result.cappedBy).toBe(flag)
  })

  it('a cap never raises the grade', () => {
    const result = gradeRun(stats(55, 45, 50, 50), { blamedAgent: true })
    expect(result.grade).toBe('Middle')
    expect(result.cappedBy).toBeNull()
  })

  it('Energy at 0 is not a cap: the gate alone holds the grade at Junior', () => {
    const result = gradeRun(stats(90, 90, 90, 0), leader)
    expect(result.grade).toBe('Junior')
    expect(result.cappedBy).toBeNull()
    expect(result.shortOf).toEqual({ grade: 'Middle', because: 'gate' })
  })

  it('the lowest cap wins', () => {
    const result = gradeRun(staffStats, { tookOverIncident: true, approvedRmRf: true, blamedAgent: true })
    expect(result.grade).toBe('Junior')
    expect(result.cappedBy).toBe('approvedRmRf')
  })
})

describe('gradeRun: CTO ending', () => {
  const ctoFlags: Flags = { trustedIncidentCommander: true, blamelessPostmortem: true }

  it('Staff-level stats plus both leadership flags → CTO', () => {
    const result = gradeRun(staffStats, ctoFlags)
    expect(result.grade).toBe('CTO')
    expect(result.statGrade).toBe('Staff')
  })

  it('a blameless post-mortem without trusting the incident commander stays Staff', () => {
    expect(gradeRun(staffStats, { blamelessPostmortem: true }).grade).toBe('Staff')
  })

  it('trusting the incident commander without a blameless post-mortem stays Staff', () => {
    expect(gradeRun(staffStats, leader).grade).toBe('Staff')
  })

  it('leadership flags do not lift Senior-level stats', () => {
    expect(gradeRun(stats(65, 60, 68, 55), ctoFlags).grade).toBe('Senior')
  })

  it('any cap rules out CTO', () => {
    const result = gradeRun(staffStats, { ...ctoFlags, blamedAgent: true })
    expect(result.grade).toBe('Senior')
    expect(result.cappedBy).toBe('blamedAgent')
  })
})
