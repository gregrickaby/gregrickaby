# Error triage

The global `triage-errors` skill reads this file. It holds what's specific to gregrickaby.com.

## The site

- Datadog service: `gregrickaby`. The org also holds reddit-viewer, so filter every query to this service.
- Coolify app: `gregrickaby`, UUID `y998hjxu9uor06xecbjnht8l`.
- Datadog has browser RUM and logs, server logs over HTTP intake (`lib/datadog/server.ts`), and APM traces (`dd-trace` preloaded by `npm start`, sent to the "Datadog Agent" Coolify service). Datadog went live on 2026-10-27. See [ADR 0007](adr/0007-observability.md).
- Heartbeat: `instrumentation.ts` logs one at startup and every 15 minutes. About 96 a day means the intake key works. A gap means the app was down or the key broke.

## Cloudflare filters

- The zone has a proxied wildcard (`*.gregrickaby.com`), so scanners hitting made-up subdomains fill it with 526s. Filter GraphQL queries to `clientRequestHTTPHost` `gregrickaby.com` and `www.gregrickaby.com`.
- Exclude `userAgent_notlike: "%early hints%"`. Cloudflare's own Early Hints fetches log as 504s with origin status 0, more than a thousand a day, and no visitor sees them. Early Hints is off on both zones; see [ADR 0006](adr/0006-deploy.md) for why.
- For a failed synthetics check, find the probe at the edge (`userAgent_like: "%Datadog%"`). A 200 cache HIT at the edge for a probe Datadog logged as a timeout means the stall was between Cloudflare and the probe, not the origin.

## Expected

- Unknown post, tag, and category paths are rewritten to a 404 by `proxy.ts`, so 404s on those are expected.

## Known non-issues

- `Uncaught "Script error."` with no stack, from in-app browsers or Mobile Safari (injected scripts).
- View transition aborts: "Viewport size changed", "Prepaint layout check failed", "Transition was aborted because of invalid state".
- A single `UnrecognizedActionError` within minutes of a deploy (a tab left open across it, usually on a reaction button).
- A lone `Minified React error #419` from one device. It's a watch item unless it repeats or a server error matches.
- A `csp_violation` with `error.csp.disposition: report`. It comes from a report-only policy the site never sends (Apple Mail's web view, extensions); the site's policy enforces.
- `XHR error POST .../cdn-cgi/rum` from Apple Mail.
- A `ChunkLoadError` from `HeadlessChrome`.
- A `POST /500` `next.request` span whose `web.request` parent returned 200. It's a POST to a static page with no action, and the visitor saw a 200.
