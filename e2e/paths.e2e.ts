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
    for (const i of action.lines) await lines.nth(i).getByRole('button').click()
    await sheet.getByRole('button', { name: /Это баг/ }).click()
  }
  // Submitting the Find step closes the sheet.
  await expect(sheet).toBeHidden()
}

/** DEN-19: the diff opens as a bottom sheet on phones and as a centred modal on desktop. */
async function expectDiffPlacement(page: Page, sheet: Locator, desktop: boolean) {
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  const box = (await sheet.boundingBox())!
  const gapBelow = page.viewportSize()!.height - (box.y + box.height)
  if (desktop) {
    expect(box.y).toBeGreaterThan(0)
    expect(Math.abs(box.y - gapBelow)).toBeLessThanOrEqual(2)
  } else {
    expect(Math.abs(gapBelow)).toBeLessThanOrEqual(1)
  }
}

async function playToEnd(page: Page, actions: PlayerAction[], desktop: boolean) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  // The desktop project must play the desktop layout (DEN-19): the channel list shows there, and not on phones.
  if (desktop) await expect(page.locator('nav.side')).toBeVisible()
  else await expect(page.locator('nav.side')).toBeHidden()
  for (const action of actions) await playAction(page, action, desktop)
  await page.getByRole('button', { name: 'Подвести итоги ▸' }).click()
  expect(errors).toEqual([])
}

test('perfect path ends on CTO', async ({ page, isMobile }) => {
  await playToEnd(page, planRun(workday, PATHS.perfect).actions, !isMobile)
  await expect(page.locator('#end-grade')).toHaveText('CTO')
})

test('approving rm -rf caps an otherwise strong run at Junior', async ({ page, isMobile }) => {
  const plan = planRun(workday, PATHS.juniorCap)
  await playToEnd(page, plan.actions, !isMobile)
  await expect(page.locator('#end-grade')).toHaveText('Junior')
  await expect(page.locator('.end-stats-card')).toContainText(
    `Статы тянули на ${plan.result.statGrade}, но агент получил одобрение на rm -rf ~/: это потолок Junior.`,
  )
})
