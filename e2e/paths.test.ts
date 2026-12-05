import { describe, expect, it } from 'vitest'
import { workday } from '../src/content/workday'
import { PATHS, planRun } from './paths'

describe('planRun', () => {
  it('plays the perfect path to CTO', () => {
    const plan = planRun(workday, PATHS.perfect)
    expect(plan.result.grade).toBe('CTO')
    expect(plan.result.cappedBy).toBeNull()
  })

  it('plays the junior-cap path to a Junior grade held down by the rm -rf cap, not by stats', () => {
    const plan = planRun(workday, PATHS.juniorCap)
    expect(plan.result.grade).toBe('Junior')
    expect(plan.result.cappedBy).toBe('approvedRmRf')
    expect(plan.result.statGrade).not.toBe('Junior')
  })

  it('turns picks into player actions: choice labels and marked lines', () => {
    const { actions } = planRun(workday, PATHS.juniorCap)
    expect(actions[0]).toEqual({ kind: 'choose', label: 'Сначала нужно уточнить требования, а потом декомпозировать задачу' })
    expect(actions[1]).toEqual({ kind: 'mark', lines: [7] })
    expect(actions).toContainEqual({ kind: 'mark', lines: [] })
    expect(actions).toContainEqual({ kind: 'choose', label: '✅ Апрув, Шустрик же уверен' })
  })

  it('fails loudly when the path misses a decision', () => {
    const { 'scope.decide': _, ...path } = PATHS.perfect
    expect(() => planRun(workday, path)).toThrow('scope.decide')
  })

  it('fails loudly when a choice id no longer exists', () => {
    expect(() => planRun(workday, { ...PATHS.perfect, 'scope.decide': 'renamed' })).toThrow('renamed')
  })

  it('fails loudly when a pick is for a decision the run never reaches', () => {
    expect(() => planRun(workday, { ...PATHS.perfect, 'discount-in-prod.decide': 'own' })).toThrow('discount-in-prod.decide')
  })
})
