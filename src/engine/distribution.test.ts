import { describe, expect, it } from 'vitest'
import { gradeDistribution } from './distribution'
import type { Choice, Scene } from './types'

const card = { title: 'Real incident', url: 'https://example.com/postmortem', text: 'What happened.' }

function plainScene(id: string, choices: Choice[], extra: Partial<Scene> = {}): Scene {
  return {
    id,
    slot: 'estimate',
    messages: [{ from: 'manager', text: '...' }],
    decisions: [{ kind: 'choice', id: `${id}.decide`, choices }],
    trueStory: card,
    ...extra,
  }
}

// Start: quality 50, velocity 50, trust 50, energy 85 (84 after one scene, 83 after two).
const staffBoost: Choice = { id: 'boost', label: 'boost', delta: { quality: 30, velocity: 30, trust: 30 } }
const nothing: Choice = { id: 'nothing', label: 'nothing', delta: {} }
const crash: Choice = { id: 'crash', label: 'crash', delta: { trust: -40 } }

describe('gradeDistribution', () => {
  it('plays every combination of choices once and grades each run', () => {
    const workday = [plainScene('a', [staffBoost, nothing]), plainScene('b', [nothing, crash])]
    // boost+nothing: avg (80+80+80+83)/4 → 81, min 80 → Staff
    // boost+crash: trust 40 → avg 71, gate 40 → Senior
    // nothing+nothing: avg (50+50+50+83)/4 → 58, min 50 → Middle
    // nothing+crash: trust 10 → Junior
    expect(gradeDistribution(workday)).toEqual({
      total: 4,
      counts: { Junior: 1, Middle: 1, Senior: 1, Staff: 1, CTO: 0 },
    })
  })

  it('tries 4 typical mark sets per Find step: clean find, find plus 2 extra lines, every line, nothing', () => {
    const review: Scene = {
      id: 'review',
      slot: 'agent-review',
      messages: [{ from: 'agent', text: '...' }],
      decisions: [
        {
          kind: 'spot-the-bug',
          id: 'review.find',
          diff: ['a', 'bug', 'c', 'd', 'e'].map((text) => ({ change: 'add' as const, text })),
          plantedBugLines: [1],
          explanation: 'The planted bug.',
        },
        {
          kind: 'choice',
          id: 'review.decide',
          choices: [{ id: 'ok', label: 'ok', delta: { quality: -6, velocity: 50, trust: 50, energy: 30 } }],
        },
      ],
      trueStory: card,
    }
    // Quality is the weakest stat (others ~100), so the gate decides:
    // clean +8 → 52 Staff; +2 extra → +2 → 46 Senior; all 5 lines → −4 → 40 Senior; nothing → −15 → 29 Middle.
    expect(gradeDistribution([review])).toEqual({
      total: 4,
      counts: { Junior: 0, Middle: 1, Senior: 2, Staff: 1, CTO: 0 },
    })
  })
})
