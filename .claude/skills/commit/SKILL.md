---
name: commit
description: Commit the working tree as small conventional commits, one per logical chunk of work. Use when the user says "commit", "micro commit", "commit this", or "/commit". Pushes to `main`.
---

# Commit

Group the uncommitted work into micro commits on `main` and push them. Runs in this session right after `code-review`: you already know the diff, so don't re-read it, review it again, or run the checks again.

## Steps

1. `git status --short && git diff --stat HEAD`. Stop if a merge or rebase is in progress, or if `code-review` ended with `Ready to commit: no`. If the branch isn't `main`, stop and report.
2. Group from what you already know: each commit is one change a reviewer could revert. Tests go with their code, `package-lock.json` with `package.json`, and each post's content on its own. A file with two changes goes in the commit of its main one. Read a file's diff only if you don't know what changed in it. Never force-add gitignored files.
3. Commit each group with `git add <paths> && git commit -m "<subject>"`. Let the lefthook hooks run (never `--no-verify`). If a hook fails, fix it and retry once; otherwise stop and report.
4. Push, then watch CI in the background:

```bash
git pull --rebase origin main && git push origin main
sha=$(git rev-parse HEAD)
until id=$(gh run list --commit "$sha" --limit 1 --json databaseId -q '.[0].databaseId') && [ -n "$id" ]; do sleep 5; done
gh run watch --exit-status "$id"
```

If the rebase stops on a conflict, run `git rebase --abort` and report. If CI fails, fix it and push again.

Before pushing, run `git diff origin/main -- public/content/ | grep -n '^[-+]draft:'` and check every new post's frontmatter. If a commit removes `draft: true`, or adds a post without it, and Greg didn't say to publish that post in this session, stop before pushing: put `draft: true` back and ask him.

## Rules

- Format: `type: subject`, type one of `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `content`.
- Subject: lowercase, imperative, no period, under 72 characters. Add a body only for a reason the subject can't give.
- Follow the writing rules in `docs/code-standards.md`.
- No trailers, co-authors, or "Generated with" lines. Never force-push or open a pull request.

## Report

The commits as `sha subject` and the CI result.
