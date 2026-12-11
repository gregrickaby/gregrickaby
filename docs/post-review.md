# Post review

`code-review` follows this when the diff touches a post or page under `public/content/`. Read the post in full and load the `blog-voice` and `humanizer` skills. Fix every finding instead of stopping to report it: apply the best option and name the runner-up.

- Voice: `blog-voice`'s self-check list. Every fact, number, and anecdote must come from Greg, the repo, or a source you checked.
- AI tells: `humanizer` sections A to E. Fix tells in new prose; in Greg's own sentences, flag instead of rewriting.
- SEO, from `seo-audit`'s "What to look for": a title under about 45 characters with the searched words first, a 140 to 155 character description with a concrete detail, a first paragraph that answers the title, `##` headings in searched words, alt text that says what's in each image, and links to related posts. Run `search-console.ts performance --by query --days 90` for the topic. Apply the best title or description and put the runner-up in the Fix column.
