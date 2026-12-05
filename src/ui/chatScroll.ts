/** The visible part of a scroll container: its scroll position and inner height, in px. */
export type ScrollView = { scrollTop: number; height: number }
/** An item's box in the container's content coordinates (0 = top of the scrollable content). */
export type ItemBox = { top: number; height: number }

/**
 * The scrollTop that brings `item` into view with the least movement, like
 * `scrollIntoView({ block: 'nearest' })` but for one container only.
 */
export function revealScrollTop(view: ScrollView, item: ItemBox): number {
  const bottom = item.top + item.height
  if (item.top < view.scrollTop) return item.top
  // An item taller than the chat lines up its top edge, so it reads from its start.
  if (bottom > view.scrollTop + view.height) return Math.min(item.top, bottom - view.height)
  return view.scrollTop
}
