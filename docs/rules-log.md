# Rules log

One entry per rule added to this repo's `AGENTS.md` or skills because of a mistake or a correction. `retro` checks each entry. Status: `trial`, `kept`, `changed`, `removed`.

## Fix obvious gaps in the task's scope without asking

- Rule: fix an obvious gap in the task's scope in the same change and report it; ask only for real conflicts, dependencies, or design calls. Post review findings get fixed too, best option applied and runner-up named.
- Where: `AGENTS.md` Rules, `docs/post-review.md`. Scope: follow-up fixes inside the current task.
- Added 2026-11-03 as a memory, moved here 2026-12-11. Status: trial. Last checked: never. Evidence: none yet.
- Incident: issue 264: "just work without asking me 500 questions". 2026-11-10: "i expected you to fix the audit results, not stop."

## hygiene commits without asking

- Rule: After validating, `hygiene` runs `code-review` and `commit` without asking.
- Where: `.claude/skills/hygiene/SKILL.md`. Scope: the end of a hygiene run
- Added 2026-12-11. Status: trial. Last checked: never. Evidence: none yet.
- Incident: Hands-off audit 2026-12-11: the skill waited for approval the global workflow no longer needs. Greg: "make sure they're following along and don't override"

## No announced payoffs in posts

- Rule: Never write "OK, I promised you..." or any line that announces a payoff
- Where: .claude/skills/blog-voice/SKILL.md. Scope: blog posts
- Added 2026-12-12. Status: trial. Last checked: never. Evidence: none yet.
- Incident: The multi-tenant post draft used "OK, I promised you scripts"; Greg said it shows up too often
