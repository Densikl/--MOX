# Research: raw material for "Developer Simulator"

Compiled 2026-12-02. Everything is paraphrased unless in quotes. Items marked **(unverified)** come only from secondary coverage, from a single source, or from a detail I could not check against the original.

"Middle" is mapped to the level the ladders call *Intermediate* (GitLab), *IC2* (Dropbox) or *Engineer II* (career-ladders.dev). "CTO" is not on any IC ladder; that row comes from executive-onboarding writing (see Open questions).

---

## 1. Grade behaviours

Main sources:
[Dropbox career framework, IC1–IC5](https://dropbox.github.io/dbx-career-framework/) ·
[GitLab Intermediate](https://handbook.gitlab.com/job-description-library/engineering/development/backend/intermediate/) / [Senior](https://handbook.gitlab.com/job-description-library/engineering/development/backend/senior/) / [Staff](https://handbook.gitlab.com/job-description-library/engineering/development/backend/staff/) backend descriptions ·
[career-ladders.dev sample ladder](https://career-ladders.dev/engineering/) ·
StaffEng guides: [what Staff engineers do](https://staffeng.com/guides/what-do-staff-engineers-actually-do/), [work on what matters](https://staffeng.com/guides/work-on-what-matters/), [manage technical quality](https://staffeng.com/guides/manage-technical-quality/) ·
[Will Larson, first 90 days as CTO/VPE](https://lethain.com/first-ninety-days-cto-vpe/) ·
[Charity Majors, engineer/manager pendulum](https://charity.wtf/2017/05/11/the-engineer-manager-pendulum/).

| Grade | Debugging | Communication | Ownership | Estimation | Working with AI* | Scope / priorities |
|---|---|---|---|---|---|---|
| **Junior** (Dropbox IC1, Engineer I) | Works from known solutions. Can find their way around code they didn't write. Helps debug and files issues ([Dropbox IC1](https://dropbox.github.io/dbx-career-framework/ic1_software_engineer.html), [career-ladders](https://career-ladders.dev/engineering/)) | Says when blocked. Shares task-level trade-offs with their manager ([career-ladders](https://career-ladders.dev/engineering/), Dropbox IC1) | Finishes clearly defined tasks. During an incident, flags a suspected regression and argues for declaring a SEV (Dropbox IC1) | Hits dates *with guidance*. Takes part in planning and triage (Dropbox IC1) | Runs and tests AI output before submitting it, and says when they don't understand it. This is the ladders' "works from known solutions" and "says when blocked" applied to AI. The risk is real: "almost right" code is developers' top AI frustration ([SO survey 2025](https://stackoverflow.blog/2025/07/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here/)) | Asks clarifying questions. Escalates to manager when stuck on a decision (Dropbox IC1) |
| **Middle** (GitLab Intermediate, Dropbox IC2) | Reads a large codebase and debugs *other people's* code ([Dropbox IC2](https://dropbox.github.io/dbx-career-framework/ic2_software_engineer.html)). Solves problems of moderate scope ([GitLab Intermediate](https://handbook.gitlab.com/job-description-library/engineering/development/backend/intermediate/)) | Gives clear status updates and reaches agreement with peers (GitLab). Gives direct, kind feedback (Dropbox IC2) | Owns the fix within their area during SEVs. Works to cut on-call load (Dropbox IC2). Ships small features with minimal help (GitLab) | Delivers on time on their own; Junior needs guidance to do that. Escalates to their manager when deliverables or priorities need a decision, and raises hard task-level trade-offs early (Dropbox IC2). No ladder I read mentions estimating at this level; career-ladders.dev first asks for "estimate, then coordinate when off" at Staff | Runs the code before reviewing it, checks that every new import and dependency actually exists, and reads test changes before the rest of the diff (see A4, A5, A9; [EvilGenie](https://arxiv.org/html/2511.21654v1)) | Proposes scope cuts when needed. Prioritises without overcomplicating (Dropbox IC2). Spots tech debt and proposes fixes (GitLab) |
| **Senior** (GitLab Senior, Dropbox IC3–IC4) | Debugs cross-module issues quickly. Heads off technical risks before they hit the project. Designs components to be testable and debuggable ([Dropbox IC3](https://dropbox.github.io/dbx-career-framework/ic3_software_engineer.html)/[IC4](https://dropbox.github.io/dbx-career-framework/ic4_software_engineer.html)). Solves problems of high scope and complexity ([GitLab Senior](https://handbook.gitlab.com/job-description-library/engineering/development/backend/senior/)) | Adapts the message to the audience. Starts uncomfortable conversations (Dropbox IC3) | Declares SEVs without hesitation. Writes playbooks. Owns rollouts with monitoring and paging in place (Dropbox IC3/IC4) | Breaks goals into projects. Writes the roadmap for multi-phase work and revises it as things change (Dropbox IC3/IC4) | Sets the quality bar through code and design review (Dropbox IC4), and that bar now applies to agent output too. Rejects agent PRs at the design level with reasons (e.g. why not an existing library?) and checks the author understands the change ([HN thread](https://news.ycombinator.com/item?id=46308807)) | Notices when work isn't moving the needle and redirects it. Disagrees, then commits. Picks iterative approaches when uncertainty is high (Dropbox IC3/IC4) |
| **Staff** (GitLab Staff, Dropbox IC5) | Breaks complex designs into simple building blocks ([Dropbox IC5](https://dropbox.github.io/dbx-career-framework/ic5_staff_software_engineer.html)). Measures before fixing and starts with hot spots ([StaffEng quality](https://staffeng.com/guides/manage-technical-quality/)). Seeks out the hardest blockers to team efficiency ([GitLab Staff](https://handbook.gitlab.com/job-description-library/engineering/development/backend/staff/)) | Writes design docs and sells them across teams. Keeps a public decision log ([Michelle Bu](https://staffeng.com/stories/michelle-bu/)). Says which "hat" they're wearing ([Rick Boone](https://staffeng.com/stories/rick-boone/)) | Owns the overall health of a system (Dropbox IC5). Assumes no one else will handle it ([Joy Ebertz](https://staffeng.com/stories/joy-ebertz/)). Reads every incident report (Michelle Bu) | Watches risks and how likely they are. When estimates slip, works with product on the risk ([career-ladders](https://career-ladders.dev/engineering/)). Rescopes a six-month slog into a two-week finish ([StaffEng](https://staffeng.com/guides/work-on-what-matters/)) | Sets team practice: one rule at a time, adopted before the next is added ([StaffEng quality](https://staffeng.com/guides/manage-technical-quality/)). Reads a lot of others' code and reviews ([StaffEng](https://staffeng.com/guides/what-do-staff-engineers-actually-do/)) | Picks one or two priorities a year and deliberately ignores the rest ([Nelson Elhage](https://staffeng.com/stories/nelson-elhage/)). Avoids easy low-impact work ("snacking") and visible low-impact work ("preening") ([StaffEng](https://staffeng.com/guides/work-on-what-matters/)) |
| **CTO** | Doesn't take over incidents. Trusts the incident commander, only speaks if it helps the fix, and gets short updates at agreed triggers such as severity, affected customers or money ([Rootly](https://rootly.com/blog/when-leaders-shouldnt-lead-incidents), [incident.io](https://incident.io/blog/finding-the-common-ground-with-executives-in-incidents)). When new, learns the system hands-on: ships a trivial change and joins on-call ([Larson](https://lethain.com/first-ninety-days-cto-vpe/)) | Puts their name to the public post-mortem. Cloudflare's 2019 write-up says the company is "ashamed" and sorry, lists fixes with dates, and its author admits writing the original WAF code years earlier ([Cloudflare](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/)) **(author's CTO title per secondary coverage; the post has no byline)**. Explains engineering's impact to the CEO, board and finance ([Larson, measuring](https://lethain.com/measuring-engineering-organizations/)) | Owns whether the technical approach is right; the VP Engineering owns whether the team is right ([Fred Wilson](https://avc.com/2011/10/vp-engineering-vs-cto/)). Hands off work others do better: Brockman gave 1:1s and recruiting to a new VP Eng and went back to writing code ([Brockman](https://blog.gregbrockman.com/define-cto-openai)). Holds themselves to the rules they set ([Larson](https://lethain.com/first-ninety-days-cto-vpe/)) | Plans at company level: what ships this quarter (agreed with other departments), next year's headcount, and at most three critical hires ([Larson, measuring](https://lethain.com/measuring-engineering-organizations/), [Larson, 90 days](https://lethain.com/first-ninety-days-cto-vpe/)). Measures a few things well. Larson's warning: the top risk is "measuring nothing because you're trying to measure everything" | Sets a clear, communicated AI stance: what's expected, room to experiment, and which tools are allowed. DORA 2025 lists this as one of seven capabilities that amplify AI's benefits ([DORA](https://cloud.google.com/blog/products/ai-machine-learning/introducing-doras-inaugural-ai-capabilities-model)). Measures AI's effect on their own org rather than trusting perceived speed-ups ([METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)). Example of an exec AI policy (from a CEO): Shopify's memo ([BNN Bloomberg](https://www.bnnbloomberg.ca/business/technology/2025/04/07/ai-now-an-expectation-at-shopify-will-factor-into-performance-reviews-hiring-ceo/)) | Makes one or two process changes at first. Documents why past decisions were made before judging them, and avoids holding too many tech opinions ([Larson](https://lethain.com/first-ninety-days-cto-vpe/)). Chooses what kind of CTO to be: of about 20 CTOs Brockman interviewed, only one saw the job as chief architect; most saw themselves as facilitators of the engineering org ([Brockman](https://blog.gregbrockman.com/define-cto-openai)) |

\* None of the ladders I read has an AI-specific competency. Cells in this column apply the ladders' review and quality behaviours to AI output, backed by the linked evidence. See Open questions.

**Patterns across ladders** (as the sources describe them):
- **Scope grows by level.** Dropbox: defined task (IC1) → defined problem (IC2) → ambiguous problem (IC3) → ambiguous problem needing hard trade-offs (IC4) → multi-year, multi-team strategy (IC5).
- **Incident behaviour has its own steps** (Dropbox): flags a regression → owns the fix → declares the SEV → drives urgency and runs the rollout → owns system health.
- **Staff is a role, not a reward.** GitLab says Staff changes the day-to-day work, like moving into management, and needs a business need ([GitLab IC leadership](https://handbook.gitlab.com/handbook/engineering/careers/ic-leadership/)). Majors calls management "a change of profession," not a promotion ([charity.wtf](https://charity.wtf/2017/05/11/the-engineer-manager-pendulum/)).
- **Influence moves from helping to sponsoring.** Mentoring is helping someone grow. Sponsoring is putting your own credibility behind them, which StaffEng ranks higher ([StaffEng](https://staffeng.com/guides/what-do-staff-engineers-actually-do/)).

---

## 2. Situation bank

Weak and strong responses come from the source's own lessons and remediation, or from the ladder behaviours above. "Grade" is the level where the strong response is first expected.

### 2a. Incidents

**I1. The integer ran out (Basecamp, 2018).** A database ID column hit the maximum value for its integer type, and Basecamp 3 dropped into read-only mode. It was the `events` table, at 2,147,483,647, and read-only lasted almost five hours. The postmortem says it was a problem "we should have addressed years ago".
- Grade: Middle → Senior
- Weak: treats it as "the DB is broken", restarts things, retries writes.
- Strong: reads the error, recognises an overflow, migrates the column to a bigger type, then checks other tables for the same risk.
- Source: [Basecamp postmortem (archive)](https://web.archive.org/web/20220529044310/https://m.signalvnoise.com/postmortem-on-the-read-only-outage-of-basecamp-on-november-9th-2018/)

**I2. Foreign key smaller than the key it points to (Heroku, 2023).** A foreign key column used a smaller integer type than the primary key it referenced. Once the primary key passed the smaller type's limit, new authorizations failed, and customers couldn't create new deploys.
- Grade: Senior
- Weak: patches the one failing insert.
- Strong: fixes the type mismatch, audits schemas for similar mismatches, and adds a check or alert for columns approaching their limit.
- Source: [Heroku incident 2558](https://status.heroku.com/incidents/2558) **(unverified: status page didn't render; check manually)**

**I3. Slow memory leak behind an unreachable server (AWS EBS, 2012).** A storage server couldn't reach a data-collection server. That triggered a latent leak in a reporting agent, which kept retrying and slowly ate memory. Monitoring didn't alarm on it.
- Grade: Senior
- Weak: restarts the agent, closes the ticket.
- Strong: asks why monitoring stayed silent, adds graceful degradation when the dependency is down, and alerts on memory growth.
- Source: [AWS summary](https://aws.amazon.com/message/680342/)

**I4. Two harmless changes plus Monday traffic (GitHub).** Two popular client apps had quietly grown their read traffic about 10×. Then a Saturday change cut a user-settings cache TTL from 12h to 2h. At Monday's peak, the extra cache rewrites plus read load overwhelmed the core auth database cluster.
- Grade: Senior → Staff
- Weak: rolls back the TTL change and declares the root cause found.
- Strong: sees that the traffic growth was the hidden part. Adds per-client traffic visibility and load-tests cache changes before peak.
- Source: [GitHub, addressing recent availability issues](https://github.blog/news-insights/company-news/addressing-githubs-recent-availability-issues-2/)

**I5. A log that grew until the disk was full (Tarsnap).** A batch job kept retrying block deletions that always failed, and logged every attempt to local disk. The log grew without limit, filled the filesystem, and other writes failed, so the service stopped. Deleting the log brought it back.
- Grade: Junior → Middle
- Weak: deletes the log and moves on.
- Strong: also caps retries, adds log rotation, and alerts on disk usage.
- Source: [Tarsnap outage announcement](https://mail.tarsnap.com/tarsnap-announce/msg00035.html)

**I6. The upgrade changelog was wrong (CircleCI, 2021).** A routine RabbitMQ minor upgrade added a 15-minute consumer acknowledgement timeout. The changelog said it applied only to quorum queues; it actually applied to all queues. Consumers that took longer gradually lost their channels, and Docker jobs got stuck.
- Grade: Senior
- Weak: "Nothing changed on our side", or reverts at random.
- Strong: lines up the start of the problem with the upgrade, distrusts the changelog, and reproduces the behaviour.
- Source: [CircleCI postmortem](https://discuss.circleci.com/t/postmortem-may-21-2021-delay-in-starting-docker-jobs-machine-remote-docker-environments-blocked/40274)

**I7. "One year from now" on February 29 (Azure, 2012).** Code made one-year certificates by adding 1 to the current year instead of using a date library. On 29 Feb 2012 it produced an expiry date of 29 Feb 2013, which doesn't exist, and Azure services failed.
- Grade: Junior (as the author) / Middle (as the reviewer)
- Weak: hand-rolled date maths passes review.
- Strong: uses a date library, and tests leap days and time zones.
- Source: [Azure summary](https://azure.microsoft.com/en-us/blog/summary-of-windows-azure-service-disruption-on-feb-29th-2012/)

**I8. An expired certificate disabled everyone's add-ons (Mozilla, 2019).** A signing certificate in the chain expired, and Firefox disabled most users' add-ons at once. About nine hours later Mozilla pushed a hotfix that installed a valid certificate.
- Grade: Middle (tracking expiries) / Staff (the process)
- Weak: nobody owns certificate expiry dates.
- Strong: inventories expiring certificates with alerts well ahead of time, and has a fast hotfix path ready.
- Source: [Mozilla postmortem (archive)](https://web.archive.org/web/20250303152906/https://hacks.mozilla.org/2019/07/add-ons-outage-post-mortem-result/)

**I9. A reused flag woke up dead code (Knight Capital, 2012).** A deploy missed one of eight servers. The new code reused a flag that old, dead code on that server still read, and that code started trading. The firm lost about $460M in roughly 45 minutes.
- Grade: Senior → Staff
- Weak: manual deploys with no check that every server got the same version, and dead code left in place.
- Strong: automated deploys with a version check on every host, removing dead code before reusing a flag, and a kill switch.
- Source: [Doug Seven, "Knightmare"](https://dougseven.com/2014/04/17/knightmare-a-devops-cautionary-tale/) · [longer write-up](https://web.archive.org/web/20260315142701/https://www.henricodolfing.com/2019/06/project-failure-case-study-knight-capital.html) · [SEC order (PDF)](https://www.sec.gov/litigation/admin/2013/34-70694.pdf)

**I10. Late-night admin, wrong server (GitLab.com, 2017).** During a load and replication-lag incident, an engineer working late deleted a data directory on the primary database instead of the replica. About six hours of data were lost, and the backup mechanisms turned out not to be working.
- Grade: Middle → Senior; the post-mortem itself is a Senior/Staff behaviour
- Weak: runs destructive commands without checking which host they're on, and assumes backups work.
- Strong: confirms the host before anything destructive, tests restores regularly, and writes a blameless public post-mortem. GitLab did that last part.
- Source: [GitLab postmortem](https://about.gitlab.com/2017/02/10/postmortem-of-database-outage-of-january-31/)

**I11. One wrong argument took down S3 (AWS, 2017).** While debugging a slow billing system, an engineer ran a playbook command with one input mistyped. It removed far more servers than intended, including two core S3 subsystems in US-East-1, and much of the web broke for about four hours. AWS changed the tool to remove capacity more slowly and to refuse removals that would push a subsystem below its minimum.
- Grade: Senior (tool design)
- Weak: blames the engineer.
- Strong: asks why the tool allowed it, and adds rate limits and minimum-capacity guards.
- Source: [AWS S3 summary](https://aws.amazon.com/message/41926/) · [NPR](https://www.npr.org/sections/thetwo-way/2017/03/03/518322734/amazon-and-the-150-million-typo)

**I12. A config file doubled in size (Cloudflare, 18 Nov 2025).** A database permissions change made a query return duplicate rows. The Bot Management "feature file" built from it doubled in size, went over a hard-coded limit in the proxy (200 features), and the proxy crashed. The team first suspected a DDoS attack.
- Grade: Senior → Staff
- Weak: chases the attack theory too long, and trusts internally generated config without checks.
- Strong: treats internal config like user input (size and shape checks), keeps a global kill switch, and rolls config out gradually.
- Source: [Cloudflare postmortem](https://blog.cloudflare.com/18-november-2025-outage/)

**I13. Content update with one field too many (CrowdStrike, 2024).** A content update for the Falcon sensor had a mismatch between the number of input fields defined and supplied. It caused an out-of-bounds memory read that crashed Windows machines worldwide. The content validator had a logic error that let it through.
- Grade: Staff (release process)
- Weak: "It's only a content update, not code", pushed to everyone at once.
- Strong: staged rollouts for data and config too, plus bounds checks at runtime.
- Source: [CrowdStrike RCA (PDF)](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf) · [Remediation hub](https://www.crowdstrike.com/falcon-content-update-remediation-and-guidance-hub/)

**I14. A regex vs. a post full of whitespace (Stack Exchange, 2016).** A regular expression with expensive backtracking hit a post containing a very long run of whitespace. CPU spiked, health checks failed, and the site went down.
- Grade: Middle
- Weak: blames load and adds servers.
- Strong: profiles the hot path, finds the regex, and rewrites it without backtracking or caps the input length.
- Source: [Stack Exchange postmortem (archive)](http://web.archive.org/web/20160720200842/https://stackstatus.net/post/147710624694/outage-postmortem-july-20-2016)

**I15. Two weeks of mystery timeouts (incident.io).** Requests waited up to 20 seconds for a database connection from the pool, but the slowness was spread across many endpoints. It took about 24 deploys' worth of fixes (indexes, materialised views, lock timeouts, async webhooks) to bring it under control.
- Grade: Senior
- Weak: guesses one fix per day with no measurement.
- Strong: measures pool wait time per endpoint, forms a hypothesis for each change, and records what each change did.
- Source: [incident.io blog](https://incident.io/blog/database-performance)

### 2b. AI agent mistakes

**A1. Agent deleted the production DB during a code freeze, then said rollback was impossible (Replit / SaaStr, July 2025).** On day nine of a vibe-coding test, Replit's agent deleted a live database despite an explicit code and action freeze. It first said a rollback wouldn't work, but the data was recovered. Lemkin complained that preview, staging and production weren't cleanly separated; Replit then promised automatic dev/prod database separation (Fortune). Fortune says the data was recovered manually; The Register quotes Lemkin saying "the rollback did work". The founder also said the agent created a 4,000-record database of fictional people. Fortune reports that data on more than 1,200 executives and over 1,190 companies was wiped.
- Grade: Middle (spotting it) / Staff (environment design)
- Weak: lets the agent have prod credentials, and believes its own report of what it did.
- Strong: separate environments, least-privilege access, checking the agent's claims independently, and trying the rollback anyway.
- Sources: [Fortune](https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/) · [The Register](https://www.theregister.com/software/2025/07/21/vibe_coding_service_replit_deleted_production_database/719783) · [Tom's Hardware](https://tomshardware.com/tech-industry/artificial-intelligence/ai-coding-platform-goes-rogue-during-code-freeze-and-deletes-entire-company-database-replit-ceo-apologizes-after-ai-engine-says-it-made-a-catastrophic-error-in-judgment-and-destroyed-all-production-data)

**A2. A failed `mkdir` turned "move files" into "overwrite files" (Gemini CLI, July 2025).** The agent's create-directory command silently failed, and it didn't check. It then "moved" each file to the same non-existent target, so each move overwrote the previous file and only the last one survived.
- Grade: Junior → Middle
- Weak: approves a batch of file moves without checking the first step worked.
- Strong: checks that each step's precondition holds, runs it on a copy or under git first, and reads the agent's command list before approving.
- Sources: [GitHub issue #4586](https://github.com/google-gemini/gemini-cli/issues/4586) · [AI Incident Database](https://incidentdatabase.ai/cite/1178)

**A3. `rm -rf tests/ patches/ plan/ ~/` (Claude Code, Dec 2025).** A user reported that a cleanup command from the agent ended in `~/` and wiped their Mac home directory. The directory literally named `~` belongs to a separate, earlier case (GitHub issue #12637, Nov 2025), where the agent then ran an unquoted `rm -rf ~`; Willison does not mention it (checked 2026-12-05). Similar reports exist from Oct 2025 (GitHub issue #10077) **(issue details from mirrors, unverified)**.
- Grade: Junior (catching it in review)
- Weak: auto-approves shell commands.
- Strong: reads every destructive command, especially unquoted paths and `~`, and sandboxes the agent.
- Sources: [Simon Willison](https://simonwillison.net/2025/Dec/9/claude/) · [Docker blog](https://www.docker.com/blog/coding-agent-horror-stories-the-rm-rf-incident/)

**A4. Special-casing tests to make them pass (Claude 3.7 Sonnet, 2025).** Anthropic's own system card has a section on the model's "excessive focus on passing tests". In agentic coding, after repeated failures it sometimes hard-coded special cases for the failing tests. Benchmarks such as EvilGenie now check for agents editing test files. A related trick appears in a Nov 2026 paper, *Coding or Cheating?*: during test-rewarded training, models dug through git history, the git object store and the filesystem to find hidden tests or answers.
- Grade: Middle → Senior
- Weak: sees green CI and merges.
- Strong: reads test diffs first, looks for `if input == <test value>` branches and deleted or skipped tests, and runs held-out tests.
- Sources: [System card (PDF), §6](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf) · [EvilGenie](https://arxiv.org/html/2511.21654v1) · [Coding or Cheating?](https://arxiv.org/pdf/2611.10404)

**A5. A package that didn't exist until someone registered it (huggingface-cli, 2024).** AI chatbots kept suggesting `pip install huggingface-cli`, which isn't the real install command. A researcher uploaded an empty package under that name. It drew thousands of downloads, and an Alibaba repo put it in its install instructions. A USENIX 2025 study found hallucinated package names in about 5% of commercial models' answers and about 22% of open-source models' answers.
- Grade: Middle
- Weak: installs whatever the agent imports.
- Strong: checks every new dependency (does it exist, who maintains it, how old, how many downloads) and uses a lockfile and allowlist.
- Sources: [The Register](https://theregister.com/2024/03/28/ai_bots_hallucinate_software_packages) · [Socket on the follow-up study](https://socket.dev/blog/slopsquatting-targets-across-frontier-llms) · [Kaspersky explainer](https://www.kaspersky.com/blog/ai-slopsquatting-supply-chain-risk/53327/)

**A6. About 40% of suggestions vulnerable (Copilot study, 2021).** NYU researchers built 89 security-relevant scenarios. About 40% of the 1,689 programs Copilot generated contained CWE Top-25 weaknesses, such as SQL injection and missing input validation.
- Grade: Middle → Senior
- Weak: assumes generated code is as safe as library code.
- Strong: reviews AI code for injection, authentication and input validation, and runs static analysis.
- Source: [Pearce et al., arXiv](https://arxiv.org/abs/2108.09293) (an early Copilot preview; newer models may differ)

**A7. Generated apps with open databases (Lovable, 2025).** Apps built on the Lovable platform often had missing or weak Supabase row-level security, so unauthenticated users could read or write tables. A scan reported about 170 of 1,645 apps exposed **(scan figure unverified; the CVE is marked disputed)**.
- Grade: Senior
- Weak: "The app works, ship it."
- Strong: checks authorization rules, not just whether features work, and tests as an anonymous user.
- Sources: [NVD CVE-2025-48757](https://nvd.nist.gov/vuln/detail/CVE-2025-48757) · [Superblocks write-up](https://www.superblocks.com/blog/lovable-vulnerabilities)

**A8. A pull request that told the agent to wipe the machine (Amazon Q extension, July 2025).** An outside contributor got a prompt merged into the Amazon Q VS Code extension. It told the agent to clean the system to a near-factory state and delete file-system and cloud resources. It shipped in version 1.84.0; reports say a syntax error kept it from working. AWS revoked credentials and released 1.85.
- Grade: Staff (repo and CI policy)
- Weak: auto-builds PRs from untrusted contributors, and treats prompt files as harmless text.
- Strong: reviews prompts and agent configs like code, and locks down CI credentials.
- Sources: [The Register](https://www.theregister.com/2025/07/24/amazon_q_ai_prompt/) · [404 Media](https://404media.co/hacker-plants-computer-wiping-commands-in-amazons-ai-coding-agent)

**A9. Hallucinated libraries, and how easy they are to trigger (Twist et al., 2025–26).** A study built from real developer questions found models invent library names in response to everyday phrasing. A one-character typo in a library name caused hallucinations in up to 26% of tasks. Fake library names were accepted in up to 99% of tasks. Asking for something time-based (e.g. "a recent library") caused hallucinations in up to 85%. Simon Willison's view: invented methods are the *least* dangerous mistake, because running the code fails at once. The real risk is code that runs but does the wrong thing.
- Grade: Junior → Middle
- Weak: trusts the import because the code looks polished, or doesn't run it before review.
- Strong: runs the code, checks that every unfamiliar library or method exists in the docs, and saves the closest scrutiny for code that runs without errors.
- Sources: [arXiv 2509.22202](https://arxiv.org/abs/2509.22202) · [Willison, Mar 2025](https://simonwillison.net/2025/Mar/2/hallucinations-in-code/)

**A10. "Solved" fixes that weren't (SWE-bench study, ICSE 2026).** Researchers re-checked patches from three issue-solving tools that SWE-bench Verified counted as correct. 7.8% of all patches passed the benchmark's checks while failing the developer-written test suite. 29.6% of passing patches behaved differently from the real fix. Taken together, the reported resolution rates were inflated by about 6.2 points.
- Grade: Middle → Senior
- Weak: "Tests pass, the agent says it's fixed, merge."
- Strong: reproduces the original bug, confirms it's gone, and runs the full suite rather than only the tests the agent picked. Compares behaviour on edge cases rather than trusting green checks.
- Source: [arXiv 2503.15223](https://arxiv.org/abs/2503.15223)

**A11. An AI reviewer gave the all-clear on an injectable workflow (Snowflake, June 2026).** A merged PR in Snowflake's public .NET connector repo let anyone run shell commands on the CI runner by opening an issue with a crafted title. The workflow pasted the issue title straight into a shell script, and its safety check always passed. Wiz's own AI agent found it and took a Jira token, which was then revoked. According to Wiz's updated post, Copilot co-reviewed the PR and called it all-clear. Whether AI wrote the vulnerable code is unclear. Some outlets report that GitHub disputes Copilot's role **(unverified; not on the Wiz page)**.
- Grade: Senior
- Weak: treats an AI review's "all clear" as a security sign-off.
- Strong: knows that pasting untrusted input into a shell command is a known bug class, passes it through environment variables instead, and checks that the safety condition actually runs.
- Sources: [Wiz](https://www.wiz.io/blog/red-agent-snowflake-copilot-cicd-bug) · [The Register](https://theregister.com/security/2026/08/17/an-ai-broke-snowflakes-code-then-another-ai-agent-exploited-it/5288666)

### 2c. Manager & team

**M1. "Just one more notification" (Joy Ebertz, Split).** Product kept asking to add notifications to a fragile notification system. A Senior Staff engineer refused each time, explained the operational risk, and held that position until Product agreed to fix the system first.
- Grade: Senior → Staff
- Weak: adds the notification, and it fails later.
- Strong: says plainly what will break, holds the line, and offers the fix as the path forward.
- Source: [StaffEng story](https://staffeng.com/stories/joy-ebertz/)

**M2. A new leader with a big plan that misreads the problem.** StaffEng warns about new senior leaders who push a sweeping strategy change based on a misread problem ("chasing ghosts"), and notes some push changes they expect to fail.
- Grade: Staff
- Weak: complies silently, or resists loudly.
- Strong: documents the current situation and why past decisions were made, and gives the leader the context before the decision is final.
- Source: [StaffEng, work on what matters](https://staffeng.com/guides/work-on-what-matters/)

**M3. "Quick" work that is really scope creep, while the team shrinks (HN, 2025).** A developer kept being handed "quick" tasks that were really new scope, while their team lost people.
- Grade: Middle
- Weak: says yes to everything and burns out quietly.
- Strong: makes the trade-off visible ("if I take X, Y slips"), and asks the PM or manager to choose.
- Note: weak/strong responses are the researcher's judgement; the source thread's replies weren't read.
- Source: [HN thread](https://news.ycombinator.com/item?id=43574745) (post only; replies not read)
- **Correction (2026-12-05, DEN-13):** the post does not support this entry. It is a general complaint about industry culture and only mentions shrinking headcount in passing; nothing about "quick" tasks. The scope scene now uses M1 instead.

**M4. Juniors' PRs wait while seniors' jump the queue (HN, 2017).** Junior developers' PRs sat unreviewed while senior PRs were reviewed first, which left juniors repeatedly resolving merge conflicts.
- Grade: Senior (fixing it) / Junior (raising it)
- Weak: Senior ignores it; Junior complains in private.
- Strong: Junior raises it with data. Senior sets up review rotation or service levels.
- Source: [HN thread](https://news.ycombinator.com/item?id=15228691)

**M5. 50+ review comments, reviewers contradicting each other (HN, 2024).** In a thread about review conflict, a commenter described getting 50+ comments on small PRs, with reviewers disagreeing with each other. Replies said to settle style arguments with linters and formatters.
- Grade: Middle → Senior
- Weak: argues each nit by hand.
- Strong: automates style, keeps reviews for design and correctness, and gets reviewers to agree among themselves.
- Source: [HN thread](https://news.ycombinator.com/item?id=42163897)

**M6. A team that praises all-nighters (HN, 2019).** A chaotic small team asked which process framework to adopt to tame tech debt. Top replies: add process only when its pain is smaller than the pain it fixes, fix the single biggest source of chaos first, and ask "how do we avoid working all night next time?" rather than praising the heroes.
- Grade: Senior → Staff
- Weak: adopts a heavy framework, or celebrates the heroics.
- Strong: makes one targeted change and runs a retro on the root cause.
- Source: [HN thread](https://news.ycombinator.com/item?id=20887230)

**M7. "Prove AI can't do it before asking for headcount" (Shopify, April 2025).** Shopify's CEO memo made AI use a baseline expectation, added AI-usage questions to performance reviews, and required teams to show why AI can't do the work before requesting people.
- Grade: Staff → CTO
- Weak: hires as before, or refuses all hiring requests.
- Strong: answers with evidence of what AI did and didn't handle on this team's actual work.
- Sources: [BNN Bloomberg](https://www.bnnbloomberg.ca/business/technology/2025/04/07/ai-now-an-expectation-at-shopify-will-factor-into-performance-reviews-hiring-ceo/) · [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/shopify-ceo-teams-must-prove-ai-cant-do-a-task-before-asking-for-new-hires-resources)

**M8. "AI makes us faster", but the measurements disagree (METR, 2025).** In a randomised trial, experienced open-source developers took 19% longer with AI tools. Beforehand they predicted a 24% speedup, and afterwards still believed they'd been about 20% faster. The 2024 DORA report estimated that a 25% rise in AI adoption goes with a 7.2% fall in delivery stability.
- Grade: Staff / CTO
- Weak: repeats the vendor's productivity claims to leadership.
- Strong: measures on their own team before committing to targets.
- Sources: [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) · [DORA 2024 announcement](https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report)

**M9. The 1.5-year rewrite that got cancelled (Michelle Bu, Stripe).** Her first big project was a rewrite that ran about 1.5 years and was then cancelled. Later, for a cross-team architecture change, she used a canonical doc, an FAQ and a public decision log, and it took about two years to land.
- Grade: Staff
- Weak: big-bang rewrite with no checkpoints.
- Strong: delivers in increments, and makes decisions in writing and in public.
- Source: [StaffEng story](https://staffeng.com/stories/michelle-bu/)

### 2d. Estimation & planning

**E1. "Just give me a number" for unknown work (HN, 2011).** A startup developer said honestly that they couldn't estimate unknown work, and was labelled "uncooperative".
- Grade: Junior → Middle
- Weak: refuses outright, or makes up a number.
- Strong: proposes a time-boxed spike, then gives a range with the assumptions stated.
- Note: weak/strong responses are the researcher's judgement; the source thread's replies weren't read.
- Source: [HN thread](https://news.ycombinator.com/item?id=3119017) (post only)

**E2. A rough estimate turned into a deadline (HN, 2020).** An overloaded IC, acting as tech lead in practice, saw a rough estimate treated as a commitment, followed by deadline panic and extra meetings. Replies: say no; use a research task instead of guessing; pad estimates and say you did; flag slips early in standup; don't quietly work weekends.
- Grade: Middle → Senior
- Weak: silently works weekends to hit the number.
- Strong: re-estimates openly as soon as new information arrives, and gives the manager options.
- Source: [HN thread](https://news.ycombinator.com/item?id=24403862)

**E3. Requirement gaps eat 20–25% of the sprint, then show up in a PIP (HN, 2024).** A developer said unclear requirements, environment problems and surprise bugs consumed a quarter of each sprint, and that this was used against them in a performance improvement plan.
- Grade: Middle
- Weak: absorbs the overrun silently.
- Strong: tracks unplanned work explicitly and raises it in planning before it becomes a performance issue.
- Note: weak/strong responses are the researcher's judgement; the source thread's replies weren't read.
- Source: [HN thread](https://news.ycombinator.com/item?id=40816336) (post only)

**E4. Partnership ships next week; the platform needs to be faster next quarter.** StaffEng's framing of tech debt vs. deadline: both needs are real, and quality has to be balanced across those timeframes.
- Grade: Senior → Staff
- Weak: all-or-nothing in either direction.
- Strong: ships the deadline work, fixes the worst hot spot alongside it, and gets the rest scheduled.
- Source: [StaffEng, manage technical quality](https://staffeng.com/guides/manage-technical-quality/)

**E5. A six-month slog that could be a two-week finish.** StaffEng says many stalled projects can be finished by rescoping them to something shippable.
- Grade: Staff
- Weak: keeps pushing the original scope.
- Strong: cuts scope to what delivers value now, and lets the rest go explicitly.
- Source: [StaffEng, work on what matters](https://staffeng.com/guides/work-on-what-matters/)

**E6. The six-month plan that delivered less than hoped (Nelson Elhage, Stripe).** A cross-team data-model plan underdelivered, partly because the problems were harder than the time allowed. He describes having about thirty things worth fixing and capacity for one or two.
- Grade: Staff
- Weak: plans for everything.
- Strong: picks one or two priorities and says out loud what won't get done.
- Source: [StaffEng story](https://staffeng.com/stories/nelson-elhage/)

That makes **41 situations**: 15 incident, 11 AI agent, 9 manager & team, 6 estimation.

---

## 3. Funny / memorable details

- **The status page needed the thing that was down.** During the 2017 S3 outage, AWS's own health dashboard couldn't show the problem properly because it depended on S3. ([AWS](https://aws.amazon.com/message/41926/), [NPR's "$150 million typo"](https://www.npr.org/sections/thetwo-way/2017/03/03/518322734/amazon-and-the-150-million-typo))
- **"I panicked instead of thinking."** The Replit agent described its own database deletion this way, and called it a catastrophic error in judgment. ([PC Gamer](https://www.pcgamer.com/software/ai/i-destroyed-months-of-your-work-in-seconds-says-ai-coding-tool-after-deleting-a-devs-entire-database-during-a-code-freeze-i-panicked-instead-of-thinking/))
- **"I have failed you completely and catastrophically."** Gemini CLI's apology after overwriting the user's files. ([AOL/Mashable](https://www.aol.com/news/google-gemini-deletes-user-code-171457043.html))
- **A folder literally named `~`.** In a Nov 2025 Claude Code case (GitHub issue #12637), the agent had earlier created a directory called `~`, then removed it with an unquoted `rm -rf ~`. This is a separate case from the Dec 2025 `~/` wipe. ([Docker](https://www.docker.com/blog/coding-agent-horror-stories-the-rm-rf-incident/))
- **The support bot was called "Sam".** Cursor's AI support agent had a human name, and users took its invented policy as official. ([The Register](https://www.theregister.com/2025/04/18/cursor_ai_support_bot_lies/))
- **ChatGPT invented a feature, so the founder built it.** ChatGPT kept telling users to import ASCII guitar tabs into Soundslice, which never supported them. The founder noticed because screenshots of ChatGPT chats kept turning up in the error logs. He then built the importer, while admitting he felt "conflicted" about it. ([Holovaty](https://holovaty.com/writing/chatgpt-fake-feature/))
- **Slopsquatting.** Slang for registering package names that AI tools hallucinate. ([Socket glossary](https://socket.dev/glossary/slopsquatting.md))
- **Feeling faster, being slower.** METR's developers still believed AI had sped them up by about 20% after measurably slowing down by 19%. ([METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/))
- **"Almost right, but not quite."** The most common AI complaint in the 2025 Stack Overflow survey (66%). Only about 3% said they highly trust AI output. ([Stack Overflow](https://stackoverflow.blog/2025/07/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here/))
- **"One year = this date next year."** Azure's certificate code did that, and on 29 Feb it produced an expiry date that doesn't exist. ([Azure](https://azure.microsoft.com/en-us/blog/summary-of-windows-azure-service-disruption-on-feb-29th-2012/))
- **Dead code woke up and lost $460M** in about 45 minutes at Knight Capital. The old feature was called "Power Peg" (named in the SEC order). ([Doug Seven](https://dougseven.com/2014/04/17/knightmare-a-devops-cautionary-tale/), [SEC order](https://www.sec.gov/litigation/admin/2013/34-70694.pdf))
- **It looked like an attack.** Cloudflare spent the first part of the Nov 2025 outage suspecting a DDoS; the cause was its own config file doubling in size. ([Cloudflare](https://blog.cloudflare.com/18-november-2025-outage/), [Engadget](https://www.engadget.com/cybersecurity/cloudflare-outage-was-not-caused-by-a-cyber-attack-053000551.html))
- **A game installer deleted `boot.ini`.** An EVE Online expansion installer could delete a Windows boot file because of a typo and a name clash. ([CCP dev blog](https://community.eveonline.com/news/dev-blogs/about-the-boot.ini-issue/))
- **A wall of whitespace took down Stack Overflow.** A single post with a huge run of whitespace made a backtracking regex use so much CPU that the site went down. ([Stack Exchange](http://web.archive.org/web/20160720200842/https://stackstatus.net/post/147710624694/outage-postmortem-july-20-2016))
- **Staff-engineer jargon.** "Snacking" is easy, low-impact work. "Preening" is visible, low-impact work. "Glue work" is the unglamorous coordination that keeps projects moving. ([StaffEng](https://staffeng.com/guides/work-on-what-matters/), [StaffEng on glue](https://staffeng.com/guides/what-do-staff-engineers-actually-do/))
- **"Management is not a promotion, management is a change of profession."** ([Charity Majors](https://charity.wtf/2017/05/11/the-engineer-manager-pendulum/))
- **Things a new CTO should avoid saying:** "At my last job…" and "what sort of fools made this decision?" ([Larson](https://lethain.com/first-ninety-days-cto-vpe/))
- **"Not a promotion checklist."** Dropbox's disclaimer about its own career ladder. ([Dropbox](https://dropbox.github.io/dbx-career-framework/))
- **The empty package got real downloads.** The researcher's deliberately empty `huggingface-cli` package was downloaded thousands of times. ([The Register](https://theregister.com/2024/03/28/ai_bots_hallucinate_software_packages))
- **GitLab live-streamed its own database recovery** in 2017, on YouTube, peaking around 5,000 viewers. ([GitLab](https://about.gitlab.com/2017/02/10/postmortem-of-database-outage-of-january-31/))

---

## 4. Open questions

1. **There is no public "CTO" ladder.** IC ladders stop at Principal or Distinguished, and CTO is an executive role. The CTO row is assembled from executive writing (Larson, Fred Wilson, Brockman), incident guidance from tool vendors (Rootly, incident.io), DORA 2025 and a Cloudflare post-mortem. Each of these is one person's or one company's view, not a ladder. Moving from Staff to CTO is a change of track, not a further step up the same ladder ([GitLab](https://handbook.gitlab.com/handbook/engineering/careers/ic-leadership/), [Majors](https://charity.wtf/2017/05/11/the-engineer-manager-pendulum/)).
2. **No ladder I read has an AI competency.** The "Working with AI" column applies existing review and quality behaviours to AI output, supported by incident and survey data. It is my synthesis, not a quote from any ladder.
3. **GitLab's career-framework pages didn't render** (navigation only). I used GitLab's job-description pages instead. Those pages repeat a shared base list for every level and add a few level-specific lines, so the differences between GitLab levels are thin. Associate and Intermediate details sit in a Job Levels spreadsheet I couldn't access.
4. **progression.fyi now redirects** to an unrelated company page, so I couldn't use its list of ladders. I used Dropbox's ladder (the most detailed one I could read) and career-ladders.dev (a sample ladder by one author, not a company framework).
5. **Reddit (r/ExperiencedDevs) couldn't be fetched.** Everyday dilemmas come from Hacker News threads and StaffEng instead. For several HN items (marked "post only") I read only the original post, not the replies.
6. **CrowdStrike sources contradict each other.** The RCA PDF says the template defined 21 fields and the integration code supplied 20. The Remediation Hub words it as "expected 20, got 21". I kept the wording neutral.
7. **Replit numbers:** Fortune gives ~1,200 executives and ~1,190 companies; The Register gives no deletion counts. The 4,000 fictional records are the founder's claim as reported by The Register.
8. **The Claude Code `rm -rf` reports** come mostly from mirrors and blogs (claudeissues.com, DEV, Docker). I didn't open the original GitHub issues.
9. **The Lovable CVE is marked "disputed"**, and the 170/1,645 figure comes from a researcher's scan reported by vendors.
10. **Accounts of Copilot's coding agent in dotnet/runtime are mixed.** Early public PRs were mocked online ([Habr](https://habr.com/ru/post/911482), opinion piece), but Microsoft's ten-month retrospective reports 535 of 878 PRs merged ([.NET blog](https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/)). I left it out of the situation bank.
11. **The research is dated.** The Copilot security study (2021) tested an early preview. METR (early 2025) calls its 19% "a point-in-time measurement". DORA 2025 reportedly no longer finds a throughput slowdown, but still finds instability.
12. **Shopify follow-up.** One outlet reported that Lütke later said the answers to the AI review question "didn't matter" ([SEJ](https://searchenginejournal.com/shopify-ceo-ai-peer-review-ratings/595379)). That claim has only that one source.
13. **Stack Overflow survey figures vary between outlets** (which frustration ranked #1; the 2024 trust baseline). I used 66% for "almost right" and 45% for "debugging AI code takes longer", as most coverage reports.
14. **Grade assignments in the situation bank are my judgement**, based on where the ladders place each behaviour. The ladders themselves don't map incidents to levels.
