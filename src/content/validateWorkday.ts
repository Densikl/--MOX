import { FLAGS, STATS } from '../engine/types'
import type { Choice, ChoiceDecision, Flag, SpotTheBugDecision, TrueStoryCard, Workday } from '../engine/types'

/** Largest change a single choice may apply to one stat. */
const MAX_DELTA = 25

/** Diff length in lines for a review (ADR 0005: about 8–15). */
const DIFF_LINES = { min: 8, max: 15 }

const isOneOf = (list: readonly string[], value: string) => list.includes(value)

type Report = (problem: string) => void

/** Titles, prompts and labels render as plain text: unlike messages, backticks would show literally. */
function checkPlainText(text: string | undefined, what: string, report: Report) {
  if (text?.includes('`')) report(`${what} has backticks; it is shown as plain text`)
}

function validateChoice(choice: Choice, report: Report) {
  if (!choice.label.trim()) report(`choice ${choice.id} has an empty label`)
  checkPlainText(choice.label, `choice ${choice.id} label`, report)

  const entries = Object.entries(choice.delta)
  if (!entries.some(([, value]) => value)) report(`choice ${choice.id} changes no stat`)
  for (const [stat, value] of entries) {
    if (!isOneOf(STATS, stat)) report(`choice ${choice.id} changes unknown stat ${stat}`)
    else if (!Number.isInteger(value)) report(`choice ${choice.id} has ${stat} delta ${value} that is not a whole number`)
    else if (Math.abs(value!) > MAX_DELTA) report(`choice ${choice.id} has ${stat} delta ${value} outside ±${MAX_DELTA}`)
  }

  for (const flag of choice.flags ?? []) {
    if (!isOneOf(FLAGS, flag)) report(`choice ${choice.id} sets unknown flag ${flag}`)
  }
}

function validateChoiceDecision(decision: ChoiceDecision, report: Report) {
  if (decision.choices.length < 2) report(`decision ${decision.id} has fewer than 2 choices`)
  checkPlainText(decision.prompt, `decision ${decision.id} prompt`, report)
  const choiceIds = new Set<string>()
  for (const choice of decision.choices) {
    if (choiceIds.has(choice.id)) report(`decision ${decision.id} has duplicate choice id ${choice.id}`)
    choiceIds.add(choice.id)
    validateChoice(choice, report)
  }

  // Key decisions feed the end-screen recap: `better` is the stronger move it shows (DEN-11).
  if (decision.recapTitle === undefined) {
    for (const choice of decision.choices.filter((c) => c.better !== undefined)) {
      report(`choice ${choice.id} has better, but ${decision.id} is not a key decision, so the recap never shows it`)
    }
  } else if (decision.choices.every((c) => c.better !== undefined)) {
    report(`key decision ${decision.id} has no strong choice (one without better)`)
  }
}

function validateSpotTheBug(decision: SpotTheBugDecision, report: Report) {
  const { id, diff, plantedBugLines } = decision
  if (diff.length < DIFF_LINES.min || diff.length > DIFF_LINES.max) {
    report(`${id} diff has ${diff.length} lines, expected ${DIFF_LINES.min}–${DIFF_LINES.max}`)
  }
  if (diff.length > 0 && !diff[0].file) report(`${id} diff does not start with a file header`)
  checkPlainText(decision.title, `decision ${id} PR title`, report)
  if (plantedBugLines.length === 0) report(`${id} has no planted bug lines`)
  for (const line of plantedBugLines) {
    if (!diff[line]) report(`${id} planted bug line ${line} is outside the diff`)
    else if (diff[line].change === 'context') report(`${id} planted bug line ${line} is a context line, not a change`)
  }
  if (!decision.explanation.trim()) report(`${id} has a blank explanation`)
}

function validateTrueStory(card: TrueStoryCard, report: Report) {
  if (!card.title.trim()) report('true-story card has no title')
  checkPlainText(card.title, 'true-story card title', report)
  if (!card.text.trim()) report('true-story card has blank text')
  if (!isHttpsUrl(card.url)) report(`true-story card link ${card.url} is not an https URL`)
}

function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

/** Every problem found in the workday's content, as readable lines; empty when the content is valid. */
export function validateWorkday(workday: Workday): string[] {
  const problems: string[] = []
  const sceneIds = new Set<string>()
  const decisionIds = new Set<string>()
  /** Flags some choice in a scene before the current one can set. */
  const flagsSetSoFar = new Set<Flag>()

  for (const scene of workday) {
    const report: Report = (problem) => problems.push(`scene ${scene.id}: ${problem}`)

    if (sceneIds.has(scene.id)) report('duplicate scene id')
    sceneIds.add(scene.id)

    if (scene.messages.length === 0) report('has no messages')
    scene.messages.forEach((m, i) => {
      if (!m.text.trim()) report(`message ${i} is empty`)
    })
    if (scene.decisions.length === 0) report('has no decisions')
    validateTrueStory(scene.trueStory, report)

    for (const decision of scene.decisions) {
      if (decisionIds.has(decision.id)) report(`duplicate decision id ${decision.id}`)
      decisionIds.add(decision.id)
      if (decision.recapTitle !== undefined && !decision.recapTitle.trim()) report(`decision ${decision.id} has a blank recap title`)
      checkPlainText(decision.recapTitle, `decision ${decision.id} recap title`, report)
      if (decision.kind === 'choice') validateChoiceDecision(decision, report)
      else validateSpotTheBug(decision, report)
    }

    const [first, second, ...rest] = scene.decisions
    if (scene.slot === 'agent-review') {
      if (first?.kind !== 'spot-the-bug' || second?.kind !== 'choice' || rest.length > 0) {
        report('an agent review needs a spot-the-bug decision followed by a choice decision')
      }
    } else if (scene.decisions.some((d) => d.kind === 'spot-the-bug')) {
      report('spot-the-bug outside an agent-review slot')
    }

    if (scene.slot === 'consequence' && !scene.onlyIf) report('a consequence scene needs onlyIf')
    if (scene.slot !== 'consequence' && scene.onlyIf) report('onlyIf outside a consequence slot')
    if (scene.onlyIf && !flagsSetSoFar.has(scene.onlyIf)) {
      report(`shown only if ${scene.onlyIf}, but no earlier choice sets it`)
    }
    for (const decision of scene.decisions) {
      if (decision.kind !== 'choice') continue
      for (const choice of decision.choices) choice.flags?.forEach((f) => flagsSetSoFar.add(f))
    }
  }

  return problems
}
