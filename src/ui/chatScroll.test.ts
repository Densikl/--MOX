import { describe, expect, it } from 'vitest'
import { revealScrollTop } from './chatScroll'

// The chat shows 400px of content; the item positions are in content coordinates.
const view = { scrollTop: 1000, height: 400 }

describe('revealScrollTop', () => {
  it('scrolls down just enough to show an item below the visible area', () => {
    expect(revealScrollTop(view, { top: 1450, height: 100 })).toBe(1150)
  })

  it('stays put when the item is already fully visible', () => {
    expect(revealScrollTop(view, { top: 1100, height: 100 })).toBe(1000)
  })

  it('scrolls up to an item above the visible area', () => {
    expect(revealScrollTop(view, { top: 900, height: 50 })).toBe(900)
  })

  it('shows the top of an item taller than the chat, so it reads from its start', () => {
    expect(revealScrollTop(view, { top: 1200, height: 600 })).toBe(1200)
  })
})
