---
name: commit
description: Commit the working tree as small conventional commits, one per logical chunk of work. Use when the user says "commit", "micro commit", "commit this", or "/commit". Pushes to `main`. To publish a post, pass "publish <slug>" as the arguments.
context: fork
agent: committer
background: false
---

# Commit rules for gregrickaby

Commit the uncommitted work on `main` and push it.

- Branch: if it isn't `main`, stop and report.
- Types: `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `content`.
- Each post's content goes in its own commit.
- Follow the writing rules in `docs/code-standards.md`.
- Drafts, before pushing: run `git diff origin/main -- public/content/ | grep -n '^[-+]draft:'` and check every new post's frontmatter. If a commit removes `draft: true`, or adds a post without it, and the arguments below don't say "publish <slug>" for that post, don't push. Report which post it is so the main session can ask Greg.

Arguments: $ARGUMENTS
