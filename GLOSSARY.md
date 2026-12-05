# Glossary

Terms used in code, issues and docs. Use these words, not synonyms.

| Term | Meaning | Avoid |
|---|---|---|
| **Run** | One playthrough from the first message to the end screen (~5 min). | game, session, level |
| **Workday** | The fixed sequence of slots that makes up a run. | story, campaign |
| **Slot** | A position in the workday with a fixed type (estimate, agent review, incident…). | stage, step |
| **Scene** | The content filling a slot: messages, choices, deltas, true-story card. | level, chapter |
| **Decision** | A single player choice inside a scene. | move, answer |
| **Choice** | One option the player can pick in a decision; carries stat deltas and optional flags. | option, button |
| **Stat** | One of Quality, Velocity, Trust, Energy. | meter, attribute |
| **Delta** | The change a choice applies to a stat. | effect, score |
| **Flag** | A boolean recorded by a choice (e.g. merged a bad PR, trusted the incident commander); drives consequence scenes, caps and the CTO ending. | event, trigger |
| **Grade** | The end result: Junior, Middle, Senior, Staff, or CTO. | rank, level |
| **Gate** | The minimum every stat must reach for a grade. | threshold (use "threshold" only for the average) |
| **Cap** | A flag that limits the maximum grade regardless of stats (e.g. approved `rm -rf ~/`, took over the incident). | penalty |
| **CTO ending** | Secret grade: an uncapped Staff grade plus the leadership flags (trusted the incident commander, blameless post-mortem). | |
| **Agent review** | A scene where the player reviews AI-agent output using spot-the-bug. | PR scene |
| **Spot-the-bug** | Two-step mechanic: (1) mark the line(s) of the planted bug, or answer "no problem"; (2) choose what to do with the PR. | |
| **Planted bug** | The one deliberate mistake in an agent's diff the player should find. May span several lines; marking any one of them counts as found. | |
| **Consequence scene** | A conditional scene that appears only when a flag is set. | |
| **True-story card** | Card shown at the end of a scene, linking the real incident the scene is based on. One per scene. | fact card |
| **Side channel** | A read-only channel or DM in the desktop sidebar besides `# team-checkout` (e.g. `# incidents`, a DM with the manager). Flavour only: never changes stats, flags or the grade. | |
| **Live message** | A side-channel message that appears once the run reaches a given scene (e.g. an alert in `# incidents` during an incident). Never depends on a choice. | |
| **Agent** | The single named, over-confident AI coding agent character. | bot, AI |
| **Incident commander** | The senior teammate's role during the night outage. | |
