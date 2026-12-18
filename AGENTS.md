<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# gregrickaby.com

Greg Rickaby's personal site (<https://gregrickaby.com>): blog, photo gallery, resume, and contact page. Markdown in `public/content/`; the only database is a SQLite file of post reactions. Every page except `/search` prerenders at build time.

## Stack

Next.js 16.4 (App Router, Cache Components, Partial Prefetching, typed routes, Rust React Compiler) · React 19.3 · TypeScript 7 (strict) · CSS Modules with cascade layers · Vitest 5 + Testing Library + happy-dom · Playwright with `@next/playwright` · Oxlint and Oxfmt ([ADR 0011](docs/adr/0011-oxlint-and-oxfmt.md)), Stylelint, lefthook · Datadog (`dd-trace`, browser RUM).

## Commands

```bash
npm run check      # content, CSS module types, typecheck, lint, unit tests with coverage
npm run format     # Oxfmt (CI runs format:check)
npm run build      # content + production build
npm run test:e2e   # Playwright: builds and runs critical paths, with and without JavaScript
npm run content -- --drafts  # rebuild .generated/ after editing Markdown, photos, or demos
```

Secrets go in `.env.local` (see `.env.example`).

## Layout

- `app/`: routes. `(site)/` holds every static page; `search/`, `geocities/` (an easter egg with no site shell, `noindex` in its metadata, so never disallowed in robots.txt), and the text routes (`feed.xml`, `llms.txt`, `md/`, `robots.txt`) sit outside it.
- `components/`: Server Components, each with its CSS Module beside it. `components/islands/` holds all client code: `audio/` (the sound engine, chiptune player, and tape decks), `demo-kit/`, and `demos/<slug>/`.
- `lib/`: runtime code for the app. `lib/logger.ts` is the shared logger, built with `@gregrickaby/next-datadog`.
- `scripts/`: Node scripts run outside Next: the content build (`build-content.ts` and `content-build/`) and the post-deploy hooks. App code never imports from `scripts/`; scripts import by relative path with the `.ts` extension.
- `lint/`: the repo's own Oxlint and Stylelint rules.
- `tests/`: `unit/` mirrors the source folders; `e2e/` is Playwright; `helpers/` and `stubs/` support both.
- `docs/`: `code-standards.md`, `architecture.md` (feature notes), `review.md`, `post-review.md`, `error-triage.md` (for the `triage-errors` skill), and the ADRs.

## Architecture

- **Content is built, not read at runtime.** `scripts/build-content.ts` renders Markdown (shiki, heading ids, figure captions), sanitizes it, measures images, and reads photo EXIF into `.generated/content.json`, which `lib/content.ts` imports. Never read the filesystem at request time (the reactions database is the one exception).
- **Drafts** ([ADR 0010](docs/adr/0010-drafts.md)). `draft: true` keeps a post out of builds; `npm run dev` shows it marked "Draft". Every new post starts with `draft: true`. Only Greg publishes: ask him "Ready to publish?" when a post is done, and remove `draft: true` only after he says yes, in a commit of its own. Never run `npm run content` without `--drafts`, or `npm run build`, while the dev server runs: both drop drafts from `.generated/`.
- **Modified dates** ([ADR 0009](docs/adr/0009-modified-dates.md)). Bump a post's `modified` only for a rewrite, new sections, or corrected facts.
- **Static by contract** ([ADR 0001](docs/adr/0001-static-by-contract.md)). Pages in `app/(site)/` must not read cookies, headers, or search params, or do uncached work; `ensureStatic = 'navigation'` fails the build if they do. Param routes (`[slug]`, `tag/[tag]`, `category/[category]`, `/search`) set `instant = false`, and links to them use `prefetch={true}`.
- **404s and 410s** ([ADR 0002](docs/adr/0002-missing-path-404s.md), [ADR 0012](docs/adr/0012-gone-paths-410.md)). `proxy.ts` rewrites unknown post, tag, and category paths to a full 404. Add a new top-level route to `ROUTES` in `lib/missing-path.ts`. Removed pages with no replacement go in `lib/gone.ts` (a 410), never a redirect to `/`.
- **Feature notes.** Images, demos, reactions ([ADR 0013](docs/adr/0013-emoji-reactions.md)), the currently-reading list ([ADR 0004](docs/adr/0004-goodreads.md)), and the theme have their own rules in [docs/architecture.md](docs/architecture.md). Read its entry before touching one.
- **Client islands.** Server Components by default. Client code lives in `components/islands/` and the error boundaries, and never fetches. Exceptions: the reaction buttons call a server action, and Copy as Markdown loads `/<slug>.md` on click.
- **Markdown copies** ([ADR 0005](docs/adr/0005-markdown-copies-and-llms-txt.md)). Each post's source is served at `/<slug>.md` from `.generated/markdown.json` (keep it out of `content.json`) and listed in `/llms.txt`. `/robots.txt` and the `Content-Signal` header say search and AI answers yes, training no.
- **Tags and categories** ([ADR 0008](docs/adr/0008-single-word-tags.md)): lowercase letters, digits, and hyphens. Reuse existing tags, and redirect a retired tag's URL.
- **Observability** ([ADR 0007](docs/adr/0007-observability.md)). App and lib code log through `lib/logger.ts` (from `@gregrickaby/next-datadog`), never `console`; it falls back to the console without `DD_API_KEY`. Logs carry no visitor IPs, raw headers, or query strings. Browser values inline at build time without `NEXT_PUBLIC_`.
- **HTML injection** only in `components/prose.tsx`, `components/json-ld.tsx` (`serializeSchema`), and the theme script in `app/layout.tsx` (lint).
- **Site config.** Copy, nav, and links in `lib/site.ts`; old WordPress redirects in `lib/redirects.ts`; security headers and CSP in `lib/headers.ts`, matching what Cloudflare sends ([ADR 0006](docs/adr/0006-deploy.md)).

## Rules

Read `docs/code-standards.md` before writing or reviewing code. It covers TypeScript, modules, naming, comments, styles, errors, tests, and the writing rules for UI copy, docs, and commits.

Never use UI libraries, or commit plans (keep them in the session scratchpad or `.plans/`). Ask before adding dependencies. Keep links, search, and reactions working without JavaScript.

Fix an obvious gap in the task's scope in the same change and report it; don't stop to ask. Ask only for real conflicts, dependencies, or design calls.

## Testing

Unit tests run in Node; component tests add `// @vitest-environment happy-dom`. Helpers are in `docs/code-standards.md` Tests. E2E builds the site and runs it with and without JavaScript, in CI only, inside the Playwright Docker image ([ADR 0016](docs/adr/0016-e2e-in-playwright-image.md)). Coverage is 100% (95% enforced): keep it at 100%.

## Definition of done

Work on a branch up to date with `main` (`git fetch && git switch -c <branch> origin/main`). `npm run format:check` and `npm run check` pass, with coverage at 100%. Posts stay drafts until Greg says to publish (see "Drafts"). CI runs `npm run test:e2e` on each push to `main`, except pushes that change only Markdown outside `public/content/`, files under `docs/`, or files under `.claude/`.

## Deploy

Coolify builds `main` and runs `npm start` on port 3000 (health check `/api/health`), behind Cloudflare ([ADR 0006](docs/adr/0006-deploy.md)). After each deploy it purges the CDN and notifies search engines ([ADR 0014](docs/adr/0014-notify-search-engines-on-deploy.md)). Requests reach the origin only through a Cloudflare Tunnel; it takes no direct connections, so `cf-connecting-ip` comes from Cloudflare.

## Decisions

Architecture decision records live in `docs/adr/`, from `docs/adr/template.md`, named `NNNN-short-slug.md`. Write one for a new decision that future work must respect, and link it here; `tests/unit/adr.test.ts` fails until you do. When a decision replaces another, update the old record in place instead of adding a superseding one.

## Review

`code-review` reads this section and [docs/review.md](docs/review.md), the review standard, on top of the rules above and `docs/code-standards.md`. GitHub runs the same review on Opus when a PR opens, gets a push, reopens, or leaves draft (`.github/workflows/claude-code-review.yml`, skipped for Dependabot and when CI would skip). Each run clears the last run's approval, and its check fails when no review was posted, as on a PR that edits that workflow. `.github/workflows/claude.yml` answers `@claude` in issues and PR comments; comment `@claude review` for another pass. Both sign in with the `CLAUDE_CODE_OAUTH_TOKEN` secret. Answer the review's comments like any other.

- Review `.ts`, `.tsx`, `.css`, and `public/content/`. Skip `.generated/` and `*.module.css.d.ts`.
- Boundaries: dates, empty values, missing images or EXIF, first and last post.
- E2E runs in CI only, so grep `tests/e2e/` for every title, heading, label, selector, and file name the diff changed, and update the specs that use them.
- Blockers: a page, link, search, or reaction breaks (with or without JavaScript), a draft or secret ships, or a log leaks visitor data.
- Checks: `npm run format && npm run check`, coverage at 100%.
- QA: each page the change touches, at `https://localhost:3000`.
- Posts: when the diff touches a post or page under `public/content/`, follow [docs/post-review.md](docs/post-review.md).

## Commits

`commit` reads this section.

- Ships by PR: work on a branch (`issue-<n>` for an issue), open a PR with `gh pr create`, and never commit or push to `main`. Greg reviews and merges. CI runs on each PR.
- Types: `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `chore`, `content`. Each post's content goes in its own commit.
- Drafts: before pushing, run `git diff origin/main -- public/content/ | grep -n '^[-+]draft:'` and check every new post's frontmatter. If a commit removes `draft: true`, or adds a post without it, and the arguments don't say "publish <slug>" for that post, don't push. Report the post so the main session can ask Greg.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
