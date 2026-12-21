# mokuji.js

A table of contents generator: it builds a nested list of links from the heading elements inside an HTML container. `CONTEXT.md` defines the domain vocabulary.

- `ResolvedHeading.identity` is the only source for `heading.id` and for every anchor `href`. Do not add a second way to match anchors to headings, such as a text fallback or a suffix-stripped lookup.
- Test what a library user can observe in the DOM, preferably through `Mokuji()`. Do not assert on internal calls.
- Keep the public API backward compatible unless told otherwise.
- Run `npm run bench` before and after a performance-sensitive change and report both results.
- Before finishing, run `npm run lint`, `npx tsc --noEmit --skipLibCheck`, and `npm test`.
