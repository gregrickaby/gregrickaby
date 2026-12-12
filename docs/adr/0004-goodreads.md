# 0004. Hand-edit the "Currently Reading" list

- Date: 2026-10-23
- Updated: 2026-12-12
- Status: Accepted

## Context

The home page shows what Greg is reading. Goodreads removed its shelf RSS feeds, so the first version scraped the "Currently Reading" box on his public profile page in a `'use cache'` function.

In December 2026 Goodreads started answering that request with an AWS WAF bot challenge: a `202` with an empty body and `x-amzn-waf-action: challenge`. A server-side fetch can't pass it, so the scrape found no books, hid the band, and logged an error every 15 minutes.

## Decision

- The books live in `READING` in `lib/site.ts`, a hand-edited list of title, optional series, author, Goodreads link, and optional cover. Greg edits it when he starts or finishes a book.
- Covers are files in `public/books/`, named by Goodreads book id, with their width and height in `READING`. Each cover shows at its own shape, so square audiobook covers aren't cropped.
- The home page reads `READING` at build time and makes no request to Goodreads.
- `next.config.ts` keeps `reactMaxHeadersLength: 0`. A page that revalidates at runtime otherwise stores the `Link` header with the page, so the `llms.txt` link repeats in every response.

## Consequences

- The band never breaks on a Goodreads change and the home page prerenders fully static.
- The list goes stale unless Greg updates it. An empty list hides the band.
- React sends no preload `Link` headers for any page.
