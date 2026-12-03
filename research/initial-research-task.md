I do NOT want you to design the game, write scenes, or suggest mechanics.
Your job is to collect real-world material so I can make those decisions myself
tomorrow morning.

## What to research

1. **What actually separates grades.**
   Using public engineering career ladders (e.g. progression.fyi, GitLab's
   engineering levels and similar company ladders), extract the concrete
   behaviours that distinguish Junior / Middle / Senior / Staff / CTO.
   Focus on observable behaviour in situations, e.g. "asks for help after X",
   "pushes back on scope", "writes the post-mortem", not vague traits.

2. **Real incidents (for on-call scenes).**
   From public post-mortems (e.g. Dan Luu's post-mortems list on GitHub,
   company engineering blogs), find 8–12 incidents that are understandable to
   a non-specialist in 2–3 sentences. Prefer "quiet" bugs that build up silently
   before breaking things (counters, leaks, caches, timeouts, config drift),
   but include some loud failures too.

3. **Everyday developer dilemmas.**
   From StaffEng.com stories, r/ExperiencedDevs, and similar, collect recurring
   situations: estimates under pressure, a manager asking for a "quick fix",
   unclear requirements, review conflicts, tech debt vs. deadline, etc.

4. **AI coding-agent failures.**
   Collect real, documented cases of AI agents getting it wrong: deleting data,
   faking or weakening tests to make them pass, hallucinated APIs/packages,
   confident but wrong fixes, security mistakes, ignoring instructions.
   These are the errors a player would hunt for when reviewing agent output.

## Output
Write one markdown file, `research.md`, in English, with these sections:

- **Grade behaviours**: a table with rows = grades and columns = areas
  (debugging, communication, ownership, estimation, working with AI,
  scope/priorities). Short phrases in each cell. Link sources.
- **Situation bank**: 25–40 situations, grouped by type (incident / AI agent
  mistake / manager & team / estimation & planning). For each:
  - one-line summary of what happened
  - which grade it best tests
  - what a weak response looks like
  - what a strong response looks like
  - source link
- **Funny / memorable details**: short real details, jargon or ironies that
  could add humour (paraphrased, with links).
- **Open questions**: things you found contradictory or couldn't verify.

## Rules
- Real, linked sources only. If you can't find a source, leave it out.
  Don't invent incidents or quotes.
- Paraphrase in your own words. Quote rarely, and keep quotes short.
- Mark anything uncertain with "(unverified)".
- Don't propose scenes, plotlines, or game mechanics.
- Work autonomously until done. Don't stop to ask me questions; if something is
  ambiguous, pick the reasonable reading and note it under Open questions.