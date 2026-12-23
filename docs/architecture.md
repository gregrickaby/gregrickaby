# Architecture notes

Rules for single features. Read the matching entry before changing one.

- **Content build.** `scripts/build-content.ts` renders Markdown (shiki, heading ids, figure captions), sanitizes it, measures images, and reads photo EXIF into `.generated/content.json`.
- **Images.** Use `next/image`. The build writes `/_next/image` URLs and `srcset` into post HTML (`lib/images.ts`); HDR gain map JPEGs keep the original file for full-size views. A post with `featuredImage` needs `featuredImageAlt`, or the build fails. In Markdown, `#left` or `#right` on an image floats it beside the text.
- **Demos.** A post places one with `<div data-demo="name"></div>` on its own line. Each post's demos live in `components/islands/demos/<slug>/`: `demos.tsx` (client components) and `registry.ts` (names and titles, readable by the server). Build them from `components/islands/demo-kit/` (`Plot`, `Controls`, `DemoButton`, `Slider`, `Caption`). Sound plays through `playNotes` in `components/islands/audio/sounds.ts`, and music through the NES-style player in `audio/chiptune.ts`. Run `npm run content -- --drafts` after adding one.
- **Reactions** ([ADR 0013](adr/0013-emoji-reactions.md)). Four emoji (`REACTIONS` in `lib/site.ts`), one per visitor, stored by `lib/reactions.ts` in SQLite at `LIKES_DB_PATH`. They are submit buttons and the Share menu is a native popover, so both work without JavaScript. Post pages never read the database, and never call a `'use cache'` function from a post page.
- **Currently reading** ([ADR 0004](adr/0004-goodreads.md)). The home page's books come from `READING` in `lib/site.ts`, edited by hand, with covers in `public/books/`. Nothing fetches Goodreads. Keep `reactMaxHeadersLength: 0` in `next.config.ts`.
- **Geocities page.** `app/geocities/` is an easter egg with no site shell. It is `noindex` in its metadata, so never disallow it in robots.txt: a crawler has to fetch the page to see that.
- **Theme.** Color tokens use `light-dark()` in `app/styles/tokens.css`. A `theme` cookie, applied by an inline script before paint, sets `data-theme` on `<html>`.
