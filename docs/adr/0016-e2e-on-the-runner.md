# 0016. Run E2E on the runner, with a time limit on the browser install

- Date: 2026-11-11, changed 2026-12-21
- Status: Accepted

## Context

The `e2e` job needs Chromium and its system libraries. There are two ways to get them, and both have stalled:

- **Install on the runner.** `npx playwright install-deps chromium` goes through Ubuntu's apt mirrors. Twice, a mirror outage failed the job before any test ran, most recently on 2026-11-11, when `security.ubuntu.com` timed out for about seven minutes.
- **Run in the Playwright Docker image.** This repo did that from 2026-11-11 to 2026-12-21. GitHub downloads the image before the first step runs, so the download can't have its own time limit or a retry. The same download has been seen taking 9 and 21 minutes.

## Decision

The `e2e` job runs directly on `ubuntu-latest` and installs Chromium in its own step. The browser is cached per Playwright version, so most runs install only its system libraries. `.github/scripts/retry-with-timeout.sh` stops an install after 3 minutes, clears any apt left running, and tries once more. Every job in `ci.yml` has a time limit.

## Consequences

- A hung install costs minutes, and the retry often fixes it. An apt outage that outlasts both tries still fails the job: re-run it once the mirror is back.
- Nothing ties CI to a Docker image tag, so a `@playwright/test` bump needs no matching image.
- The cache key includes the Playwright version, so each bump downloads the browser once.
