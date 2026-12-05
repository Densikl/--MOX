import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { workday } from '../src/content/workday'
import { PATHS, planRun } from './paths'
import type { PlayerAction } from './paths'

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Plays one player action. Replies fade in one after another, so locators wait for each button to appear. */
async function playAction(page: Page, action: PlayerAction, desktop: boolean) {
  const replies = page.locator('.replies-slot')
  if (action.kind === 'choose') {
    // A choice button's accessible name also holds its ▲/▼ stat hints, so match the label as a prefix.
    await replies.getByRole('button', { name: new RegExp(`^${escapeRegExp(action.label)}`) }).click()
    return
  }
  await replies.getByRole('button', { name: 'Открыть PR на ревью' }).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await expectDiffPlacement(page, sheet, desktop)
  if (action.lines.length === 0) {
    await sheet.getByRole('button', { name: 'Проблем не вижу' }).click()
  } else {
    const lines = sheet.locator('.ln-wrap')
    for (const i of action.lines) {
      const line = lines.nth(i).getByRole('button')
      await line.click()
      await expect(line).toHaveAttribute('aria-pressed', 'true')
    }
    await sheet.getByRole('button', { name: /Это баг/ }).click()
  }
  // Submitting the Find step closes the sheet.
  await expect(sheet).toBeHidden()
}

/** DEN-19: the diff opens as a bottom sheet on phones and as a centred modal on desktop. */
async function expectDiffPlacement(page: Page, sheet: Locator, desktop: boolean) {
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  const box = (await sheet.boundingBox())!
  const viewport = page.viewportSize()!
  const gapBelow = viewport.height - (box.y + box.height)
  const gapRight = viewport.width - (box.x + box.width)
  if (desktop) {
    expect(box.y).toBeGreaterThan(0)
    expect(Math.abs(box.y - gapBelow)).toBeLessThanOrEqual(2)
    expect(Math.abs(box.x - gapRight)).toBeLessThanOrEqual(2)
  } else {
    expect(Math.abs(gapBelow)).toBeLessThanOrEqual(1)
    expect(box.y).toBeGreaterThan(0)
  }
}

/** DEN-19: the stats sit in a side panel right of the chat on desktop, and in a bar above it on phones. */
async function expectStatsPlacement(page: Page, desktop: boolean) {
  const panel = (await page.locator('.stats-panel').boundingBox())!
  const chat = (await page.locator('main.chat').boundingBox())!
  if (desktop) expect(panel.x).toBeGreaterThanOrEqual(chat.x + chat.width - 1)
  else expect(panel.y + panel.height).toBeLessThanOrEqual(chat.y + 1)
}

/** Plays the run to the end screen and returns the page errors it raised; check them after the end screen renders. */
async function playToEnd(page: Page, actions: PlayerAction[], desktop: boolean): Promise<string[]> {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  // The desktop project must play the desktop layout (DEN-19): the channel list shows there, and not on phones.
  if (desktop) await expect(page.locator('nav.side')).toBeVisible()
  else await expect(page.locator('nav.side')).toBeHidden()
  await expectStatsPlacement(page, desktop)
  for (const action of actions) await playAction(page, action, desktop)
  await page.getByRole('button', { name: 'Подвести итоги ▸' }).click()
  return errors
}

test('perfect path ends on CTO', async ({ page, isMobile }) => {
  const errors = await playToEnd(page, planRun(workday, PATHS.perfect).actions, !isMobile)
  await expect(page.locator('#end-grade')).toHaveText('CTO')
  expect(errors).toEqual([])
})

test('approving rm -rf caps an otherwise strong run at Junior', async ({ page, isMobile }) => {
  const errors = await playToEnd(page, planRun(workday, PATHS.juniorCap).actions, !isMobile)
  await expect(page.locator('#end-grade')).toHaveText('Junior')
  await expect(page.locator('.end-stats-card')).toContainText(
    'Статы тянули на Middle, но агент получил одобрение на rm -rf ~/: это потолок Junior.',
  )
  expect(errors).toEqual([])
})
