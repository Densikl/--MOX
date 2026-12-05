import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { workday } from '../src/content/workday'
import { PATHS, planRun } from './paths'
import type { Step } from './paths'

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Plays one UI step. Replies fade in one after another, so locators wait for each button to appear. */
async function play(page: Page, step: Step) {
  const replies = page.locator('.replies-slot')
  if (step.kind === 'choose') {
    // A choice button's accessible name also holds its ▲/▼ stat hints, so match the label as a prefix.
    await replies.getByRole('button', { name: new RegExp(`^${escapeRegExp(step.label)}`) }).click()
    return
  }
  await replies.getByRole('button', { name: 'Открыть PR на ревью' }).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  if (step.lines.length === 0) {
    await sheet.getByRole('button', { name: 'Проблем не вижу' }).click()
  } else {
    const lines = sheet.locator('.ln-wrap')
    for (const i of step.lines) await lines.nth(i).getByRole('button').click()
    await sheet.getByRole('button', { name: /Это баг/ }).click()
  }
  // Submitting the Find step closes the sheet.
  await expect(sheet).toBeHidden()
}

async function playToEnd(page: Page, steps: Step[], desktop: boolean) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  // The desktop project must play the desktop layout (DEN-19): the channel list shows there, and not on phones.
  if (desktop) await expect(page.locator('nav.side')).toBeVisible()
  else await expect(page.locator('nav.side')).toBeHidden()
  for (const step of steps) await play(page, step)
  await page.getByRole('button', { name: 'Подвести итоги ▸' }).click()
  expect(errors).toEqual([])
}

test('perfect path ends on CTO', async ({ page, isMobile }) => {
  await playToEnd(page, planRun(workday, PATHS.perfect).steps, !isMobile)
  await expect(page.locator('#end-grade')).toHaveText('CTO')
})

test('approving rm -rf caps an otherwise strong run at Junior', async ({ page, isMobile }) => {
  const plan = planRun(workday, PATHS.juniorCap)
  await playToEnd(page, plan.steps, !isMobile)
  await expect(page.locator('#end-grade')).toHaveText('Junior')
  await expect(page.locator('.end-stats-card')).toContainText(
    `Статы тянули на ${plan.result.statGrade}, но агент получил одобрение на rm -rf ~/: это потолок Junior.`,
  )
})
