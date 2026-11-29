---
name: commit
description: Commit the working tree as small conventional commits, one per logical chunk of work. Use when the user says "commit", "micro commit", "commit this", or "/commit". Pushes to `main`. To publish a post, pass "publish <slug>" as the arguments.
model: haiku
context: fork
background: false
---

# Commit

Group the uncommitted work into micro commits on `main` and push them.

You run in a fresh context on Haiku: you can't see the conversation, and nobody answers questions. Make each call yourself with the rules below, and explain it in the report. Never force-push, tag, or open a pull request.

## 1. Check the review

The `code-review` skill records a hash of the tree it passed. Compare it with the current tree before anything else:

```bash
cmp -s <(~/.claude/scripts/tree-hash.sh) "$(git rev-parse --git-dir)/review-passed" && echo reviewed || echo not-reviewed
```

If it prints `not-reviewed`, commit nothing and report: "The tree changed since the last passing review, or none ran. Run code-review first." Don't edit any file before committing; the hash covers the whole tree.

## 2. Commit

1. `git status --short && git diff --stat HEAD`. Stop and report if a merge or rebase is in progress, or if the branch isn't `main`.
2. Read the diff one file or group at a time (`git diff HEAD -- <paths>`), and new text files in full.
3. Group: each commit is one change a reviewer could revert. Tests go with their code, `package-lock.json` with `package.json`, and each post's content on its own. A file with two changes goes in the commit of its main one. Never force-add gitignored files.
4. Commit each group with `git add <paths> && git commit -m "<subject>"`. Let the lefthook hooks run (never `--no-verify`). If a hook fails, fix it and retry once; otherwise stop and report.
5. Check drafts before pushing: run `git diff origin/main -- public/content/ | grep -n '^[-+]draft:'` and check every new post's frontmatter. If a commit removes `draft: true`, or adds a post without it, and the arguments don't say "publish <slug>" for that post, don't push. Report which post it is so the main session can ask Greg.
6. Push and find the run:

```bash
git pull --rebase origin main && git push origin main
gh run list --commit "$(git rev-parse HEAD)" --limit 1 --json databaseId,url -q '.[0]'
```

If the rebase stops on a conflict, run `git rebase --abort` and report. Don't wait for CI; the main session watches it.

## Rules

- Format: `type: subject`, type one of `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `content`.
- Subject: lowercase, imperative, no period, under 72 characters. Before each commit, check `git diff --cached` against the subject. Add a body only for a reason the subject can't give.
- Follow the writing rules in `docs/code-standards.md`.
- No trailers, co-authors, or "Generated with" lines.

## Report

The commits as `sha subject`, the CI run ID and URL (or the pushed SHA if none is listed yet), files left uncommitted and why, any draft held back, and any call you made on your own.
