# Learning Futures Brighton — AI development instructions

These instructions apply throughout the repository. Read [operations](README.md), [product requirements](docs/product.md), [architecture](docs/architecture.md), relevant feature specifications and affected files before making changes. Preserve existing valid instructions and user work. If requirements conflict and the guidance below does not resolve them, explain the conflict to the Product Owner and pause the affected work.

**Never merge a pull request into any branch or deploy to production without the Product Owner's explicit approval for that action and revision.** Approval to develop, a passing build or acceptance of a preview is not permission to merge or publish. Do not enable auto-merge or bypass review.

## Start with the specification

- Describe the user need, scope, exclusions and observable acceptance criteria before implementing a change. Use an existing agreed specification where possible. Resolve unclear requirements with the Product Owner before coding.
- Keep architecture and technical specifications in `docs/`. Distinguish current behaviour from inferred needs and proposals. Keep small fixes proportionate: a short note with expected behaviour and a regression check may suffice. Link the relevant specification in the pull request (PR).
- Document significant decisions, alternatives, costs and constraints. Update affected specifications alongside implementation and keep operational instructions in `README.md` consistent with them. Do not expand the task to unrelated repairs.
- Communicate in plain English for a non-developer Product Owner. Explain what visitors or organisers will notice, why the change matters, trade-offs, ongoing costs and any decision needed. Define unfamiliar terms. Distinguish verified results from assumptions.

## Preserve the website's design and content model

- Keep Astro 5 static output portable. Prefer semantic HTML, existing Astro components and CSS over client-side JavaScript, new frameworks or a backend. Use the configured `import.meta.env.BASE_URL`; test under `/learning-futures-brighton/`, not just the domain root.
- Git is the source of truth. Pages CMS edits event and supporter JSON and `src/data/next-event.json`. Keep `.pages.yml`, `src/types.ts`, templates and records aligned when changing fields. Preserve existing event filenames because they determine public URLs. Protect recent organiser edits.
- Keep CMS uploads in `public/resources/`. Check exact filename case and spaces on Linux. Host large videos externally. **Do not crop, retouch or regenerate the original Brighton artwork in `public/images/` without explicit approval.**
- Luma handles registration. Preserve the approved HTTPS Luma URL checks and the empty/invalid embed fallback. Never render arbitrary CMS embed HTML. Keep existing static content usable independently of the editor.

## Keep changes simple, inclusive and efficient

- Choose the smallest maintainable solution. Reuse existing tools and open, portable formats. Before adding a dependency or service, explain why existing tools are insufficient, its security and maintenance impact, costs, data sharing and how to replace it. Avoid vendor lock-in.
- Aim for WCAG 2.2 AA accessibility. Use meaningful headings, links, alternative text and labels. Check keyboard navigation, visible focus, contrast, zoom, small screens and reduced-motion preferences.
- Apply green software principles: minimise transferred bytes, browser processing, third-party requests and unnecessary builds. Lazy-load offscreen media where appropriate. Compare page weight or requests before and after performance-sensitive changes; report measured results, not assumed savings.

## Branches, review and acceptance

1. Check the working tree. Preserve uncommitted work. When authorised, start a temporary `feature/<description>` branch from up-to-date `main`. Never implement changes directly on `main`. Obtain approval before any merge, including branch synchronisation.
2. Open a PR from the feature branch directly to `main` when authorised. Request code review, inspect the full diff against the specification, address findings and record checks and remaining risks. Recheck for intervening CMS changes before release.
3. For code changes use Node.js 22 to match CI. Install with `npm ci`, then run `npm run check` and `npm run build`. Use `npm run dev` for iteration. Add or run focused automated regression checks for changed behaviour. Astro diagnostics and a build are not browser or content tests. Run `npm test` against the fresh build (see [browser setup](README.md#browser-tests)). Playwright does not replace manual acceptance.
4. Review changes for exposed secrets, unsafe URLs or markup, dependency and lockfile changes, and excessive workflow permissions. Run `npm audit` for dependency changes when registry access is authorised; it sends dependency information to the registry. Report findings and blocked checks. Do not apply automatic dependency fixes blindly.
5. Before each merge, provide the Product Owner with a usable preview of the exact candidate and a short acceptance checklist mapped to the specification. Use `npm run preview` after building and share Astro's printed address for local review. For remote review, provide the PR build artifact (`learning-futures-static-site`) with practical viewing instructions or arrange an approved non-production preview. A local address alone is not accessible remotely. Never publish to production to obtain a preview.
6. Check the relevant desktop and mobile journeys: homepage navigation, next-event embed or fallback, event order, detail pages, slides, logos and the past-events redirect. Record automated results, security checks, reviewer feedback and Product Owner acceptance in the PR. If checks fail or acceptance is pending, stop before merging. Refresh checks, preview and approval if the candidate changes.
7. Request explicit merge approval for the named PR and revision. For `main`, explain that merging triggers publication and obtain explicit approval for **both merge and production deployment** before proceeding. After an authorised release, verify the Actions result and live pages before reporting success.

## Publishing boundaries

- Follow the [review and preview instructions](README.md#website-changes-intended-review-process). The existing `development` workflow trigger does not require an integration branch. Opening a PR starts automated checks; a feature push alone does not.
- Organisers retain direct Pages CMS publishing to `main`. This does not authorise agents to push or save there. Never trigger or rerun production, including manual Actions runs on `main`, without explicit approval.
- After [preview setup](README.md#one-time-preview-setup), share the development URL and check `preview.json` against the PR head before acceptance. Keep preview credentials out of PR jobs. Until rollout, use the artifact and check for active production runs before triggering CI under the old shared cancellation group.
- These instructions govern agent behaviour, not GitHub enforcement. Do not change branch protections, deployment settings or workflows to resolve these differences without separate authorisation.
