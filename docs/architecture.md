# Technical architecture

## Current design

[Astro 5](../package.json) generates static HTML and CSS in `dist/`. GitHub Pages serves these files without a database or application server. This keeps hosting simple and portable, at the cost of rebuilding for content changes. TypeScript describes records and `@astrojs/check` provides diagnostics. [The lockfile](../package-lock.json) records exact versions. See [operations](../README.md) for commands, previews and publishing.

### Pages and routing

- [Homepage](../src/pages/index.astro) discovers JSON files at build time with `import.meta.glob`, sorts events by ISO date descending and supporters by name, and renders [event cards](../src/components/EventCard.astro).
- [Event template](../src/pages/past-events/%5Bslug%5D.astro) uses `getStaticPaths()` to generate `/past-events/<filename-without-extension>/`. Preserve filenames to keep shared links working. [Archive redirect](../src/pages/past-events/index.astro) points to `#past-events` on the homepage.
- [Shared layout](../src/layouts/Base.astro) provides navigation and metadata. [Global CSS](../src/styles/global.css) adapts grids and navigation for smaller screens. No separate mobile build is needed.
- [Astro configuration](../astro.config.mjs) sets the site and `/learning-futures-brighton` base. Use `import.meta.env.BASE_URL` for internal paths. For a future custom domain, coordinate GitHub Pages and DNS settings, adjust `site` and `base`, then verify HTTPS, routes and assets before switching.

### Content and external services

[Pages CMS configuration](../.pages.yml) defines editor forms. Git holds the content, so already published pages do not depend on editor availability. Keep the forms, [types](../src/types.ts), JSON and templates aligned.

| Source | Build-time use |
| --- | --- |
| `src/data/events/*.json` | Archive and details: `date`, `speaker1`–`speaker3`, resources, host, up to three sponsors and supporter |
| `src/data/supporters/*.json` | Homepage logos with names and optional links |
| `src/data/next-event.json` | `embedCode` supplies the upcoming event iframe source |

CMS uploads go to `public/resources/`. Templates prefix local `/resources/` paths with the site base and encode path segments. Preserve spaces and filename case for Linux builds. Keep large videos external. Original Brighton artwork in `public/images/` is outside CMS uploads; do not crop, retouch or regenerate it without explicit approval.

The homepage extracts a quoted iframe source and accepts HTTPS `lu.ma` or `luma.com` URLs with at most one subdomain. It builds its own lazy-loaded iframe rather than rendering supplied HTML. The visitor’s browser contacts Luma for live details and registration. The fallback handles absent or rejected sources, not an outage after a valid URL loads.

## Automated browser checks

[Playwright](../playwright.config.js) is a development-only dependency. [The suite](../tests/site.spec.js) reads the same JSON as the build, uses Chromium at two viewport sizes and checks shared local links once on desktop. PRs reuse `dist/` and download only the headless Chromium variant, not a full browser matrix. No test runtime ships to visitors. See [local commands](../README.md#browser-tests).

## Development preview (requires GitHub setup)

PRs set `PR_PREVIEW=true` for the whole build and test job. Astro switches the base to `/learning-futures-brighton-preview` and marks HTML `noindex, nofollow`. Playwright uses that base. Local and production builds default to the original path and indexing. The production Pages job alone gets Pages write and identity permissions. Production runs queue separately from per-PR checks and serial preview pushes.

After a successful owner PR run, [the publisher](../.github/workflows/publish-preview.yml) runs from `main`, checks the repository, PR and head revision and reads only that run’s artifact. It never executes PR code. [Archive validation](../.github/prepare-preview.py) rejects unsafe paths and missing indexing directives. The publisher adds `.nojekyll` and `preview.json`, replaces the preview repository contents and rechecks the revision before a non-forced push. GitHub Pages serves the files asynchronously. No second Astro build or application dependency is needed.

The `preview` environment must be restricted to `main`. Its fine-grained token can write only to the preview repository. Both sites share a browser origin, so only trusted owner changes are eligible. HTML indexing controls are not privacy controls and do not cover PDFs. See [setup](../README.md#one-time-preview-setup).

## Known limitations — not fixes or agreed requirements

- Events assume exactly three speaker objects. Dates control order, not eligibility for the archive.
- `dateLabel` is editable but unused; `venue` exists only in the type. The original Luma link is rendered even when its optional URL is absent.
- Base-path and resource handling are repeated across templates. The embed checks do not validate other CMS links.
- Type declarations do not validate JSON at runtime. Current automated checks do not verify all resources, accessibility or browser journeys.
- The shared preview assumes one open owner feature at a time. It can lag while Pages updates. Recheck the revision and any intervening CMS edits before acceptance.

## Possible follow-up

If recurring errors justify it, consider JSON schema validation. This is a proposal only.
